import React, { useState, useCallback, useEffect } from 'react';
import Canvas from './components/Canvas';
import Toolbar from './components/Toolbar';
import NodeSidebar from './components/NodeSidebar';
import WorkflowPreview from './components/WorkflowPreview';
import SaveModal, { LoadModal } from './components/SaveLoadControls';
import { useWorkflowStore } from './hooks/useWorkflow';
import type { WorkflowNodeType } from './types/workflow';
import type { Node, Edge } from 'reactflow';

type ModalState = 'none' | 'save' | 'load' | 'preview';

export default function App() {
  const {
    workflow,
    setNodes,
    setEdges,
    resetWorkflow,
    fetchWorkflow,
  } = useWorkflowStore();

  const [modal, setModal] = useState<ModalState>('none');
  const [nodes, setLocalNodes] = useState<Node[]>([]);
  const [edges, setLocalEdges] = useState<Edge[]>([]);

  useEffect(() => {
    if (!workflow) {
      resetWorkflow();
    }
  }, [workflow, resetWorkflow]);

  const handleNodesChange = useCallback(
    (updatedNodes: Node[]) => {
      setLocalNodes(updatedNodes);
      setNodes(
        updatedNodes.map((n) => ({
          id: n.id,
          type: n.type as WorkflowNodeType,
          position: n.position,
          data: n.data as { label: string; description?: string },
        }))
      );
    },
    [setNodes]
  );

  const handleEdgesChange = useCallback(
    (updatedEdges: Edge[]) => {
      setLocalEdges(updatedEdges);
      setEdges(
        updatedEdges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          sourceHandle: e.sourceHandle || undefined,
          targetHandle: e.targetHandle || undefined,
          label: e.label as string | undefined,
        }))
      );
    },
    [setEdges]
  );

  const handleDragStart = (
    event: React.DragEvent,
    nodeType: WorkflowNodeType
  ) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleLoad = async (id: string) => {
    await fetchWorkflow(id);
    const wf = useWorkflowStore.getState().workflow;
    if (wf) {
      setLocalNodes(
        wf.nodes.map((n) => ({
          id: n.id,
          type: n.type,
          position: n.position,
          data: n.data,
          className: `react-flow__node-${n.type}`,
        }))
      );
      setLocalEdges(
        wf.edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          sourceHandle: e.sourceHandle,
          targetHandle: e.targetHandle,
          label: e.label,
        }))
      );
    }
  };

  const handleNew = () => {
    resetWorkflow();
    setLocalNodes([]);
    setLocalEdges([]);
    setModal('none');
  };

  return (
    <div className="app-container">
      <Toolbar
        onPreview={() => setModal('preview')}
        onSave={() => setModal('save')}
        onLoad={() => setModal('load')}
        onNew={handleNew}
      />

      <div className="main-content">
        <NodeSidebar onDragStart={handleDragStart} />

        <div className="canvas-wrapper">
          <Canvas
            initialNodes={nodes}
            initialEdges={edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={handleEdgesChange}
          />
        </div>
      </div>

      {modal === 'save' && (
        <SaveModal onClose={() => setModal('none')} />
      )}

      {modal === 'load' && (
        <LoadModal
          onClose={() => setModal('none')}
          onSelect={handleLoad}
        />
      )}

      {modal === 'preview' && (
        <WorkflowPreview
          nodes={
            useWorkflowStore.getState().workflow?.nodes || []
          }
          edges={
            useWorkflowStore.getState().workflow?.edges || []
          }
          onClose={() => setModal('none')}
        />
      )}
    </div>
  );
}
