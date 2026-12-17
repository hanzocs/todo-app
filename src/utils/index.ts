import type { Task, Settings } from '../types';
import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns';

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatDate(dateStr: string | null, _settings?: Settings): string {
  if (!dateStr) return '';
  try {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'MMM d, yyyy');
  } catch {
    return dateStr;
  }
}

export function formatTime(timeStr: string | null, _settings?: Settings): string {
  if (!timeStr) return '';
  if (_settings?.timeFormat === '24h') return timeStr;
  try {
    const [h, m] = timeStr.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hour = h % 12 || 12;
    return `${hour}:${String(m).padStart(2, '0')} ${period}`;
  } catch {
    return timeStr;
  }
}

export function isOverdue(task: Task): boolean {
  if (!task.dueDate || task.status === 'completed') return false;
  try {
    const due = parseISO(task.dueDate);
    if (task.dueTime) {
      const [h, m] = task.dueTime.split(':').map(Number);
      due.setHours(h, m);
    } else {
      due.setHours(23, 59, 59);
    }
    return isPast(due);
  } catch {
    return false;
  }
}

export function isTodayTask(task: Task): boolean {
  if (!task.dueDate) return false;
  try {
    return isToday(parseISO(task.dueDate));
  } catch {
    return false;
  }
}

export function isUpcomingTask(task: Task): boolean {
  if (!task.dueDate) return false;
  try {
    const date = parseISO(task.dueDate);
    return !isToday(date) && !isPast(date);
  } catch {
    return false;
  }
}

export function getPriorityWeight(priority: string): number {
  if (priority === 'high') return 3;
  if (priority === 'medium') return 2;
  return 1;
}

export function sortTasks(tasks: Task[], by: 'date' | 'priority' | 'created' | 'title'): Task[] {
  return [...tasks].sort((a, b) => {
    if (by === 'priority') {
      return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
    }
    if (by === 'date') {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    }
    if (by === 'title') {
      return a.title.localeCompare(b.title);
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}

export function filterTasks(tasks: Task[], filters: {
  search?: string;
  priority?: string;
  category?: string;
  status?: string;
}): Task[] {
  return tasks.filter(task => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!task.title.toLowerCase().includes(q) &&
          !task.description.toLowerCase().includes(q) &&
          !task.tags.some(t => t.toLowerCase().includes(q))) {
        return false;
      }
    }
    if (filters.priority && filters.priority !== 'all' && task.priority !== filters.priority) return false;
    if (filters.category && filters.category !== 'all' && task.category !== filters.category) return false;
    if (filters.status && filters.status !== 'all' && task.status !== filters.status) return false;
    return true;
  });
}

export function getDaysInMonth(year: number, month: number): Date[] {
  const days: Date[] = [];
  const date = new Date(year, month, 1);
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
}

export function getWeekDays(firstDay: 0 | 1 = 1): string[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (firstDay === 1) {
    return [...days.slice(1), days[0]];
  }
  return days;
}
