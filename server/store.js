import fs from 'node:fs/promises';
import { APPS_DIR, DATA_DIR, DB_FILE, UPLOAD_DIR } from './config.js';

const seed = {
  users: [],
  deployments: [],
  logs: {},
};

let writeChain = Promise.resolve();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function ensureStorage() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.mkdir(APPS_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    await writeDb(seed);
  }
}

export async function readDb() {
  await ensureStorage();
  const raw = (await fs.readFile(DB_FILE, 'utf8')).replace(/^\uFEFF/, '');
  if (!raw.trim()) {
    await writeDb(seed);
    return { ...seed };
  }
  return { ...seed, ...JSON.parse(raw) };
}

export async function writeDb(db) {
  const payload = JSON.stringify(db, null, 2);
  const tempFile = `${DB_FILE}.tmp`;

  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      await fs.writeFile(tempFile, payload);
      await fs.rename(tempFile, DB_FILE);
      return;
    } catch (error) {
      if (error.code !== 'EPERM' && error.code !== 'EBUSY' && error.code !== 'EACCES') {
        throw error;
      }
      await sleep(40 * (attempt + 1));
    }
  }

  await fs.writeFile(DB_FILE, payload);
  await fs.rm(tempFile, { force: true }).catch(() => {});
}

export async function updateDb(mutator) {
  const run = async () => {
    const db = await readDb();
    const result = await mutator(db);
    await writeDb(db);
    return result;
  };

  const task = writeChain.then(run, run);
  writeChain = task.catch(() => {});
  return task;
}

export async function appendLog(deploymentId, line) {
  await updateDb((db) => {
    db.logs[deploymentId] = db.logs[deploymentId] || [];
    db.logs[deploymentId].push(`[${new Date().toISOString().slice(11, 19)}] ${line}`);
  });
}

export async function patchDeployment(deploymentId, patch) {
  return updateDb((db) => {
    const idx = db.deployments.findIndex((d) => d.id === deploymentId);
    if (idx === -1) return null;
    db.deployments[idx] = {
      ...db.deployments[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return db.deployments[idx];
  });
}
