import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

interface StatRow { date: string; completed: number; total: number; }

// GET /api/stats  — last 30 days
router.get('/', (_req: Request, res: Response) => {
  const rows = db.prepare(
    'SELECT date, completed, total FROM daily_stats ORDER BY date DESC LIMIT 30'
  ).all() as StatRow[];
  res.json(rows);
});

// PUT /api/stats/:date
router.put('/:date', (req: Request, res: Response) => {
  const { completed, total } = req.body;
  db.prepare(`
    INSERT INTO daily_stats (date, completed, total) VALUES (?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET completed = excluded.completed, total = excluded.total
  `).run(req.params.date, completed ?? 0, total ?? 0);

  const row = db.prepare('SELECT * FROM daily_stats WHERE date = ?').get(req.params.date);
  res.json(row);
});

export default router;
