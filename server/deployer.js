import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import unzipper from 'unzipper';
import { APPS_DIR, BACKEND_PORT_START, PUBLIC_BASE_URL } from './config.js';
import { appendLog, patchDeployment, readDb } from './store.js';

const runningProcesses = new Map();
const SKIP_DIRS = new Set(['node_modules', '.git', '.hg', '.svn']);

export function slugify(value, fallback = 'app') {
  const slug = String(value || fallback)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || fallback;
}

function shellCommand(command, cwd, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, {
      cwd,
      env: { ...process.env, ...env },
      shell: true,
      windowsHide: true,
    });

    let output = '';
    child.stdout.on('data', (chunk) => {
      output += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      output += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve(output);
      else reject(new Error(output || `Command failed with exit code ${code}`));
    });
  });
}

async function runLogged(deploymentId, label, command, cwd, env) {
  if (!command) return '';
  await appendLog(deploymentId, `${label}: ${command}`);
  const output = await shellCommand(command, cwd, env);
  const lines = output.split(/\r?\n/).filter(Boolean).slice(-24);
  for (const line of lines) await appendLog(deploymentId, line);
  return output;
}

async function copyUpload(uploadPath, appDir) {
  await fs.mkdir(appDir, { recursive: true });
  await createReadStream(uploadPath)
    .pipe(unzipper.Extract({ path: appDir }))
    .promise();
  await fs.rm(uploadPath, { force: true });
}

function parseGithubRepo(repo) {
  const raw = String(repo || '').trim();
  if (!raw) return null;

  const ssh = raw.match(/git@github\.com:([^/]+)\/([^/]+?)(?:\.git)?$/i);
  if (ssh) return { owner: ssh[1], repo: ssh[2] };

  const https = raw.match(/github\.com[/:]([^/]+)\/([^/]+?)(?:\.git)?\/?$/i);
  if (https) return { owner: https[1], repo: https[2] };

  const short = raw.match(/^([^/\s]+)\/([^/\s]+?)(?:\.git)?$/);
  if (short && !short[1].includes('.')) return { owner: short[1], repo: short[2] };

  return null;
}

async function downloadGithubArchive(owner, repo, branch, appDir, deploymentId) {
  const branchCandidates = [...new Set([(branch || 'main').trim(), 'main', 'master'].filter(Boolean))];
  let lastError = null;

  for (const tryBranch of branchCandidates) {
    const zipUrl = `https://github.com/${owner}/${repo}/archive/refs/heads/${encodeURIComponent(tryBranch)}.zip`;
    await appendLog(deploymentId, `Downloading ${owner}/${repo}@${tryBranch} from GitHub`);

    try {
      await fs.rm(appDir, { recursive: true, force: true });
      await fs.mkdir(appDir, { recursive: true });

      const response = await fetch(zipUrl, {
        redirect: 'follow',
        headers: { 'User-Agent': 'Deploymate/1.0 (+https://github.com/deploymate)' },
      });

      if (response.status === 404) {
        await appendLog(deploymentId, `Branch "${tryBranch}" not found, trying next...`);
        continue;
      }
      if (!response.ok) {
        throw new Error(`GitHub download failed (HTTP ${response.status})`);
      }

      const tempZip = path.join(appDir, '_github-source.zip');
      await fs.writeFile(tempZip, Buffer.from(await response.arrayBuffer()));
      await createReadStream(tempZip)
        .pipe(unzipper.Extract({ path: appDir }))
        .promise();
      await fs.rm(tempZip, { force: true });
      await appendLog(deploymentId, `Downloaded ${owner}/${repo}@${tryBranch}`);
      return;
    } catch (error) {
      lastError = error;
    }
  }

  const headUrl = `https://github.com/${owner}/${repo}/archive/HEAD.zip`;
  await appendLog(deploymentId, `Trying default branch for ${owner}/${repo}`);
  try {
    await fs.rm(appDir, { recursive: true, force: true });
    await fs.mkdir(appDir, { recursive: true });
    const response = await fetch(headUrl, {
      redirect: 'follow',
      headers: { 'User-Agent': 'Deploymate/1.0 (+https://github.com/deploymate)' },
    });
    if (!response.ok) throw new Error(`GitHub download failed (HTTP ${response.status})`);
    const tempZip = path.join(appDir, '_github-source.zip');
    await fs.writeFile(tempZip, Buffer.from(await response.arrayBuffer()));
    await createReadStream(tempZip)
      .pipe(unzipper.Extract({ path: appDir }))
      .promise();
    await fs.rm(tempZip, { force: true });
    await appendLog(deploymentId, `Downloaded ${owner}/${repo} (default branch)`);
    return;
  } catch (error) {
    throw lastError || error;
  }
}

async function cloneWithGit(repoUrl, branch, appDir, deploymentId) {
  const branchCandidates = [...new Set([(branch || 'main').trim(), 'main', 'master'].filter(Boolean))];
  let lastError = null;

  for (const tryBranch of branchCandidates) {
    try {
      await fs.rm(appDir, { recursive: true, force: true });
      await fs.mkdir(appDir, { recursive: true });
      await shellCommand(`git clone --depth 1 --branch "${tryBranch}" "${repoUrl}" .`, appDir);
      await appendLog(deploymentId, `Checked out branch ${tryBranch}`);
      return;
    } catch (error) {
      lastError = error;
      const message = error.message || '';
      if (/Remote branch .* not found/i.test(message) || /not found in upstream origin/i.test(message)) {
        await appendLog(deploymentId, `Branch "${tryBranch}" not found, trying next...`);
        continue;
      }
      throw error;
    }
  }

  await fs.rm(appDir, { recursive: true, force: true });
  await fs.mkdir(appDir, { recursive: true });
  await shellCommand(`git clone --depth 1 "${repoUrl}" .`, appDir);
  await appendLog(deploymentId, 'Cloned repository default branch');
}

async function cloneRepo(repo, branch, appDir, deploymentId) {
  let repoUrl = String(repo || '').trim();
  if (!repoUrl) throw new Error('Repository URL is required');

  const github = parseGithubRepo(repoUrl);
  if (github) {
    try {
      await downloadGithubArchive(github.owner, github.repo, branch, appDir, deploymentId);
      return;
    } catch (zipError) {
      await appendLog(deploymentId, `GitHub ZIP download failed: ${zipError.message}`);
      await appendLog(deploymentId, 'Falling back to git clone...');
    }
  }

  if (!repoUrl.startsWith('http') && !repoUrl.startsWith('git@')) {
    repoUrl = `https://github.com/${repoUrl.replace(/^\/+|\/+$/g, '')}`;
  }
  repoUrl = repoUrl.replace(/\/+$/, '');
  if (!repoUrl.endsWith('.git')) repoUrl += '.git';

  await appendLog(deploymentId, `Cloning ${repoUrl}`);
  try {
    await cloneWithGit(repoUrl, branch, appDir, deploymentId);
  } catch (error) {
    const message = error.message || '';
    if (/Repository not found/i.test(message) || /does not exist/i.test(message)) {
      throw new Error('Repository not found. Use a public GitHub URL or owner/repository name.');
    }
    if (/Could not resolve host/i.test(message) || /unable to access/i.test(message)) {
      throw new Error(
        'Could not download from GitHub. Check that the repo is public and your internet connection is working.'
      );
    }
    throw error;
  }
}

async function readPackageJson(dir) {
  try {
    const raw = await fs.readFile(path.join(dir, 'package.json'), 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function hasMavenProject(dir) {
  return pathExists(path.join(dir, 'pom.xml'));
}

async function pathExists(target) {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

async function isDevIndexHtml(indexPath) {
  try {
    const html = await fs.readFile(indexPath, 'utf8');
    return /\/src\/main\.(jsx|tsx|js|ts)/.test(html) || /src="\/src\//.test(html);
  } catch {
    return false;
  }
}

async function findIndexHtmlDirs(root, maxDepth = 6) {
  const matches = [];
  const queue = [{ dir: root, depth: 0 }];

  while (queue.length > 0) {
    const { dir, depth } = queue.shift();
    if (depth > maxDepth) continue;

    const indexPath = path.join(dir, 'index.html');
    if (await pathExists(indexPath)) {
      const dev = await isDevIndexHtml(indexPath);
      matches.push({ dir, depth, dev });
    }

    let entries = [];
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (!entry.isDirectory() || SKIP_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      queue.push({ dir: path.join(dir, entry.name), depth: depth + 1 });
    }
  }

  return matches;
}

async function findPrebuiltOutput(appDir, preferredOutput = 'dist') {
  const preferredNames = [preferredOutput, 'dist', 'build', 'out', 'public'].filter(Boolean);
  const indexDirs = await findIndexHtmlDirs(appDir);

  for (const name of preferredNames) {
    const hit = indexDirs.find(
      (match) => !match.dev && path.basename(match.dir).toLowerCase() === name.toLowerCase()
    );
    if (hit) return hit.dir;
  }

  const production = indexDirs
    .filter((match) => !match.dev && path.basename(match.dir).toLowerCase() !== 'public')
    .sort((a, b) => a.depth - b.depth);
  if (production.length) return production[0].dir;

  const staticSites = indexDirs
    .filter((match) => !match.dev)
    .sort((a, b) => a.depth - b.depth);
  return staticSites[0]?.dir || null;
}

async function findProjectRoot(appDir) {
  const indexDirs = await findIndexHtmlDirs(appDir);
  let packageMatch = null;
  let mavenMatch = null;

  const queue = [{ dir: appDir, depth: 0 }];
  while (queue.length > 0) {
    const { dir, depth } = queue.shift();
    if (depth > 6) continue;

    if (!packageMatch) {
      const pkg = await readPackageJson(dir);
      if (pkg) packageMatch = { root: dir, pkg, depth };
    }

    if (!mavenMatch && (await hasMavenProject(dir))) {
      mavenMatch = { root: dir, depth };
    }

    let entries = [];
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (!entry.isDirectory() || SKIP_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      queue.push({ dir: path.join(dir, entry.name), depth: depth + 1 });
    }
  }

  if (packageMatch) return { root: packageMatch.root, pkg: packageMatch.pkg };
  if (mavenMatch) return { root: mavenMatch.root, pkg: null };

  const staticMatch = indexDirs
    .filter((match) => !match.dev)
    .sort((a, b) => a.depth - b.depth)[0];
  if (staticMatch) return { root: staticMatch.dir, pkg: null };

  return { root: appDir, pkg: await readPackageJson(appDir) };
}

async function isBackendProject(projectRoot) {
  return hasMavenProject(projectRoot);
}

async function backendStartCommand(projectRoot, command) {
  if (command && command !== 'npm start') return command;
  const hasMavenWrapper = await pathExists(path.join(projectRoot, '.mvn', 'wrapper', 'maven-wrapper.properties'));
  if (hasMavenWrapper && (await pathExists(path.join(projectRoot, 'mvnw.cmd')))) return '.\\mvnw.cmd spring-boot:run';
  if (hasMavenWrapper && (await pathExists(path.join(projectRoot, 'mvnw')))) return './mvnw spring-boot:run';
  if (await pathExists(path.join(projectRoot, 'pom.xml'))) return 'mvn spring-boot:run';
  return command || 'npm start';
}

async function collectMissingSourceEntries(projectRoot) {
  const indexPath = path.join(projectRoot, 'index.html');
  if (!(await pathExists(indexPath))) return [];

  const html = await fs.readFile(indexPath, 'utf8');
  const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map((match) => match[1]);
  const missing = [];

  for (const ref of refs) {
    if (!ref || ref.startsWith('http') || ref.startsWith('//') || ref.startsWith('data:')) continue;
    const normalized = ref.replace(/^\//, '');
    if (!/\.(jsx|tsx|js|ts|css|vue|svelte)$/i.test(normalized)) continue;
    const target = path.join(projectRoot, normalized);
    if (!(await pathExists(target))) missing.push(normalized);
  }

  return missing;
}

async function prepareStaticForHosting(publicDir, slug) {
  const indexPath = path.join(publicDir, 'index.html');
  if (!(await pathExists(indexPath))) return;

  let html = await fs.readFile(indexPath, 'utf8');
  const baseHref = `/host/${slug}/`;

  if (!/<base\s/i.test(html)) {
    html = html.replace(/<head([^>]*)>/i, `<head$1>\n    <base href="${baseHref}">`);
  }

  html = html.replace(/((?:src|href)=["'])\/(assets\/[^"']+)/gi, `$1${baseHref}$2`);
  await fs.writeFile(indexPath, html);
}

async function planFrontendDeploy(appDir, projectRoot, pkg, deployment) {
  const preferredOutput = deployment.outputDir || 'dist';
  const prebuilt = await findPrebuiltOutput(appDir, preferredOutput);
  if (prebuilt) {
    return {
      mode: 'prebuilt',
      publicDir: prebuilt,
      needsInstall: false,
      needsBuild: false,
    };
  }

  if (!pkg) {
    const staticDir = (await findIndexHtmlDirs(appDir)).find((match) => !match.dev)?.dir;
    if (!staticDir) {
      throw new Error('No deployable site found. Add index.html or a dist/ folder to your ZIP.');
    }
    return {
      mode: 'static',
      publicDir: staticDir,
      needsInstall: false,
      needsBuild: false,
    };
  }

  const hasBuildScript = Boolean(pkg.scripts?.build);
  const missingEntries = hasBuildScript ? await collectMissingSourceEntries(projectRoot) : [];

  if (hasBuildScript && missingEntries.length > 0) {
    throw new Error(
      `ZIP is missing source files (${missingEntries.slice(0, 3).join(', ')}). ` +
        'Include the full src/ folder, or zip only your built dist/ folder after running npm run build.'
    );
  }

  if (!hasBuildScript) {
    const staticDir =
      (await findIndexHtmlDirs(projectRoot)).find((match) => !match.dev)?.dir || projectRoot;
    return {
      mode: 'static',
      publicDir: staticDir,
      needsInstall: false,
      needsBuild: false,
    };
  }

  const hasNodeModules = await pathExists(path.join(projectRoot, 'node_modules'));
  return {
    mode: 'build',
    publicDir: null,
    needsInstall: !hasNodeModules,
    needsBuild: true,
  };
}

async function resolveBackendPort() {
  const db = await readDb();
  const used = new Set(db.deployments.map((d) => d.backendPort).filter(Boolean));
  let port = BACKEND_PORT_START;
  while (used.has(port)) port += 1;
  return port;
}

function startBackendProcess(deployment, cwd, command, envVars) {
  const old = runningProcesses.get(deployment.id);
  if (old && !old.killed) old.kill();

  const child = spawn(command, {
    cwd,
    env: {
      ...process.env,
      ...envVars,
      PORT: String(deployment.backendPort),
    },
    shell: true,
    windowsHide: true,
    detached: false,
  });

  runningProcesses.set(deployment.id, child);
  child.on('error', (error) => appendLog(deployment.id, `Backend process error: ${error.message}`));
  child.stdout.on('data', (chunk) => appendLog(deployment.id, chunk.toString().trim()));
  child.stderr.on('data', (chunk) => appendLog(deployment.id, chunk.toString().trim()));
  child.on('close', (code) => appendLog(deployment.id, `Backend process exited with code ${code}`));
  return child.pid;
}

export async function resumeLiveBackends() {
  const db = await readDb();
  const liveBackends = db.deployments.filter(
    (deployment) =>
      deployment.status === 'live' &&
      deployment.backendPort &&
      deployment.projectRoot &&
      (deployment.projectType === 'backend' || deployment.projectType === 'fullstack')
  );

  for (const deployment of liveBackends) {
    try {
      await fs.access(deployment.projectRoot);
      const processId = startBackendProcess(
        deployment,
        deployment.projectRoot,
        deployment.startCommand || 'npm start',
        deployment.envVars || {}
      );
      await patchDeployment(deployment.id, { processId });
      await appendLog(deployment.id, `Backend resumed on local port ${deployment.backendPort}`);
    } catch (error) {
      await patchDeployment(deployment.id, { status: 'failed', error: error.message });
      await appendLog(deployment.id, `Resume failed: ${error.message}`);
    }
  }
}

function statusFor(status) {
  const map = {
    queued: ['fetch', 10, 0],
    fetching: ['fetch', 25, 0],
    building: ['build', 55, 1],
    deploying: ['deploy', 80, 2],
    live: ['live', 100, 3],
    failed: ['fetch', 0, 0],
  };
  const [currentStep, progress, stepsCompleted] = map[status] || map.queued;
  return { currentStep, progress, stepsCompleted };
}

export function statusPayload(deployment) {
  return {
    deploymentId: deployment.id,
    status: deployment.status,
    ...statusFor(deployment.status),
    url: deployment.url,
    serviceUrl: deployment.serviceUrl,
  };
}

export async function runDeployment(deployment, sourceFile) {
  const appDir = path.join(APPS_DIR, deployment.id);
  const envVars = deployment.envVars || {};

  try {
    await patchDeployment(deployment.id, { status: 'fetching' });
    await appendLog(deployment.id, 'Preparing source');
    await fs.rm(appDir, { recursive: true, force: true });
    await fs.mkdir(appDir, { recursive: true });

    if (sourceFile) await copyUpload(sourceFile.path, appDir);
    else await cloneRepo(deployment.repo, deployment.branch || 'main', appDir, deployment.id);

    const { root: projectRoot, pkg } = await findProjectRoot(appDir);
    const backendProject = await isBackendProject(projectRoot);
    const projectType =
      deployment.projectType !== 'backend' && backendProject ? 'backend' : deployment.projectType;
    await patchDeployment(deployment.id, { status: 'building', projectRoot });
    await appendLog(
      deployment.id,
      `Project root: ${path.relative(appDir, projectRoot) || '.'}`
    );
    if (projectType !== deployment.projectType) {
      await patchDeployment(deployment.id, { projectType });
      await appendLog(deployment.id, 'Backend project detected — deploying as backend service');
    }

    let url = null;
    let serviceUrl = null;
    let publicDir = null;
    let processId = null;

    if (projectType === 'frontend' || projectType === 'fullstack') {
      const plan = await planFrontendDeploy(appDir, projectRoot, pkg, deployment);

      if (plan.mode === 'prebuilt') {
        await appendLog(
          deployment.id,
          `Pre-built site detected at ${path.relative(appDir, plan.publicDir) || '.'} — skipping install/build`
        );
        publicDir = plan.publicDir;
      } else if (plan.mode === 'static') {
        await appendLog(
          deployment.id,
          `Static site detected at ${path.relative(appDir, plan.publicDir) || '.'} — skipping install/build`
        );
        publicDir = plan.publicDir;
      } else {
        if (plan.needsInstall) {
          const installCommand = deployment.installCommand || 'npm install';
          await runLogged(deployment.id, 'Install', installCommand, projectRoot, envVars);
        } else {
          await appendLog(deployment.id, 'Dependencies already in ZIP — skipping npm install');
        }

        const buildCommand = deployment.buildCommand || 'npm run build';
        try {
          await runLogged(deployment.id, 'Build', buildCommand, projectRoot, envVars);
        } catch (buildError) {
          const fallback = await findPrebuiltOutput(appDir, deployment.outputDir || 'dist');
          if (fallback) {
            await appendLog(
              deployment.id,
              `Build failed — using output at ${path.relative(appDir, fallback) || '.'}`
            );
            publicDir = fallback;
          } else {
            throw buildError;
          }
        }

        if (!publicDir) {
          publicDir = await findPrebuiltOutput(appDir, deployment.outputDir || 'dist');
        }
      }

      if (!publicDir || !(await pathExists(path.join(publicDir, 'index.html')))) {
        throw new Error(
          'Could not find a deployable index.html. Zip your dist/ folder, or include the full project source with src/.'
        );
      }

      await prepareStaticForHosting(publicDir, deployment.slug);
      await appendLog(
        deployment.id,
        `Serving from ${path.relative(appDir, publicDir) || '.'}`
      );
      url = `${PUBLIC_BASE_URL}/host/${deployment.slug}`;
    } else if (pkg) {
      const hasNodeModules = await pathExists(path.join(projectRoot, 'node_modules'));
      if (!hasNodeModules) {
        const installCommand = deployment.installCommand || 'npm install';
        await runLogged(deployment.id, 'Install', installCommand, projectRoot, envVars);
      } else {
        await appendLog(deployment.id, 'Dependencies already in ZIP — skipping npm install');
      }
    }

    if (projectType === 'backend' || projectType === 'fullstack') {
      const backendPort = deployment.backendPort || (await resolveBackendPort());
      const startCommand = await backendStartCommand(projectRoot, deployment.startCommand);
      const processDeployment = { ...deployment, backendPort, projectType };
      processId = startBackendProcess(processDeployment, projectRoot, startCommand, envVars);
      serviceUrl = `${PUBLIC_BASE_URL}/services/${deployment.slug}`;
      await patchDeployment(deployment.id, { backendPort, processId, startCommand });
      await appendLog(deployment.id, `Backend started on local port ${backendPort}`);
    }

    await patchDeployment(deployment.id, {
      status: 'deploying',
      publicDir,
      url: url || serviceUrl,
      appUrl: url,
      serviceUrl,
    });
    await appendLog(deployment.id, 'Publishing deployment');
    await new Promise((resolve) => setTimeout(resolve, 400));
    await patchDeployment(deployment.id, { status: 'live' });
    await appendLog(deployment.id, `Live at ${url || serviceUrl}`);
  } catch (error) {
    await patchDeployment(deployment.id, { status: 'failed', error: error.message });
    await appendLog(deployment.id, `Failed: ${error.message}`);
  }
}
