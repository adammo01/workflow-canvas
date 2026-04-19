import React from 'react';
import { useWorkflowStore } from '../hooks/useWorkflow';

interface ToolbarProps {
  onPreview: () => void;
  onSave: () => void;
  onLoad: () => void;
  onNew: () => void;
}

export default function Toolbar({ onPreview, onSave, onLoad, onNew }: ToolbarProps) {
  const { workflow } = useWorkflowStore();

  return (
    <div className="toolbar">
      <h1>Workflow Canvas</h1>
      {workflow?.name && (
        <span style={{ color: '#9ca3af', fontSize: 14 }}>{workflow.name}</span>
      )}
      <div className="toolbar-actions">
        <button className="btn btn-secondary" onClick={onNew}>
          New
        </button>
        <button className="btn btn-secondary" onClick={onLoad}>
          Load
        </button>
        <button className="btn btn-secondary" onClick={onSave}>
          Save
        </button>
        <button className="btn btn-primary" onClick={onPreview}>
          Run Preview
        </button>
      </div>
    </div>
  );
}
