export const STORAGE_KEYS = {
  AUTH_TOKEN: 'deploymate_token',
  THEME: 'deploymate_theme',
};

/** After login, redirect here if user hit a protected URL while logged out. */
export const SESSION_KEYS = {
  NEXT_PATH: 'deploymate_next',
};

export const DEPLOY_STEPS = [
  { id: 'fetch', label: 'Fetch' },
  { id: 'build', label: 'Build' },
  { id: 'deploy', label: 'Deploy' },
  { id: 'live', label: 'Live' },
];

export const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'live', label: 'Live' },
  { value: 'fetching', label: 'Fetching' },
  { value: 'building', label: 'Building' },
  { value: 'deploying', label: 'Deploying' },
  { value: 'failed', label: 'Failed' },
  { value: 'queued', label: 'Queued' },
];
