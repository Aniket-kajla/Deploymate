# DeployMate

One-click deployment platform: connect a GitHub repository or upload a ZIP, configure environment variables, and ship with live logs and status tracking.

## Features

- **One-click deploy** — Git or ZIP source, confirm, then queue → build → deploy → live with a progress stepper
- **GitHub-first workflow** — owner/repo and branch selection; frontend, backend, and fullstack project types
- **Environment & secrets** — paste `.env`-style key=value blocks per deployment (sent to the API only)
- **Live logs & status** — terminal-style log viewer with polling, deployment cards, search, and filters
- **Production-ready frontend** — React + Vite UI, Axios client, Zustand stores, protected routes
- **Team-ready access** — signup/login with JWT, protected dashboard, deployments, and logs views

## Quick start

### Prerequisites

- Node.js 18+
- npm
- Git is **not required** for GitHub deploys (DeployMate downloads repo ZIPs over HTTPS)

### Install

```bash
npm install
```

Copy environment variables (a `.env` file is included for local development):

```bash
cp .env.example .env
```

### Run (full stack)

**Important:** use `dev:full` (no space). Wrong: `npm run dev :full`

```bash
npm install
npm run dev:full
```

Or simply:

```bash
npm start
```

- Frontend: http://localhost:5173
- API: http://localhost:5000
- Look for: `Deploymate API v2 running`

### GitHub deploy

In **New deployment** → **Git repository**:

| Field | Example |
|-------|---------|
| Repository | `Aniket-kajla/Aniket-kajla-Portfolio` |
| Or full URL | `https://github.com/Aniket-kajla/Aniket-kajla-Portfolio` |
| Branch | `main` (auto-falls back to `master` if needed) |

Static HTML repos deploy without a build step. Node/React repos need a `build` script or a `dist/` folder.

Test git deploy:

```bash
npm run test:git
```

### Deploy a ZIP (tested workflow)

```bash
npm run package:zip
```

This creates **`deploymate-dist.zip`** in the project root. Upload that file in DeployMate:

1. Sign in → **New deployment**
2. Source: **ZIP upload**
3. Hosting: **Frontend site**
4. Upload: **`deploymate-dist.zip`**
5. Click **Deploy now**

Verified live URL pattern: `http://localhost:5000/host/your-app-name`

Run the automated deploy test anytime:

```bash
npm run test:deploy
```

### Run frontend only (mock mode)

Set `VITE_USE_MOCK=true` in `.env`, then:

```bash
npm run dev
```

Mock mode simulates auth, deployments, logs, and status without a backend.

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server (frontend) |
| `npm run dev:api` | Express API server |
| `npm run dev:full` | Both concurrently |
| `npm run demo` | **EC2 / presentation mode** — build + single server on port 5000 |
| `npm run start:prod` | Same as `demo` |
| `npm run build` | Production frontend build → `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | ESLint |

## Configuration

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | API base URL for the frontend (`/api` uses the Vite dev proxy) |
| `VITE_USE_MOCK` | `true` = mock API, `false` = real backend |
| `PORT` | API server port (default `5000`) |
| `PUBLIC_BASE_URL` | Base URL for hosted apps (`http://localhost:5000`) |
| `BACKEND_PORT_START` | First port for backend service processes |
| `JWT_SECRET` | Secret for signing auth tokens |

## Deploy flow

1. Sign up or sign in.
2. Open **Dashboard** → **Start deployment** (or **Deployments** → **New deployment**).
3. Choose **Git repository** or **ZIP upload**, pick a hosting type, and optionally set install/build/start commands and env vars.
4. Confirm and watch the stepper; open **Logs** for full build output.
5. When live, open the app URL (`/host/:slug`) or API URL (`/services/:slug`).

## Project structure

```
src/           React frontend (pages, components, services, stores)
server/        Express API (auth, deployments, deploy runner, static hosting)
public/        Static assets
```

## EC2 demo (recommended for presentations)

Use **one command** so you never hit “500 — API not running” during a demo:

```bash
npm install
# Edit .env — set PUBLIC_BASE_URL to your EC2 public IP:
# PUBLIC_BASE_URL=http://YOUR_EC2_IP:5000
npm run demo
```

Open **http://YOUR_EC2_IP:5000** (allow port 5000 in the EC2 security group).

Before your demo, verify GitHub is reachable from the server:

```bash
curl http://localhost:5000/api/health
# github should be "reachable"
```

GitHub deploy test:

```bash
npm run test:git
```

Use a **public** repo such as `Aniket-kajla/Aniket-kajla-Portfolio` with branch `main`.

### Keep it running after EC2 reboot (recommended for demos)

Install PM2 once on the EC2 instance:

```bash
sudo npm install -g pm2
npm install
npm run pm2:start
pm2 save
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp $HOME
```

After this, DeployMate **starts automatically** when the EC2 instance boots. Your deployments and user accounts are stored in `server/data/db.json` and survive restarts.

| Situation | What happens |
|-----------|----------------|
| EC2 reboot | PM2 restarts DeployMate automatically |
| Shutdown + manual start | Run `npm run demo` or `pm2 restart deploymate` |
| Previous live deploys | Still available at `/host/:slug` once the server is up |
| GitHub deploy errors | Fixed in code — uses HTTPS ZIP, not `git clone` |
| HTTP 500 on signup/deploy | Only if the API is not running — use `demo` or PM2 |

**Local PC:** after shutdown, run `npm run dev:full` again (or `npm start`).

## Production deploy (frontend)

For local development, use `npm run dev:full`. For a single-server demo or EC2, use `npm run demo`.

The API (`server/`) runs on Node with npm available for builds. GitHub repos are fetched via HTTPS ZIP download — no `git clone` needed.

## License

Private / educational use.
# Deploymate-one-click-deployment
