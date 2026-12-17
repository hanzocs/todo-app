import { Router, Request, Response } from 'express';
import db from '../db';
import { randomUUID } from 'crypto';

const router = Router();

interface TaskRow {
  id: string;
  title: string;
  description: string;
  due_date: string | null;
  due_time: string | null;
  priority: string;
  category: string;
  tags: string;
  status: string;
  subtasks: string;
  notes: string;
  created_at: string;
  completed_at: string | null;
  order: number;
}

function rowToTask(row: TaskRow) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    dueDate: row.due_date,
    dueTime: row.due_time,
    priority: row.priority,
    category: row.category,
    tags: JSON.parse(row.tags),
    status: row.status,
    subtasks: JSON.parse(row.subtasks),
    notes: row.notes,
    createdAt: row.created_at,
    completedAt: row.completed_at,
    order: row.order,
  };
}

// GET /api/tasks
router.get('/', (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM tasks ORDER BY "order" ASC, created_at DESC').all() as TaskRow[];
  res.json(rows.map(rowToTask));
});

// GET /api/tasks/:id
router.get('/:id', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id) as TaskRow | undefined;
  if (!row) return res.status(404).json({ error: 'Task not found' });
  res.json(rowToTask(row));
});

// POST /api/tasks
router.post('/', (req: Request, res: Response) => {
  const { title, description = '', dueDate, dueTime, priority = 'medium',
          category = '', tags = [], status = 'pending', subtasks = [],
          notes = '', completedAt, order = 0 } = req.body;

  if (!title?.trim()) return res.status(400).json({ error: 'Title is required' });

  const id = randomUUID();
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO tasks (id, title, description, due_date, due_time, priority, category,
      tags, status, subtasks, notes, created_at, completed_at, "order")
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, title.trim(), description, dueDate ?? null, dueTime ?? null,
         priority, category, JSON.stringify(tags), status,
         JSON.stringify(subtasks), notes, createdAt, completedAt ?? null, order);

  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as TaskRow;
  res.status(201).json(rowToTask(row));
});

// PUT /api/tasks/:id  — full replace (send complete task object)
router.put('/:id', (req: Request, res: Response) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id) as TaskRow | undefined;
  if (!existing) return res.status(404).json({ error: 'Task not found' });

  const {
    title = existing.title,
    description = existing.description,
    dueDate = existing.due_date,
    dueTime = existing.due_time,
    priority = existing.priority,
    category = existing.category,
    tags,
    status = existing.status,
    subtasks,
    notes = existing.notes,
    completedAt = existing.completed_at,
    order = existing.order,
  } = req.body;

  if (!title?.trim()) return res.status(400).json({ error: 'Title cannot be empty' });

  db.prepare(`
    UPDATE tasks SET
      title = ?, description = ?, due_date = ?, due_time = ?,
      priority = ?, category = ?, tags = ?, status = ?,
      subtasks = ?, notes = ?, completed_at = ?, "order" = ?
    WHERE id = ?
  `).run(
    title.trim(), description,
    dueDate ?? null, dueTime ?? null,
    priority, category,
    JSON.stringify(tags ?? JSON.parse(existing.tags)),
    status,
    JSON.stringify(subtasks ?? JSON.parse(existing.subtasks)),
    notes,
    completedAt ?? null,
    order,
    req.params.id,
  );

  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id) as TaskRow;
  res.json(rowToTask(row));
});

// PATCH /api/tasks/:id/toggle
router.patch('/:id/toggle', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id) as TaskRow | undefined;
  if (!row) return res.status(404).json({ error: 'Task not found' });

  const newStatus = row.status === 'completed' ? 'pending' : 'completed';
  const completedAt = newStatus === 'completed' ? new Date().toISOString() : null;

  db.prepare('UPDATE tasks SET status = ?, completed_at = ? WHERE id = ?')
    .run(newStatus, completedAt, req.params.id);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id) as TaskRow;
  res.json(rowToTask(updated));
});

// DELETE /api/tasks/:id
router.delete('/:id', (req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Task not found' });
  res.json({ success: true });
});

// DELETE /api/tasks  — clear all
router.delete('/', (_req: Request, res: Response) => {
  db.prepare('DELETE FROM tasks').run();
  res.json({ success: true });
});

export default router;
