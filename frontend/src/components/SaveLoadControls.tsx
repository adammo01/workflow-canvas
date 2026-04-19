import React, { useState } from 'react';
import { useWorkflowStore } from '../hooks/useWorkflow';

interface SaveModalProps {
  onClose: () => void;
}

export default function SaveModal({ onClose }: SaveModalProps) {
  const { workflow, saveWorkflow } = useWorkflowStore();
  const [name, setName] = useState(workflow?.name || 'Untitled Workflow');
  const [description, setDescription] = useState(workflow?.description || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveWorkflow(name, description);
      onClose();
    } catch (err) {
      alert('Failed to save: ' + (err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="preview-modal" onClick={onClose}>
      <div className="preview-content" onClick={(e) => e.stopPropagation()}>
        <h2>Save Workflow</h2>
        <div style={{ marginTop: 16 }}>
          <label style={{ display: 'block', marginBottom: 8, color: '#9ca3af' }}>
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              background: '#252525',
              border: '1px solid #333',
              borderRadius: 6,
              color: 'white',
              fontSize: 14,
            }}
          />
        </div>
        <div style={{ marginTop: 16 }}>
          <label style={{ display: 'block', marginBottom: 8, color: '#9ca3af' }}>
            Description (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            style={{
              width: '100%',
              padding: '8px 12px',
              background: '#252525',
              border: '1px solid #333',
              borderRadius: 6,
              color: 'white',
              fontSize: 14,
              resize: 'vertical',
            }}
          />
        </div>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={isSaving || !name.trim()}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface LoadModalProps {
  onClose: () => void;
  onSelect: (id: string) => void;
}

export function LoadModal({ onClose, onSelect }: LoadModalProps) {
  const { workflows, fetchWorkflows, deleteWorkflow } = useWorkflowStore();

  React.useEffect(() => {
    fetchWorkflows();
  }, [fetchWorkflows]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this workflow?')) {
      await deleteWorkflow(id);
    }
  };

  return (
    <div className="preview-modal" onClick={onClose}>
      <div className="preview-content" onClick={(e) => e.stopPropagation()}>
        <h2>Load Workflow</h2>
        {workflows.length === 0 ? (
          <p style={{ color: '#9ca3af', marginTop: 16 }}>No saved workflows</p>
        ) : (
          <ul className="workflow-list" style={{ padding: 0, marginTop: 16 }}>
            {workflows.map((w) => (
              <li
                key={w.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{ cursor: 'pointer', flex: 1 }}
                  onClick={() => {
                    onSelect(w.id);
                    onClose();
                  }}
                >
                  <strong>{w.name}</strong>
                  {w.description && (
                    <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>
                      {w.description}
                    </p>
                  )}
                  <p style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>
                    Updated: {new Date(w.updatedAt).toLocaleString()}
                  </p>
                </div>
                <button
                  className="btn btn-danger"
                  style={{ padding: '4px 8px', fontSize: 12 }}
                  onClick={(e) => handleDelete(w.id, e)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
