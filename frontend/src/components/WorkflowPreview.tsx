import React, { useMemo } from 'react';
import type { WorkflowNode, WorkflowEdge } from '../types/workflow';

interface WorkflowPreviewProps {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  onClose: () => void;
}

export default function WorkflowPreview({
  nodes,
  edges,
  onClose,
}: WorkflowPreviewProps) {
  const executionOrder = useMemo(() => {
    if (nodes.length === 0) return [];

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
    if (startNodes.length === 0 && nodes.length > 0) {
      startNodes.push(nodes[0]);
    }

    const queue = [...startNodes];
    const visited = new Set<string>();
    const order: WorkflowNode[] = [];

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current.id)) continue;
      visited.add(current.id);
      order.push(current);

      adjacency.get(current.id)?.forEach((neighbor) => {
        if (!visited.has(neighbor)) {
          queue.push(nodes.find((n) => n.id === neighbor)!);
        }
      });
    }

    nodes.forEach((n) => {
      if (!visited.has(n.id)) {
        order.push(n);
      }
    });

    return order;
  }, [nodes, edges]);

  return (
    <div className="preview-modal" onClick={onClose}>
      <div className="preview-content" onClick={(e) => e.stopPropagation()}>
        <h2>Execution Order</h2>
        {executionOrder.length === 0 ? (
          <p style={{ color: '#9ca3af' }}>No nodes to execute</p>
        ) : (
          <ol className="preview-list">
            {executionOrder.map((node, index) => (
              <li key={node.id} data-step={index + 1}>
                <span style={{ textTransform: 'capitalize' }}>{node.type}:</span>
                {' '}
                {node.data.label}
              </li>
            ))}
          </ol>
        )}
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
