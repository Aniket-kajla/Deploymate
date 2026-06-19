import { create } from 'zustand';
import * as deployService from '../services/deployService';
import * as logService from '../services/logService';

const initialFilters = { search: '', status: 'all' };

export const useAppStore = create((set, get) => ({
  deployments: [],
  deploymentsLoading: false,
  deploymentActionLoading: false,
  logsLines: [],
  logsLoading: false,
  logsDeploymentId: null,
  filters: { ...initialFilters },
  lastError: null,

  setFilters: (partial) =>
    set((s) => ({ filters: { ...s.filters, ...partial } })),

  clearError: () => set({ lastError: null }),

  loadDeployments: async () => {
    set({ deploymentsLoading: true, lastError: null });
    try {
      const data = await deployService.fetchDeployments();
      set({ deployments: data.deployments ?? [], deploymentsLoading: false });
    } catch (e) {
      set({ lastError: e.message, deploymentsLoading: false });
    }
  },

  upsertDeployment: (deployment) =>
    set((s) => {
      const idx = s.deployments.findIndex((d) => d.id === deployment.id);
      if (idx === -1) return { deployments: [deployment, ...s.deployments] };
      const next = [...s.deployments];
      next[idx] = { ...next[idx], ...deployment };
      return { deployments: next };
    }),

  triggerDeploy: async (payload) => {
    set({ deploymentActionLoading: true, lastError: null });
    try {
      const data = await deployService.triggerDeploy(payload);
      const dep = data.deployment;
      set((s) => ({
        deployments: [dep, ...s.deployments.filter((d) => d.id !== dep.id)],
        deploymentActionLoading: false,
      }));
      return dep;
    } catch (e) {
      set({ lastError: e.message, deploymentActionLoading: false });
      throw e;
    }
  },

  refreshDeploymentStatus: async (id) => {
    try {
      const data = await deployService.fetchDeploymentStatus(id);
      const st = data.status;
      if (!st) return;
      set((s) => {
        const idx = s.deployments.findIndex((d) => d.id === id);
        if (idx === -1) return {};
        const next = [...s.deployments];
        const cur = next[idx];
        next[idx] = {
          ...cur,
          status: st.status,
          url: st.url || cur.url,
          serviceUrl: st.serviceUrl || cur.serviceUrl,
          currentStep: st.currentStep,
          progress: st.progress,
          updatedAt: new Date().toISOString(),
        };
        return { deployments: next };
      });
      return st;
    } catch (e) {
      set({ lastError: e.message });
      return null;
    }
  },

  loadLogs: async (deploymentId) => {
    if (!deploymentId) {
      set({ logsLines: [], logsLoading: false, logsDeploymentId: null });
      return;
    }
    set({ logsLoading: true, logsDeploymentId: deploymentId, lastError: null });
    try {
      const data = await logService.fetchLogs(deploymentId);
      set({
        logsLines: data.lines ?? [],
        logsLoading: false,
      });
    } catch (e) {
      set({ lastError: e.message, logsLoading: false, logsLines: [] });
    }
  },

  getFilteredDeployments: () => {
    const { deployments, filters } = get();
    const q = filters.search.trim().toLowerCase();
    return deployments.filter((d) => {
      const matchStatus = filters.status === 'all' || d.status === filters.status;
      const matchSearch =
        !q ||
        d.appName?.toLowerCase().includes(q) ||
        d.repo?.toLowerCase().includes(q) ||
        d.branch?.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  },
}));
