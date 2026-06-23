import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'node:path';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { APPS_DIR, PORT, FRONTEND_DIST_DIR, UPLOAD_DIR } from './config.js';
import { publicUser, requireAuth, hashPassword, signUser, verifyPassword } from './auth.js';
import { checkGithubConnectivity } from './github.js';
import { appendLog, ensureStorage, readDb, updateDb } from './store.js';
import { resumeLiveBackends, runDeployment, slugify, statusPayload } from './deployer.js';

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
});
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});

await ensureStorage();
try {
  await resumeLiveBackends();
} catch (error) {
  console.warn('Could not resume live backends:', error.message);
}

const app = express();
const upload = multer({
  dest: UPLOAD_DIR,
  limits: { fileSize: 250 * 1024 * 1024 },
});

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', async (_req, res) => {
  try {
    const github = await checkGithubConnectivity();
    res.json({
      ok: true,
      name: 'Deploymate API',
      github: github.ok ? 'reachable' : 'unreachable',
      githubError: github.error || null,
    });
  } catch (error) {
    res.json({ ok: true, name: 'Deploymate API', github: 'unknown', githubError: error.message });
  }
});

app.post('/api/auth/signup', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });

    const normalized = String(email).trim().toLowerCase();
    const result = await updateDb(async (db) => {
      if (db.users.some((u) => u.email === normalized)) return { error: 'Account already exists' };
      const user = {
        id: `usr_${Date.now()}`,
        name: name || normalized.split('@')[0],
        email: normalized,
        passwordHash: await hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      return { user };
    });

    if (result.error) return res.status(409).json({ message: result.error });
    res.json({ user: publicUser(result.user), token: signUser(result.user) });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const db = await readDb();
    const user = db.users.find((u) => u.email === String(email).trim().toLowerCase());
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({ user: publicUser(user), token: signUser(user) });
  } catch (error) {
    next(error);
  }
});

app.get('/api/deployments', requireAuth, async (req, res, next) => {
  try {
    const db = await readDb();
    const deployments = db.deployments
      .filter((d) => d.userId === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ deployments });
  } catch (error) {
    next(error);
  }
});

app.post('/api/deployments', requireAuth, upload.single('sourceZip'), async (req, res, next) => {
  try {
    const body = req.body || {};
    if (!req.file && !body.repo) {
      return res.status(400).json({ message: 'Repository or ZIP upload required' });
    }
    const sourceKind = req.file ? 'upload' : 'git';

    const appName = body.appName || body.repo?.split('/').pop()?.replace('.git', '') || req.file?.originalname?.replace(/\.zip$/i, '');
    const baseSlug = slugify(appName);
    const db = await readDb();
    const usedSlugs = new Set(db.deployments.map((d) => d.slug));
    let slug = baseSlug;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    let envVars = {};
    try {
      if (typeof body.envVars === 'string') {
        envVars = body.envVars.trim() ? JSON.parse(body.envVars) : {};
      } else if (body.envVars && typeof body.envVars === 'object' && !Array.isArray(body.envVars)) {
        envVars = body.envVars;
      } else if (body.envVars) {
        throw new Error('Invalid env vars');
      }
    } catch {
      return res.status(400).json({ message: 'Environment variables must be valid JSON' });
    }
    const projectType = ['frontend', 'backend', 'fullstack'].includes(body.projectType) ? body.projectType : 'frontend';
    const now = new Date().toISOString();
    const deployment = {
      id: `dep_${Date.now()}`,
      userId: req.user.id,
      appName: slug,
      slug,
      repo: body.repo || req.file?.originalname || 'uploaded-project.zip',
      branch: body.branch || 'main',
      projectType,
      sourceKind,
      status: 'queued',
      url: null,
      serviceUrl: null,
      envKeys: Object.keys(envVars),
      envVars,
      installCommand: body.installCommand || 'npm install',
      buildCommand: body.buildCommand || 'npm run build',
      startCommand: body.startCommand || 'npm start',
      outputDir: body.outputDir || 'dist',
      createdAt: now,
      updatedAt: now,
    };

    await updateDb((db) => {
      db.deployments.unshift(deployment);
      db.logs[deployment.id] = [`[${new Date().toISOString().slice(11, 19)}] Deployment queued`];
    });

    runDeployment(deployment, req.file).catch((error) => appendLog(deployment.id, `Runner crashed: ${error.message}`));
    res.status(202).json({ deployment });
  } catch (error) {
    next(error);
  }
});

app.get('/api/deployments/:id', requireAuth, async (req, res, next) => {
  try {
    const db = await readDb();
    const deployment = db.deployments.find((d) => d.id === req.params.id && d.userId === req.user.id);
    if (!deployment) return res.status(404).json({ message: 'Deployment not found' });
    res.json({ deployment });
  } catch (error) {
    next(error);
  }
});

app.get('/api/deployments/:id/status', requireAuth, async (req, res, next) => {
  try {
    const db = await readDb();
    const deployment = db.deployments.find((d) => d.id === req.params.id && d.userId === req.user.id);
    if (!deployment) return res.status(404).json({ message: 'Deployment not found' });
    res.json({ status: statusPayload(deployment) });
  } catch (error) {
    next(error);
  }
});

app.get('/api/deployments/:id/logs', requireAuth, async (req, res, next) => {
  try {
    const db = await readDb();
    const deployment = db.deployments.find((d) => d.id === req.params.id && d.userId === req.user.id);
    if (!deployment) return res.status(404).json({ message: 'Deployment not found' });
    res.json({ deploymentId: req.params.id, lines: db.logs[req.params.id] || [] });
  } catch (error) {
    next(error);
  }
});

app.use('/host/:slug', async (req, res, next) => {
  try {
    const db = await readDb();
    const deployment = db.deployments.find((d) => d.slug === req.params.slug && d.status === 'live' && d.publicDir);
    if (!deployment) return next();

    const staticRoot = path.resolve(deployment.publicDir);
    if (!staticRoot.startsWith(path.resolve(APPS_DIR))) return res.status(403).send('Invalid app path');
    express.static(staticRoot)(req, res, () => {
      res.sendFile(path.join(staticRoot, 'index.html'), (sendError) => {
        if (sendError) next();
      });
    });
  } catch (error) {
    next(error);
  }
});

app.use('/services/:slug', async (req, res, next) => {
  try {
    const db = await readDb();
    const deployment = db.deployments.find((d) => d.slug === req.params.slug && d.status === 'live' && d.backendPort);
    if (!deployment) return next();
    return createProxyMiddleware({
      target: `http://127.0.0.1:${deployment.backendPort}`,
      changeOrigin: true,
      pathRewrite: { [`^/services/${req.params.slug}`]: '' },
      on: {
        error: (err, _req, _res) => {
          console.error(`Proxy error for ${req.params.slug}:`, err.message);
          next(err);
        },
      },
    })(req, res, next);
  } catch (error) {
    next(error);
  }
});

const serveFrontend = process.env.NODE_ENV === 'production' || process.env.SERVE_FRONTEND === 'true';

if (serveFrontend) {
  app.use(express.static(FRONTEND_DIST_DIR));
  app.get(/^(?!\/api|\/host|\/services).*/, (_req, res, next) => {
    res.sendFile(path.join(FRONTEND_DIST_DIR, 'index.html'), (error) => {
      if (error) next();
    });
  });
}

app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((error, _req, res, _next) => {
  if (error?.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'ZIP file is too large (max 250 MB)' });
  }
  if (error?.name === 'MulterError') {
    return res.status(400).json({ message: `Upload error: ${error.message}` });
  }
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body' });
  }
  console.error('API error:', error);
  res.status(500).json({ message: error?.message || 'Internal server error' });
});

app.listen(PORT, async () => {
  console.log(`Deploymate API v2 running at http://localhost:${PORT}`);
  if (serveFrontend) {
    console.log('Production mode: UI + API served on this port (npm run demo / PM2)');
  } else {
    console.log('Dev API only — run "npm run dev:full" so the frontend can reach /api');
  }
  try {
    const github = await checkGithubConnectivity();
    console.log(github.ok ? 'GitHub: reachable (git deploys OK)' : `GitHub: UNREACHABLE (${github.error || 'check network'})`);
  } catch {
    console.log('GitHub: connectivity check skipped');
  }
}).on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the other process: npx kill-port ${PORT}`);
  } else {
    console.error('API failed to start:', error.message);
  }
  process.exit(1);
});
