/** DeployMate product capabilities — shown on the public landing page. */
export const LANDING_FEATURES = [
  {
    id: 'deploy',
    title: 'One-click deploy',
    tagline: 'Ship a branch to production from a single flow.',
    icon: '⚡',
    highlights: [
      'Choose GitHub repo and branch, confirm, and trigger your pipeline',
      'Clear steps from queue → build → deploy → live, with progress you can trust',
      'Demo mode works immediately; swap in your real deploy API via configuration',
    ],
  },
  {
    id: 'github',
    title: 'GitHub-first workflow',
    tagline: 'The same repo model your developers already use.',
    icon: '🔗',
    highlights: [
      'Owner/repository and branch selection in the deploy form',
      'Suited to frontends, APIs, and static sites',
      'Service layer ready for future webhooks and automation',
    ],
  },
  {
    id: 'env',
    title: 'Environment & secrets',
    tagline: 'Per-deployment config that never belongs in git.',
    icon: '🔐',
    highlights: [
      'Paste key=value blocks (like a .env file) in the UI for each deploy',
      'Values are sent to your backend only — not baked into the client',
      'Use for API keys, database URLs, feature flags, and tier-specific settings',
    ],
  },
  {
    id: 'logs',
    title: 'Live logs & status',
    tagline: 'Know what the pipeline is doing, in real time.',
    icon: '📡',
    highlights: [
      'Terminal-style logs with auto-scroll while builds run',
      'Cards for app name, live URL, last update, and deployment state',
      'Search and filter deployments as your project count grows',
    ],
  },
  {
    id: 'scale',
    title: 'Production-grade architecture',
    tagline: 'Frontend and API boundaries that scale with you.',
    icon: '📈',
    highlights: [
      'Separated UI, HTTP client, configuration, and global state',
      'Central Axios instance with auth and error handling',
      'Static build deploys cleanly to Vercel, Netlify, or S3 + CloudFront',
    ],
  },
  {
    id: 'team',
    title: 'Team-ready access',
    tagline: 'Sign in, protect routes, integrate with your auth story.',
    icon: '👥',
    highlights: [
      'Account creation and sign-in with validated forms',
      'Protected dashboard, deployments list, and logs views',
      'JWT-friendly Authorization headers out of the box',
    ],
  },
];
