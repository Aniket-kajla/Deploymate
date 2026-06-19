import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const API = 'http://localhost:5000/api';
const zipPath = path.join(root, 'deploymate-dist.zip');

async function request(method, urlPath, { token, body, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let bodyInit;
  if (form) {
    bodyInit = form;
  } else if (body) {
    headers['Content-Type'] = 'application/json';
    bodyInit = JSON.stringify(body);
  }
  const res = await fetch(`${API}${urlPath}`, { method, headers, body: bodyInit });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  if (!res.ok) {
    const message = data?.message || text || res.statusText;
    throw new Error(`${res.status} ${method} ${urlPath}: ${message}`);
  }
  return data;
}

async function waitForLive(id, token, timeoutMs = 120_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const { status } = await request('GET', `/deployments/${id}/status`, { token });
    if (status.status === 'live') return status;
    if (status.status === 'failed') {
      const logs = await request('GET', `/deployments/${id}/logs`, { token });
      throw new Error(`Deployment failed:\n${logs.lines.slice(-8).join('\n')}`);
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error('Timed out waiting for deployment');
}

async function main() {
  if (!fs.existsSync(zipPath)) {
    throw new Error(`Missing ${zipPath}. Run: npm run package:zip`);
  }

  const health = await fetch(`${API}/health`).then((r) => r.json());
  if (!health.ok) throw new Error('API health check failed');
  console.log('API health:', health);

  const email = `deploy-test-${Date.now()}@deploymate.local`;
  const password = 'testpass123';
  const signup = await request('POST', '/auth/signup', {
    body: { name: 'Deploy Test', email, password },
  });
  const token = signup.token;
  console.log('Signed up test user');

  const form = new FormData();
  form.append('sourceZip', new Blob([fs.readFileSync(zipPath)]), 'deploymate-dist.zip');
  form.append('appName', 'e2e-test');
  form.append('projectType', 'frontend');
  form.append('outputDir', 'dist');

  const created = await request('POST', '/deployments', { token, form });
  const id = created.deployment.id;
  console.log('Deployment queued:', id);

  const status = await waitForLive(id, token);
  console.log('Deployment live:', status.url);

  const page = await fetch(status.url);
  if (!page.ok) throw new Error(`Hosted URL returned ${page.status}`);
  const html = await page.text();
  if (!html.includes('id="root"') && !html.includes('DeployMate')) {
    throw new Error('Hosted page does not look like DeployMate');
  }
  console.log('Hosted page OK:', status.url);
  console.log('E2E deploy test passed');
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
