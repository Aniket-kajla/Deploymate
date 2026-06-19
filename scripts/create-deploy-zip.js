import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');
const output = path.join(root, 'deploymate-dist.zip');

if (!fs.existsSync(distDir)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(1);
}

if (fs.existsSync(output)) fs.unlinkSync(output);

const zip = process.platform === 'win32' ? 'powershell' : 'zip';
const args =
  process.platform === 'win32'
    ? [
        '-NoProfile',
        '-Command',
        `Compress-Archive -Path "${distDir}\\*" -DestinationPath "${output}" -Force`,
      ]
    : ['-r', output, 'dist'];

const result = spawnSync(zip, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
if (result.status !== 0) process.exit(result.status ?? 1);

console.log(`Created ${output}`);
console.log('Upload this ZIP in DeployMate (Frontend site, output dir: dist or leave default).');
