import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

const DEFAULTS: Record<string, string> = {
  theme: 'system',
  firstDayOfWeek: '1',
  timeFormat: '12h',
  notifications: 'true',
  pomodoroFocusDuration: '25',
  pomodoroShortBreak: '5',
  pomodoroLongBreak: '15',
};

function getAllSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[];
  const map: Record<string, string> = { ...DEFAULTS };
  for (const row of rows) map[row.key] = row.value;
  return {
    theme: map.theme,
    firstDayOfWeek: Number(map.firstDayOfWeek),
    timeFormat: map.timeFormat,
    notifications: map.notifications === 'true',
    pomodoroFocusDuration: Number(map.pomodoroFocusDuration),
    pomodoroShortBreak: Number(map.pomodoroShortBreak),
    pomodoroLongBreak: Number(map.pomodoroLongBreak),
  };
}

// GET /api/settings
router.get('/', (_req: Request, res: Response) => {
  res.json(getAllSettings());
});

// PATCH /api/settings
router.patch('/', (req: Request, res: Response) => {
  const upsert = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );

  const allowed = ['theme', 'firstDayOfWeek', 'timeFormat', 'notifications',
                   'pomodoroFocusDuration', 'pomodoroShortBreak', 'pomodoroLongBreak'];

  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      upsert.run(key, String(req.body[key]));
    }
  }

  res.json(getAllSettings());
});

export default router;
