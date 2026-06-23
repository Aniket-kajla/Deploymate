import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';

const USER_AGENT = 'Deploymate/1.0 (+https://github.com/deploymate)';
const DOWNLOAD_TIMEOUT_MS = 90_000;
const MAX_RETRIES = 3;

export function parseGithubRepo(repo) {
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

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shellCommand(command, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, {
      cwd,
      shell: true,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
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
      else reject(new Error(output.trim() || `Command failed (${code})`));
    });
  });
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/vnd.github+json',
        ...(options.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function getGithubDefaultBranch(owner, repo) {
  try {
    const response = await fetchWithTimeout(`https://api.github.com/repos/${owner}/${repo}`);
    if (!response.ok) return null;
    const data = await response.json();
    return data.default_branch || null;
  } catch {
    return null;
  }
}

async function downloadToFile(url, destFile) {
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await fetchWithTimeout(url);
      if (response.status === 404) return { notFound: true };
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.length < 512) throw new Error('Downloaded file is too small');
      await fs.writeFile(destFile, buffer);
      return { ok: true };
    } catch (error) {
      lastError = error;
      if (attempt < MAX_RETRIES) await sleep(1500 * attempt);
    }
  }

  try {
    await shellCommand(`curl -fsSL -o "${destFile}" "${url}"`, process.cwd());
    const stat = await fs.stat(destFile);
    if (stat.size < 512) throw new Error('curl download too small');
    return { ok: true };
  } catch (curlError) {
    throw lastError || curlError;
  }
}

async function extractZip(zipPath, destDir) {
  const unzipper = (await import('unzipper')).default;
  await createReadStream(zipPath)
    .pipe(unzipper.Extract({ path: destDir }))
    .promise();
  await fs.rm(zipPath, { force: true });
}

async function flattenSingleRootFolder(appDir) {
  const entries = await fs.readdir(appDir, { withFileTypes: true });
  const visible = entries.filter((entry) => !entry.name.startsWith('.'));
  const dirs = visible.filter((entry) => entry.isDirectory());

  if (visible.length !== 1 || dirs.length !== 1) return;

  const innerDir = path.join(appDir, dirs[0].name);
  for (const entry of await fs.readdir(innerDir, { withFileTypes: true })) {
    await fs.rename(path.join(innerDir, entry.name), path.join(appDir, entry.name));
  }
  await fs.rm(innerDir, { recursive: true, force: true });
}

function branchCandidates(requestedBranch, defaultBranch) {
  return [...new Set([requestedBranch, defaultBranch, 'main', 'master'].filter(Boolean))];
}

export async function fetchGithubRepo(owner, repo, branch, appDir, log) {
  const defaultBranch = await getGithubDefaultBranch(owner, repo);
  const branches = branchCandidates((branch || 'main').trim(), defaultBranch);
  let lastError = null;

  for (const tryBranch of branches) {
    const zipUrl = `https://github.com/${owner}/${repo}/archive/refs/heads/${encodeURIComponent(tryBranch)}.zip`;
    await log(`Downloading ${owner}/${repo}@${tryBranch} from GitHub`);

    try {
      await fs.rm(appDir, { recursive: true, force: true });
      await fs.mkdir(appDir, { recursive: true });

      const tempZip = path.join(appDir, '_github-source.zip');
      const result = await downloadToFile(zipUrl, tempZip);

      if (result.notFound) {
        await log(`Branch "${tryBranch}" not found, trying next...`);
        continue;
      }

      await extractZip(tempZip, appDir);
      await flattenSingleRootFolder(appDir);
      await log(`Downloaded ${owner}/${repo}@${tryBranch}`);
      return;
    } catch (error) {
      lastError = error;
      await log(`Download attempt failed: ${error.message}`);
    }
  }

  const headUrl = `https://github.com/${owner}/${repo}/archive/HEAD.zip`;
  await log(`Trying default branch archive for ${owner}/${repo}`);
  try {
    await fs.rm(appDir, { recursive: true, force: true });
    await fs.mkdir(appDir, { recursive: true });
    const tempZip = path.join(appDir, '_github-source.zip');
    const result = await downloadToFile(headUrl, tempZip);
    if (result.notFound) throw new Error('Repository not found or is private');
    await extractZip(tempZip, appDir);
    await flattenSingleRootFolder(appDir);
    await log(`Downloaded ${owner}/${repo} (default branch)`);
    return;
  } catch (error) {
    const message = lastError?.message || error.message || 'Unknown error';
    if (/abort/i.test(message)) {
      throw new Error(
        `GitHub download timed out. Ensure the EC2 instance can reach github.com (security group + outbound internet).`
      );
    }
    if (/404|not found|too small/i.test(message)) {
      throw new Error(
        `Repository "${owner}/${repo}" not found or is private. Use a public GitHub repo in owner/repo format.`
      );
    }
    throw new Error(
      `Could not download from GitHub (${message}). Verify the repo is public and github.com is reachable from this server.`
    );
  }
}

export async function checkGithubConnectivity() {
  try {
    const response = await fetchWithTimeout('https://api.github.com/zen');
    return { ok: response.ok, status: response.status };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}
