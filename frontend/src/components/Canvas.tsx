import React, { useCallback, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Edge,
  Node,
  NodeTypes,
  ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';

import type { WorkflowNodeType } from '../types/workflow';
import { v4 as uuidv4 } from 'uuid';

function WorkflowNodeComponent({ data }: { data: { label: string } }) {
  return <div>{data.label}</div>;
}

const nodeTypes: NodeTypes = {
  start: WorkflowNodeComponent,
  process: WorkflowNodeComponent,
  condition: WorkflowNodeComponent,
  end: WorkflowNodeComponent,
};

interface CanvasProps {
  initialNodes?: Node[];
  initialEdges?: Edge[];
  onNodesChange?: (nodes: Node[]) => void;
  onEdgesChange?: (edges: Edge[]) => void;
}

function CanvasInner({
  initialNodes = [],
  initialEdges = [],
  onNodesChange,
  onEdgesChange,
}: CanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChangeInternal] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(initialEdges);

  React.useEffect(() => {
    setNodes(initialNodes);
  }, [initialNodes, setNodes]);

  React.useEffect(() => {
    setEdges(initialEdges);
  }, [initialEdges, setEdges]);

  const onNodesChange = useCallback(
    (changes: Node[]) => {
      onNodesChangeInternal(changes);
      if (onNodesChange) {
        setNodes((nds) => {
          onNodesChange(nds);
          return nds;
        });
      }
    },
    [onNodesChangeInternal, onNodesChange, setNodes]
  );

  const onEdgesChange = useCallback(
    (changes: Edge[]) => {
      onEdgesChangeInternal(changes);
      if (onEdgesChange) {
        setEdges((eds) => {
          onEdgesChange(eds);
          return eds;
        });
      }
    },
    [onEdgesChangeInternal, onEdgesChange, setEdges]
  );

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow') as WorkflowNodeType;
      if (!type) return;

      const position = {
        x: event.clientX - 240,
        y: event.clientY - 56,
      };

      const newNode: Node = {
        id: uuidv4(),
        type,
        position,
        data: {
          label: type === 'start'
            ? 'Start'
            : type === 'end'
            ? 'End'
            : type === 'condition'
            ? 'Condition'
            : 'Process',
        },
        className: `react-flow__node-${type}`,
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [setNodes]
  );

  return (
    <div ref={reactFlowWrapper} style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        fitView
        style={{ background: '#0a0a0a' }}
      >
        <Background color="#333" gap={20} />
        <Controls style={{ background: '#1a1a1a', border: '1px solid #333' }} />
        <MiniMap
          style={{ background: '#1a1a1a', border: '1px solid #333' }}
          nodeColor={(n) => {
            switch (n.type) {
              case 'start':
                return '#22c55e';
              case 'end':
                return '#ef4444';
              case 'condition':
                return '#f59e0b';
              default:
                return '#3b82f6';
            }
          }}
        />
      </ReactFlow>
    </div>
  );
}

export default function Canvas(props: CanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}
