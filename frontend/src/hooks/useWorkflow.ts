import { create } from 'zustand';
import type { Workflow, WorkflowNode, WorkflowEdge } from '../types/workflow';

interface WorkflowState {
  workflow: Workflow | null;
  workflows: Workflow[];
  isLoading: boolean;
  error: string | null;

  setWorkflow: (workflow: Workflow | null) => void;
  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  addNode: (node: WorkflowNode) => void;
  removeNode: (nodeId: string) => void;
  updateNode: (nodeId: string, data: Partial<WorkflowNode['data']>) => void;
  fetchWorkflows: () => Promise<void>;
  fetchWorkflow: (id: string) => Promise<void>;
  saveWorkflow: (name: string, description?: string) => Promise<string>;
  deleteWorkflow: (id: string) => Promise<void>;
  resetWorkflow: () => void;
}

const API_BASE = '/api/workflows';

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  workflow: null,
  workflows: [],
  isLoading: false,
  error: null,

  setWorkflow: (workflow) => set({ workflow }),

  setNodes: (nodes) =>
    set((state) => ({
      workflow: state.workflow ? { ...state.workflow, nodes } : null,
    })),

  setEdges: (edges) =>
    set((state) => ({
      workflow: state.workflow ? { ...state.workflow, edges } : null,
    })),

  addNode: (node) =>
    set((state) => ({
      workflow: state.workflow
        ? { ...state.workflow, nodes: [...state.workflow.nodes, node] }
        : null,
    })),

  removeNode: (nodeId) =>
    set((state) => ({
      workflow: state.workflow
        ? {
            ...state.workflow,
            nodes: state.workflow.nodes.filter((n) => n.id !== nodeId),
            edges: state.workflow.edges.filter(
              (e) => e.source !== nodeId && e.target !== nodeId
            ),
          }
        : null,
    })),

  updateNode: (nodeId, data) =>
    set((state) => ({
      workflow: state.workflow
        ? {
            ...state.workflow,
            nodes: state.workflow.nodes.map((n) =>
              n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
            ),
          }
        : null,
    })),

  fetchWorkflows: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(API_BASE);
      const json = await res.json();
      if (json.success) {
        set({ workflows: json.data, isLoading: false });
      } else {
        throw new Error(json.error);
      }
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  fetchWorkflow: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/${id}`);
      const json = await res.json();
      if (json.success) {
        set({ workflow: json.data, isLoading: false });
      } else {
        throw new Error(json.error);
      }
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  saveWorkflow: async (name, description) => {
    const { workflow } = get();
    if (!workflow) throw new Error('No workflow to save');

    set({ isLoading: true, error: null });
    try {
      const payload = {
        name,
        description,
        nodes: workflow.nodes,
        edges: workflow.edges,
      };

      const res = workflow.id
        ? await fetch(`${API_BASE}/${workflow.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

      const json = await res.json();
      if (json.success) {
        const newId = json.data.id;
        set((state) => ({
          workflow: state.workflow
            ? { ...state.workflow, id: newId, name, description }
            : null,
          isLoading: false,
        }));
        return newId;
      } else {
        throw new Error(json.error);
      }
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
      throw err;
    }
  },

  deleteWorkflow: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        set((state) => ({
          workflows: state.workflows.filter((w) => w.id !== id),
          isLoading: false,
        }));
      } else {
        throw new Error(json.error);
      }
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  resetWorkflow: () =>
    set({
      workflow: {
        id: '',
        name: 'Untitled Workflow',
        description: '',
        nodes: [],
        edges: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    }),
}));
