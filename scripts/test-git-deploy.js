const API = 'http://localhost:5000/api';
const repo = process.argv[2] || 'Aniket-kajla/Aniket-kajla-Portfolio';

async function request(method, urlPath, { token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${API}${urlPath}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `${res.status} ${method} ${urlPath}`);
  return data;
}

const email = `git-test-${Date.now()}@test.local`;
const signup = await request('POST', '/auth/signup', {
  body: { email, password: 'password123', name: 'Git Test' },
});

const created = await request('POST', '/deployments', {
  token: signup.token,
  body: {
    repo,
    branch: 'main',
    appName: 'git-portfolio-test',
    projectType: 'frontend',
  },
});

const id = created.deployment.id;
for (let i = 0; i < 90; i += 1) {
  await new Promise((r) => setTimeout(r, 1000));
  const { status } = await request('GET', `/deployments/${id}/status`, { token: signup.token });
  if (status.status === 'live') {
    console.log('GIT DEPLOY LIVE:', status.url);
    process.exit(0);
  }
  if (status.status === 'failed') {
    const logs = await request('GET', `/deployments/${id}/logs`, { token: signup.token });
    console.error('FAILED:\n' + logs.lines.join('\n'));
    process.exit(1);
  }
}

console.error('Timed out');
process.exit(1);
