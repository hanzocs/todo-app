import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import tasksRouter from './routes/tasks';
import categoriesRouter from './routes/categories';
import settingsRouter from './routes/settings';
import statsRouter from './routes/stats';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}));
app.use(express.json());

// Routes
app.use('/api/tasks',      tasksRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/settings',   settingsRouter);
app.use('/api/stats',      statsRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`✅ Taskly API running at http://localhost:${PORT}`);
  console.log(`   Endpoints:`);
  console.log(`   GET/POST   /api/tasks`);
  console.log(`   GET/PUT/   /api/tasks/:id`);
  console.log(`   PATCH      /api/tasks/:id/toggle`);
  console.log(`   DELETE     /api/tasks/:id`);
  console.log(`   GET/POST/  /api/categories`);
  console.log(`   PUT/DELETE /api/categories/:id`);
  console.log(`   GET/PATCH  /api/settings`);
  console.log(`   GET/PUT    /api/stats`);
});
