export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'completed';
export type Theme = 'light' | 'dark' | 'system';
export type Page = 'dashboard' | 'inbox' | 'today' | 'upcoming' | 'all' | 'completed' | 'categories' | 'settings';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string | null;
  dueTime: string | null;
  priority: Priority;
  category: string;
  tags: string[];
  status: TaskStatus;
  subtasks: Subtask[];
  notes: string;
  createdAt: string;
  completedAt: string | null;
  order: number;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Settings {
  theme: Theme;
  firstDayOfWeek: 0 | 1;
  timeFormat: '12h' | '24h';
  notifications: boolean;
  pomodoroFocusDuration: number;
  pomodoroShortBreak: number;
  pomodoroLongBreak: number;
}

export interface PomodoroState {
  mode: 'focus' | 'short' | 'long';
  timeLeft: number;
  isRunning: boolean;
  sessionsCompleted: number;
}

export interface DailyStats {
  date: string;
  completed: number;
  total: number;
}

export interface AppState {
  tasks: Task[];
  categories: Category[];
  settings: Settings;
  streakData: { date: string; completed: number }[];
  currentStreak: number;
  longestStreak: number;
  dailyStats: DailyStats[];
}
