import { USE_MOCK } from '../config/env';

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

let mockDeployments = [
  {
    id: 'dep_1',
    appName: 'marketing-site',
    repo: 'acme/marketing-site',
    branch: 'main',
    status: 'live',
    url: 'https://marketing-site.deploymate.app',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'dep_2',
    appName: 'api-gateway',
    repo: 'acme/api-gateway',
    branch: 'staging',
    status: 'building',
    url: null,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const mockLogs = {
  dep_1: [
    '[12:01:02] Cloning repository…',
    '[12:01:05] Checked out main @ a1b2c3d',
    '[12:01:08] Installing dependencies (npm ci)',
    '[12:01:42] Build: vite build',
    '[12:02:01] Output: dist/',
    '[12:02:04] Uploading artifact…',
    '[12:02:18] Deployed to edge network',
    '[12:02:19] ✓ Live at https://marketing-site.deploymate.app',
  ],
  dep_2: [
    '[14:22:01] Queued build…',
    '[14:22:03] Fetching source…',
    '[14:22:10] Running npm run build',
  ],
};

const deployStartTimes = {};

function pushLog(id, line) {
  if (!mockLogs[id]) mockLogs[id] = [];
  mockLogs[id].push(line);
}

function advanceDeploymentFromElapsed(dep) {
  const started = deployStartTimes[dep.id];
  if (!started || dep.status === 'live' || dep.status === 'failed') return;

  const elapsed = Date.now() - started;
  const ts = () => new Date().toISOString().slice(11, 19);

  if (elapsed < 1500) {
    dep.status = 'queued';
  } else if (elapsed < 3500) {
    if (dep.status !== 'fetching') {
      dep.status = 'fetching';
      pushLog(dep.id, `[${ts()}] Fetching ${dep.branch} from ${dep.repo}…`);
    }
  } else if (elapsed < 6500) {
    if (dep.status !== 'building') {
      dep.status = 'building';
      pushLog(dep.id, `[${ts()}] Installing dependencies & building…`);
    }
  } else if (elapsed < 9500) {
    if (dep.status !== 'deploying') {
      dep.status = 'deploying';
      pushLog(dep.id, `[${ts()}] Uploading bundle to edge…`);
    }
  } else {
    dep.status = 'live';
    dep.updatedAt = new Date().toISOString();
    if (dep.projectType === 'backend' || dep.projectType === 'fullstack') {
      dep.serviceUrl = `https://${dep.appName}.deploymate.app/api`;
      dep.url = dep.projectType === 'fullstack' ? `https://${dep.appName}.deploymate.app` : null;
    } else {
      dep.url = `https://${dep.appName}.deploymate.app`;
    }
    const liveUrl = dep.url || dep.serviceUrl;
    pushLog(dep.id, `[${ts()}] ✓ Live at ${liveUrl}`);
  }
}

function statusPayload(dep) {
  advanceDeploymentFromElapsed(dep);
  const stepOrder = ['fetch', 'build', 'deploy', 'live'];
  const map = {
    queued: { step: 'fetch', progress: 12 },
    fetching: { step: 'fetch', progress: 28 },
    building: { step: 'build', progress: 52 },
    deploying: { step: 'deploy', progress: 78 },
    live: { step: 'live', progress: 100 },
    failed: { step: 'fetch', progress: 0 },
  };
  const s = map[dep.status] || map.queued;
  return {
    deploymentId: dep.id,
    status: dep.status,
    currentStep: s.step,
    progress: s.progress,
    stepsCompleted: stepOrder.indexOf(s.step),
    url: dep.url,
    serviceUrl: dep.serviceUrl,
  };
}

/**
 * Simulates backend responses when VITE_USE_MOCK=true.
 */
function normalizeBody(body) {
  if (!body || typeof body !== 'object') return {};
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    const out = {};
    for (const [key, value] of body.entries()) {
      if (value instanceof File) out[key] = value;
      else if (key === 'envVars') {
        try {
          out[key] = JSON.parse(value);
        } catch {
          out[key] = {};
        }
      } else out[key] = value;
    }
    return out;
  }
  return body;
}

export async function mockRequest(method, path, body) {
  const payload = normalizeBody(body);
  await delay(320);

  if (path === '/auth/login' && method === 'POST') {
    if (!payload?.email || !payload?.password) {
      throw Object.assign(new Error('Email and password required'), { status: 400 });
    }
    return {
      token: 'mock_jwt_' + Date.now(),
      user: {
        id: 'usr_1',
        email: payload.email,
        name: payload.email.split('@')[0],
      },
    };
  }

  if (path === '/auth/signup' && method === 'POST') {
    if (!payload?.email || !payload?.password) {
      throw Object.assign(new Error('Email and password required'), { status: 400 });
    }
    if (payload.password.length < 8) {
      throw Object.assign(new Error('Password must be at least 8 characters'), {
        status: 400,
      });
    }
    return {
      token: 'mock_jwt_' + Date.now(),
      user: {
        id: 'usr_new',
        email: payload.email,
        name: payload.name || payload.email.split('@')[0],
      },
    };
  }

  if (path === '/deployments' && method === 'GET') {
    mockDeployments.forEach(advanceDeploymentFromElapsed);
    return { deployments: mockDeployments.map((d) => ({ ...d })) };
  }

  if (path.startsWith('/deployments/') && path.endsWith('/logs') === false && !path.includes('/status') && method === 'GET') {
    const parts = path.split('/').filter(Boolean);
    const id = parts[1];
    const dep = mockDeployments.find((d) => d.id === id);
    if (!dep) throw Object.assign(new Error('Not found'), { status: 404 });
    advanceDeploymentFromElapsed(dep);
    return { deployment: { ...dep } };
  }

  if (path === '/deployments' && method === 'POST') {
    const sourceZip = payload.sourceZip;
    const slug =
      payload?.appName ||
      (payload?.repo || sourceZip?.name || 'app').split('/').pop()?.replace('.git', '') ||
      'app';
    const dep = {
      id: 'dep_' + Date.now(),
      appName: String(slug).toLowerCase().replace(/[^a-z0-9-]/g, '-') || 'app',
      repo: payload.repo || sourceZip?.name || 'uploaded-project.zip',
      branch: payload.branch || 'main',
      projectType: payload.projectType || 'frontend',
      sourceKind: sourceZip ? 'upload' : 'git',
      status: 'queued',
      url: null,
      serviceUrl: null,
      envKeys: payload.envVars ? Object.keys(payload.envVars) : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockDeployments = [dep, ...mockDeployments];
    mockLogs[dep.id] = [`[${new Date().toISOString().slice(11, 19)}] Deployment queued…`];
    deployStartTimes[dep.id] = Date.now();
    return { deployment: dep };
  }

  if (path.includes('/status') && method === 'GET') {
    const id = path.split('/')[2];
    const dep = mockDeployments.find((d) => d.id === id);
    if (!dep) throw Object.assign(new Error('Not found'), { status: 404 });
    return { status: statusPayload(dep) };
  }

  if (path.endsWith('/logs') && method === 'GET') {
    const id = path.split('/')[2];
    const dep = mockDeployments.find((d) => d.id === id);
    if (dep) advanceDeploymentFromElapsed(dep);
    const lines = mockLogs[id] ? [...mockLogs[id]] : ['No logs yet.'];
    return { deploymentId: id, lines };
  }

  throw Object.assign(new Error('Mock route not found: ' + path), { status: 404 });
}

export function shouldUseMock() {
  return USE_MOCK;
}
