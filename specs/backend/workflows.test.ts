import { describe, it, expect } from 'vitest';

const baseUrl = 'http://localhost:3001/api';

describe('Workflow API', () => {
  let workflowId: string;

  it('should create a workflow', async () => {
    const res = await fetch(`${baseUrl}/workflows`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Workflow',
        description: 'A test workflow',
        nodes: [
          { id: '1', type: 'start', position: { x: 100, y: 100 }, data: { label: 'Start' } }
        ],
        edges: [],
      }),
    });
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.id).toBeDefined();
    workflowId = json.data.id;
  });

  it('should get the created workflow', async () => {
    const res = await fetch(`${baseUrl}/workflows/${workflowId}`);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.name).toBe('Test Workflow');
    expect(json.data.nodes).toHaveLength(1);
  });

  it('should list workflows', async () => {
    const res = await fetch(`${baseUrl}/workflows`);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(Array.isArray(json.data)).toBe(true);
  });

  it('should update the workflow', async () => {
    const res = await fetch(`${baseUrl}/workflows/${workflowId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Updated Workflow',
        nodes: [],
        edges: [],
      }),
    });
    const json = await res.json();
    expect(json.success).toBe(true);
  });

  it('should delete the workflow', async () => {
    const res = await fetch(`${baseUrl}/workflows/${workflowId}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    expect(json.success).toBe(true);
  });
});
