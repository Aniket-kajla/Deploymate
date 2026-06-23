/** PM2 config — keeps DeployMate running after EC2 reboot. See README EC2 section. */
module.exports = {
  apps: [
    {
      name: 'deploymate',
      script: 'backend/index.js',
      node_args: '--env-file=backend/.env',
      cwd: __dirname,
      autorestart: true,
      max_restarts: 20,
      min_uptime: '5s',
      restart_delay: 3000,
      env: {
        NODE_ENV: 'production',
        SERVE_FRONTEND: 'true',
      },
    },
  ],
};
