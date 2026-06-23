import { useEffect, useRef } from 'react';
import { useAppStore } from '../store/appStore';

/**
 * Polls deployment status until live/failed or unmount.
 */
export function useDeployPolling(deploymentId, enabled) {
  const refresh = useAppStore((s) => s.refreshDeploymentStatus);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!deploymentId || !enabled) return undefined;

    const tick = async () => {
      const st = await refresh(deploymentId);
      if (!st) return;
      if (st.status === 'live' || st.status === 'failed') {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    tick();
    intervalRef.current = setInterval(tick, 1200);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [deploymentId, enabled, refresh]);
}
