import type { Task, Category, Settings, DailyStats } from '../types';

const BASE = import.meta.env.VITE_API_URL ?? '/api';

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// --- Tasks ---
export const api = {
  tasks: {
    getAll: ()                      => req<Task[]>('GET', '/tasks'),
    create: (data: Omit<Task, 'id' | 'createdAt' | 'order'>) =>
                                       req<Task>('POST', '/tasks', data),
    update: (id: string, data: Partial<Task>) =>
                                       req<Task>('PUT', `/tasks/${id}`, data),
    toggle: (id: string)            => req<Task>('PATCH', `/tasks/${id}/toggle`),
    remove: (id: string)            => req<{ success: true }>('DELETE', `/tasks/${id}`),
    clear:  ()                      => req<{ success: true }>('DELETE', '/tasks'),
  },

  categories: {
    getAll: ()                                   => req<Category[]>('GET', '/categories'),
    create: (data: Omit<Category, 'id'>)         => req<Category>('POST', '/categories', data),
    update: (id: string, data: Partial<Category>) => req<Category>('PUT', `/categories/${id}`, data),
    remove: (id: string)                         => req<{ success: true }>('DELETE', `/categories/${id}`),
  },

  settings: {
    get:    ()                           => req<Settings>('GET', '/settings'),
    update: (data: Partial<Settings>)   => req<Settings>('PATCH', '/settings', data),
  },

  stats: {
    getAll: ()                                              => req<DailyStats[]>('GET', '/stats'),
    update: (date: string, data: { completed: number; total: number }) =>
                                                              req<DailyStats>('PUT', `/stats/${date}`, data),
  },

  health: () => req<{ status: string }>('GET', '/health'),
};
