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
  try {
    const raw = (await fs.readFile(DB_FILE, 'utf8')).replace(/^\uFEFF/, '');
    if (!raw.trim()) {
      await writeDb(seed);
      return { ...seed };
    }
    const parsed = JSON.parse(raw);
    // Ensure all expected keys exist even if db was written by an older version
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      deployments: Array.isArray(parsed.deployments) ? parsed.deployments : [],
      logs: parsed.logs && typeof parsed.logs === 'object' ? parsed.logs : {},
    };
  } catch (error) {
    // Corrupted db.json — back it up and start fresh rather than crashing the API
    console.error('db.json read/parse error, resetting database:', error.message);
    try {
      await fs.copyFile(DB_FILE, `${DB_FILE}.corrupt-${Date.now()}`);
    } catch {
      // ignore backup failure
    }
    await writeDb(seed);
    return { ...seed };
  }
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

  // All rename attempts failed — write directly as last resort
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
  try {
    await updateDb((db) => {
      if (!db.logs[deploymentId]) db.logs[deploymentId] = [];
      db.logs[deploymentId].push(`[${new Date().toISOString().slice(11, 19)}] ${line}`);
      // Cap logs per deployment to 500 lines to prevent db bloat
      if (db.logs[deploymentId].length > 500) {
        db.logs[deploymentId] = db.logs[deploymentId].slice(-500);
      }
    });
  } catch (error) {
    console.error(`appendLog failed for ${deploymentId}:`, error.message);
  }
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
