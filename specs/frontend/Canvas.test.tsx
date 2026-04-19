import { describe, it, expect } from 'vitest';

describe('Workflow Canvas', () => {
  it('should create a workflow node', () => {
    const node = {
      id: '1',
      type: 'start' as const,
      position: { x: 100, y: 100 },
      data: { label: 'Start' },
    };
    expect(node.id).toBe('1');
    expect(node.type).toBe('start');
    expect(node.data.label).toBe('Start');
  });

  it('should calculate execution order correctly', () => {
    const nodes = [
      { id: '1', type: 'start' as const, position: { x: 0, y: 0 }, data: { label: 'Start' } },
      { id: '2', type: 'process' as const, position: { x: 100, y: 0 }, data: { label: 'Process' } },
      { id: '3', type: 'end' as const, position: { x: 200, y: 0 }, data: { label: 'End' } },
    ];

    const edges = [
      { id: 'e1', source: '1', target: '2' },
      { id: 'e2', source: '2', target: '3' },
    ];

    const adjacency = new Map<string, string[]>();
    const inDegree = new Map<string, number>();

    nodes.forEach((n) => {
      adjacency.set(n.id, []);
      inDegree.set(n.id, 0);
    });

    edges.forEach((e) => {
      adjacency.get(e.source)?.push(e.target);
      inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
    });

    const startNodes = nodes.filter((n) => inDegree.get(n.id) === 0);
    const queue = [...startNodes];
    const visited = new Set<string>();
    const order: string[] = [];

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current.id)) continue;
      visited.add(current.id);
      order.push(current.id);

      adjacency.get(current.id)?.forEach((neighbor) => {
        if (!visited.has(neighbor)) {
          queue.push(nodes.find((n) => n.id === neighbor)!);
        }
      });
    }

    expect(order).toEqual(['1', '2', '3']);
  });
});
