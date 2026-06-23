import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '..');
export const SERVER_DIR = __dirname;
export const DATA_DIR = path.join(SERVER_DIR, 'data');
export const DB_FILE = path.join(DATA_DIR, 'db.json');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
export const APPS_DIR = path.join(DATA_DIR, 'apps');

// In production, the frontend build output lives in ../frontend/dist
// You can override this with the FRONTEND_DIST env var.
export const FRONTEND_DIST_DIR = process.env.FRONTEND_DIST
  ? path.resolve(process.env.FRONTEND_DIST)
  : path.join(ROOT_DIR, 'frontend', 'dist');

export const PORT = Number(process.env.PORT || 5000);
export const JWT_SECRET = process.env.JWT_SECRET || 'deploymate-local-secret';
export const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`;
export const BACKEND_PORT_START = Number(process.env.BACKEND_PORT_START || 7100);
