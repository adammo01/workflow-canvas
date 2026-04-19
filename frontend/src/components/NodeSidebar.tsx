import React from 'react';
import type { WorkflowNodeType } from '../types/workflow';

interface NodeSidebarProps {
  onDragStart: (event: React.DragEvent, nodeType: WorkflowNodeType) => void;
}

const nodeTypes: Array<{ type: WorkflowNodeType; label: string; desc: string }> = [
  { type: 'start', label: 'Start', desc: 'Workflow entry point' },
  { type: 'process', label: 'Process', desc: 'Processing step' },
  { type: 'condition', label: 'Condition', desc: 'Branching logic' },
  { type: 'end', label: 'End', desc: 'Workflow exit point' },
];

export default function NodeSidebar({ onDragStart }: NodeSidebarProps) {
  return (
    <div className="sidebar">
      <h3>Nodes</h3>
      {nodeTypes.map(({ type, label, desc }) => (
        <div
          key={type}
          className="node-item"
          draggable
          onDragStart={(e) => onDragStart(e, type)}
        >
          <div className="node-type">{label}</div>
          <div className="node-desc">{desc}</div>
        </div>
      ))}
    </div>
  );
}
