import { Input } from './Input';
import { TextArea } from './TextArea';

export function DeployForm({ values, errors, onChange }) {
  const fieldClass =
    'w-full rounded-xl border border-cream-300/80 bg-white/80 px-3 py-2.5 text-sm text-neutral-900 shadow-sm focus:border-mint-500 focus:outline-none focus:ring-2 focus:ring-mint-400/40 dark:border-neutral-700 dark:bg-neutral-900/80 dark:text-cream-50';

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-cream-200">Source</label>
          <select className={fieldClass} value={values.sourceMode} onChange={(e) => onChange('sourceMode', e.target.value)}>
            <option value="git">Git repository</option>
            <option value="upload">ZIP upload</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-cream-200">Hosting type</label>
          <select className={fieldClass} value={values.projectType} onChange={(e) => onChange('projectType', e.target.value)}>
            <option value="frontend">Frontend site</option>
            <option value="backend">Backend API</option>
            <option value="fullstack">Frontend + backend</option>
          </select>
        </div>
      </div>

      {values.sourceMode === 'git' ? (
        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <Input
            label="GitHub repository"
            name="repo"
            placeholder="owner/repo or https://github.com/owner/repo"
            value={values.repo}
            onChange={(e) => onChange('repo', e.target.value)}
            error={errors.repo}
            autoComplete="off"
          />
          <Input
            label="Branch"
            name="branch"
            placeholder="main"
            value={values.branch}
            onChange={(e) => onChange('branch', e.target.value)}
            error={errors.branch}
          />
        </div>
      ) : (
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-cream-200">Project ZIP</label>
          <input
            className={fieldClass}
            type="file"
            accept=".zip,application/zip,application/x-zip-compressed"
            onChange={(e) => onChange('sourceZip', e.target.files?.[0] || null)}
          />
          {values.sourceZip ? (
            <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">{values.sourceZip.name}</p>
          ) : null}
          {errors.sourceZip ? <p className="mt-1.5 text-xs font-medium text-red-600">{errors.sourceZip}</p> : null}
          <p className="mt-2 rounded-lg bg-cream-200/80 px-3 py-2 text-xs text-neutral-600 dark:bg-neutral-800/80 dark:text-neutral-400">
            <strong>ZIP tips:</strong> For React/Vite apps, run <code className="rounded bg-white/80 px-1 dark:bg-neutral-900">npm run build</code>{' '}
            first, then zip the <code className="rounded bg-white/80 px-1 dark:bg-neutral-900">dist</code> folder — or include the full{' '}
            <code className="rounded bg-white/80 px-1 dark:bg-neutral-900">src/</code> folder. Static HTML sites work as-is with no build step.
          </p>
        </div>
      )}

      <Input
        label="App name"
        name="appName"
        placeholder="my-saas-app"
        value={values.appName}
        onChange={(e) => onChange('appName', e.target.value)}
        error={errors.appName}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Install command"
          name="installCommand"
          placeholder="npm install"
          value={values.installCommand}
          onChange={(e) => onChange('installCommand', e.target.value)}
        />
        {values.projectType !== 'backend' ? (
          <>
            <Input
              label="Build command"
              name="buildCommand"
              placeholder="npm run build"
              value={values.buildCommand}
              onChange={(e) => onChange('buildCommand', e.target.value)}
            />
            <Input
              label="Output directory"
              name="outputDir"
              placeholder="dist"
              value={values.outputDir}
              onChange={(e) => onChange('outputDir', e.target.value)}
              error={errors.outputDir}
            />
          </>
        ) : null}
        {values.projectType !== 'frontend' ? (
          <Input
            label="Start command"
            name="startCommand"
            placeholder="npm start"
            value={values.startCommand}
            onChange={(e) => onChange('startCommand', e.target.value)}
          />
        ) : null}
      </div>

      <TextArea
        label="Environment variables"
        name="env"
        placeholder={'API_KEY=...\nDATABASE_URL=...'}
        value={values.envText}
        onChange={(e) => onChange('envText', e.target.value)}
        error={errors.envText}
      />
      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        One variable per line. Backend services receive PORT automatically; add DATABASE_URL, API keys, or frontend
        build variables here. Static HTML sites do not need a build command — leave defaults or clear the build command.
      </p>
    </div>
  );
}
