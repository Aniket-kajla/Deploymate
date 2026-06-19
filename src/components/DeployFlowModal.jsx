import { useMemo, useState } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { DeployForm } from './DeployForm';
import { DeployStepper } from './DeployStepper';
import { StatusBadge } from './StatusBadge';
import { useAppStore } from '../store/appStore';
import { useDeployPolling } from '../hooks/useDeployPolling';
import { useToast } from '../hooks/useToast';
import { parseEnvBlock } from '../utils/validation';

const initialForm = {
  sourceMode: 'git',
  projectType: 'frontend',
  repo: '',
  branch: 'main',
  appName: '',
  sourceZip: null,
  installCommand: 'npm install',
  buildCommand: 'npm run build',
  startCommand: '',
  outputDir: 'dist',
  envText: '',
};

const typeLabels = {
  frontend: 'frontend site',
  backend: 'backend API',
  fullstack: 'frontend + backend app',
};

export function DeployFlowModal({ open, onClose, onComplete }) {
  const [step, setStep] = useState('form');
  const [values, setValues] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [activeId, setActiveId] = useState(null);

  const triggerDeploy = useAppStore((s) => s.triggerDeploy);
  const refreshStatus = useAppStore((s) => s.refreshDeploymentStatus);
  const deploymentActionLoading = useAppStore((s) => s.deploymentActionLoading);
  const activeDeployment = useAppStore((s) => s.deployments.find((d) => d.id === activeId));
  const toast = useToast();

  useDeployPolling(activeId, Boolean(activeId) && step === 'progress');

  const handleChange = (field, value) => {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'projectType') {
        if (value === 'backend') {
          next.buildCommand = '';
          next.outputDir = '';
          next.startCommand = next.startCommand || 'npm start';
        } else if (value === 'frontend') {
          next.buildCommand = next.buildCommand || 'npm run build';
          next.outputDir = next.outputDir || 'dist';
          next.startCommand = '';
        } else {
          next.buildCommand = next.buildCommand || 'npm run build';
          next.outputDir = next.outputDir || 'dist';
          next.startCommand = next.startCommand || 'npm start';
        }
      }
      return next;
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    if (values.sourceMode === 'git' && !values.repo.trim()) nextErrors.repo = 'Repository is required';
    if (values.sourceMode === 'git' && !values.branch.trim()) nextErrors.branch = 'Branch is required';
    if (values.sourceMode === 'upload' && !values.sourceZip) nextErrors.sourceZip = 'Upload a ZIP file';
    if (values.sourceMode === 'upload' && !values.appName.trim()) {
      nextErrors.appName = 'App name is required for ZIP uploads';
    }
    if (values.projectType !== 'backend' && !values.outputDir.trim()) {
      nextErrors.outputDir = 'Output directory is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleClose = () => {
    setStep('form');
    setValues(initialForm);
    setErrors({});
    setActiveId(null);
    onClose();
  };

  const handleSubmitForm = () => {
    if (!validate()) return;
    setStep('confirm');
  };

  const handleConfirmDeploy = async () => {
    try {
      const envVars = parseEnvBlock(values.envText);
      const dep = await triggerDeploy({
        repo: values.sourceMode === 'git' ? values.repo.trim() : undefined,
        branch: values.sourceMode === 'git' ? values.branch.trim() : undefined,
        appName: values.appName.trim() || undefined,
        sourceZip: values.sourceMode === 'upload' ? values.sourceZip : undefined,
        projectType: values.projectType,
        installCommand: values.installCommand.trim() || undefined,
        buildCommand: values.projectType !== 'backend' ? values.buildCommand.trim() || undefined : undefined,
        startCommand: values.projectType !== 'frontend' ? values.startCommand.trim() || undefined : undefined,
        outputDir: values.projectType !== 'backend' ? values.outputDir.trim() || undefined : undefined,
        envVars,
      });
      setActiveId(dep.id);
      setStep('progress');
      await refreshStatus(dep.id);
      onComplete?.(dep);
    } catch (err) {
      toast.error(err.message || 'Deployment failed to start');
    }
  };

  const title = useMemo(() => {
    if (step === 'confirm') return 'Confirm deployment';
    if (step === 'progress') {
      if (activeDeployment?.status === 'live') return 'Deployment live';
      if (activeDeployment?.status === 'failed') return 'Deployment failed';
      return 'Deployment in progress';
    }
    return 'New deployment';
  }, [step, activeDeployment?.status]);

  const stepperProps = {
    currentStep: activeDeployment?.currentStep || 'fetch',
    progress: typeof activeDeployment?.progress === 'number' ? activeDeployment.progress : 8,
  };

  const sourceLabel = values.sourceMode === 'git' ? values.repo || 'this repository' : values.sourceZip?.name;

  return (
    <Modal
      open={open}
      title={title}
      onClose={handleClose}
      footer={
        step === 'form' ? (
          <>
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSubmitForm}>
              Continue
            </Button>
          </>
        ) : step === 'confirm' ? (
          <>
            <Button type="button" variant="secondary" onClick={() => setStep('form')}>
              Back
            </Button>
            <Button type="button" onClick={handleConfirmDeploy} disabled={deploymentActionLoading}>
              {deploymentActionLoading ? 'Starting...' : 'Deploy now'}
            </Button>
          </>
        ) : (
          <Button type="button" variant="secondary" onClick={handleClose}>
            Close
          </Button>
        )
      }
    >
      {step === 'form' ? <DeployForm values={values} errors={errors} onChange={handleChange} /> : null}

      {step === 'confirm' ? (
        <div className="space-y-3 text-sm text-neutral-700 dark:text-cream-100">
          <p>
            Deploy <strong>{sourceLabel}</strong>
            {values.sourceMode === 'git' ? (
              <>
                {' '}
                from <strong>{values.branch || 'main'}</strong>
              </>
            ) : null}{' '}
            as a <strong>{typeLabels[values.projectType]}</strong>.
          </p>
          <p className="text-neutral-500 dark:text-neutral-400">
            DeployMate will install dependencies, build static assets when needed, and start backend services behind a
            stable proxy URL.
          </p>
        </div>
      ) : null}

      {step === 'progress' && activeId ? (
        <div className="space-y-4">
          <DeployStepper currentStep={stepperProps.currentStep} progress={stepperProps.progress} />
          {activeDeployment ? (
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={activeDeployment.status} />
              {activeDeployment.status === 'live' ? (
                <span className="text-xs font-medium text-mint-700 dark:text-mint-300">Ready to use</span>
              ) : null}
            </div>
          ) : null}
          {activeDeployment?.url ? (
            <a
              className="block truncate text-sm font-semibold text-mint-700 hover:underline dark:text-mint-300"
              href={activeDeployment.url}
              target="_blank"
              rel="noreferrer"
            >
              App: {activeDeployment.url}
            </a>
          ) : null}
          {activeDeployment?.serviceUrl ? (
            <a
              className="block truncate text-sm font-semibold text-sky-700 hover:underline dark:text-sky-300"
              href={activeDeployment.serviceUrl}
              target="_blank"
              rel="noreferrer"
            >
              API: {activeDeployment.serviceUrl}
            </a>
          ) : null}
          {activeDeployment?.status === 'failed' ? (
            <p className="text-sm text-red-600 dark:text-red-300">
              Check the logs page for details on what went wrong.
            </p>
          ) : null}
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Deployment ID: <span className="font-mono">{activeId}</span>
          </p>
        </div>
      ) : null}
    </Modal>
  );
}
