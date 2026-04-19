import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/index.js';
import type { Workflow, SaveWorkflowRequest, WorkflowNode, WorkflowEdge } from '../types/workflow.js';

const router = Router();

router.get('/', (req, res) => {
  try {
    const workflows = db.prepare(`
      SELECT id, name, description, created_at as createdAt, updated_at as updatedAt
      FROM workflows
      ORDER BY updated_at DESC
    `).all();
    res.json({ success: true, data: workflows });
  } catch (error) {
    console.error('Error fetching workflows:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch workflows' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const row = db.prepare(`
      SELECT id, name, description, nodes, edges, created_at as createdAt, updated_at as updatedAt
      FROM workflows WHERE id = ?
    `).get(req.params.id) as Record<string, unknown> | undefined;

    if (!row) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }

    const workflow: Workflow = {
      id: row.id as string,
      name: row.name as string,
      description: row.description as string | undefined,
      nodes: JSON.parse(row.nodes as string) as WorkflowNode[],
      edges: JSON.parse(row.edges as string) as WorkflowEdge[],
      createdAt: row.createdAt as string,
      updatedAt: row.updatedAt as string,
    };

    res.json({ success: true, data: workflow });
  } catch (error) {
    console.error('Error fetching workflow:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch workflow' });
  }
});

router.post('/', (req, res) => {
  try {
    const { name, description, nodes, edges }: SaveWorkflowRequest = req.body;

    if (!name || !nodes || !edges) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const id = uuidv4();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO workflows (id, name, description, nodes, edges, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, description || null, JSON.stringify(nodes), JSON.stringify(edges), now, now);

    res.status(201).json({ success: true, data: { id } });
  } catch (error) {
    console.error('Error creating workflow:', error);
    res.status(500).json({ success: false, error: 'Failed to create workflow' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { name, description, nodes, edges }: SaveWorkflowRequest = req.body;
    const now = new Date().toISOString();

    const result = db.prepare(`
      UPDATE workflows
      SET name = ?, description = ?, nodes = ?, edges = ?, updated_at = ?
      WHERE id = ?
    `).run(name, description || null, JSON.stringify(nodes), JSON.stringify(edges), now, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }

    res.json({ success: true, data: { id: req.params.id } });
  } catch (error) {
    console.error('Error updating workflow:', error);
    res.status(500).json({ success: false, error: 'Failed to update workflow' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM workflows WHERE id = ?').run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Workflow not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting workflow:', error);
    res.status(500).json({ success: false, error: 'Failed to delete workflow' });
  }
});

export default router;
