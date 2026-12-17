import type { AppState, Settings, Category, DailyStats } from '../types';

const STORAGE_KEY = 'todo_app_state';

const defaultCategories: Category[] = [
  { id: 'work', name: 'Work', color: '#6366f1', icon: 'briefcase' },
  { id: 'personal', name: 'Personal', color: '#10b981', icon: 'user' },
  { id: 'health', name: 'Health', color: '#ef4444', icon: 'heart' },
  { id: 'learning', name: 'Learning', color: '#f59e0b', icon: 'book' },
  { id: 'finance', name: 'Finance', color: '#3b82f6', icon: 'dollar-sign' },
];

const defaultSettings: Settings = {
  theme: 'system',
  firstDayOfWeek: 1,
  timeFormat: '12h',
  notifications: true,
  pomodoroFocusDuration: 25,
  pomodoroShortBreak: 5,
  pomodoroLongBreak: 15,
};

const defaultState: AppState = {
  tasks: [],
  categories: defaultCategories,
  settings: defaultSettings,
  streakData: [],
  currentStreak: 0,
  longestStreak: 0,
  dailyStats: [],
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...defaultState,
      ...parsed,
      tasks: (parsed.tasks || []) as AppState['tasks'],
      settings: { ...defaultSettings, ...parsed.settings },
      categories: parsed.categories?.length ? parsed.categories : defaultCategories,
    };
  } catch {
    return defaultState;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state', e);
  }
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

export function updateDailyStats(state: AppState): DailyStats[] {
  const today = new Date().toISOString().split('T')[0];
  const todayTasks = state.tasks.filter(t => {
    const due = t.dueDate;
    return due === today || (!due && new Date(t.createdAt).toISOString().split('T')[0] === today);
  });
  const completed = todayTasks.filter(t => t.status === 'completed').length;
  const total = todayTasks.length;

  const existing = state.dailyStats.filter(s => s.date !== today);
  return [...existing, { date: today, completed, total }].slice(-30);
}

export function calculateStreak(stats: DailyStats[]): { current: number; longest: number } {
  const sorted = [...stats].sort((a, b) => b.date.localeCompare(a.date));
  let current = 0;
  let longest = 0;
  let streak = 0;
  const today = new Date().toISOString().split('T')[0];

  for (let i = 0; i < 365; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const stat = sorted.find(s => s.date === dateStr);
    if (stat && stat.completed > 0) {
      streak++;
      if (i === 0 || current > 0) current = streak;
    } else {
      if (streak > longest) longest = streak;
      streak = 0;
      if (dateStr !== today) break;
    }
  }
  if (streak > longest) longest = streak;
  return { current, longest };
}
