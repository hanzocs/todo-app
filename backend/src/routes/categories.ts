import { Router, Request, Response } from 'express';
import db from '../db';
import { randomUUID } from 'crypto';

const router = Router();

// GET /api/categories
router.get('/', (_req: Request, res: Response) => {
  res.json(db.prepare('SELECT * FROM categories').all());
});

// POST /api/categories
router.post('/', (req: Request, res: Response) => {
  const { name, color = '#6366f1', icon = 'tag' } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });

  const id = randomUUID();
  db.prepare('INSERT INTO categories (id, name, color, icon) VALUES (?, ?, ?, ?)')
    .run(id, name.trim(), color, icon);

  res.status(201).json(db.prepare('SELECT * FROM categories WHERE id = ?').get(id));
});

// PUT /api/categories/:id
router.put('/:id', (req: Request, res: Response) => {
  const existing = db.prepare('SELECT id FROM categories WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Category not found' });

  const { name, color, icon } = req.body;
  db.prepare(`
    UPDATE categories SET
      name  = COALESCE(?, name),
      color = COALESCE(?, color),
      icon  = COALESCE(?, icon)
    WHERE id = ?
  `).run(name?.trim() ?? null, color ?? null, icon ?? null, req.params.id);

  res.json(db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id));
});

// DELETE /api/categories/:id
router.delete('/:id', (req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Category not found' });
  res.json({ success: true });
});

export default router;
