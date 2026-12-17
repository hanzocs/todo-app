import React, { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import type { AppState, Task, Category, Settings, Page } from '../types';
import { loadState, saveState, clearState, generateId, updateDailyStats, calculateStreak } from './storage';
import { api } from '../api/client';

type Action =
  | { type: 'SET_STATE'; state: Partial<AppState> }
  | { type: 'ADD_TASK'; task: Task }
  | { type: 'UPDATE_TASK'; task: Task }
  | { type: 'DELETE_TASK'; id: string }
  | { type: 'TOGGLE_TASK'; task: Task }
  | { type: 'SET_CATEGORIES'; categories: Category[] }
  | { type: 'ADD_CATEGORY'; category: Category }
  | { type: 'UPDATE_CATEGORY'; category: Category }
  | { type: 'DELETE_CATEGORY'; id: string }
  | { type: 'UPDATE_SETTINGS'; settings: Settings }
  | { type: 'SET_DAILY_STATS'; stats: AppState['dailyStats'] }
  | { type: 'CLEAR_DATA' };

interface AppContextValue {
  state: AppState;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  selectedCategory: string | null;
  setSelectedCategory: (id: string | null) => void;
  loading: boolean;
  apiAvailable: boolean;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'order'>) => Promise<string>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<Settings>) => Promise<void>;
  clearData: () => Promise<void>;
  generateId: () => string;
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_STATE':
      return { ...state, ...action.state };
    case 'ADD_TASK': {
      const tasks = [...state.tasks, action.task];
      const dailyStats = updateDailyStats({ ...state, tasks });
      const { current, longest } = calculateStreak(dailyStats);
      return { ...state, tasks, dailyStats, currentStreak: current, longestStreak: longest };
    }
    case 'UPDATE_TASK': {
      const tasks = state.tasks.map(t => t.id === action.task.id ? action.task : t);
      const dailyStats = updateDailyStats({ ...state, tasks });
      const { current, longest } = calculateStreak(dailyStats);
      return { ...state, tasks, dailyStats, currentStreak: current, longestStreak: longest };
    }
    case 'DELETE_TASK': {
      const tasks = state.tasks.filter(t => t.id !== action.id);
      return { ...state, tasks };
    }
    case 'TOGGLE_TASK': {
      const tasks = state.tasks.map(t => t.id === action.task.id ? action.task : t);
      const dailyStats = updateDailyStats({ ...state, tasks });
      const { current, longest } = calculateStreak(dailyStats);
      return { ...state, tasks, dailyStats, currentStreak: current, longestStreak: longest };
    }
    case 'SET_CATEGORIES':
      return { ...state, categories: action.categories };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.category] };
    case 'UPDATE_CATEGORY':
      return { ...state, categories: state.categories.map(c => c.id === action.category.id ? action.category : c) };
    case 'DELETE_CATEGORY':
      return { ...state, categories: state.categories.filter(c => c.id !== action.id) };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: action.settings };
    case 'SET_DAILY_STATS': {
      const { current, longest } = calculateStreak(action.stats);
      return { ...state, dailyStats: action.stats, currentStreak: current, longestStreak: longest };
    }
    case 'CLEAR_DATA':
      clearState();
      return loadState();
    default:
      return state;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiAvailable, setApiAvailable] = useState(false);

  // Sync localStorage when in offline mode
  useEffect(() => {
    if (!apiAvailable) saveState(state);
  }, [state, apiAvailable]);

  // Load data from API on mount
  useEffect(() => {
    async function init() {
      try {
        await api.health();
        setApiAvailable(true);

        const [tasks, categories, settings, stats] = await Promise.all([
          api.tasks.getAll(),
          api.categories.getAll(),
          api.settings.get(),
          api.stats.getAll(),
        ]);

        dispatch({ type: 'SET_STATE', state: { tasks, categories, settings } });
        dispatch({ type: 'SET_DAILY_STATS', stats });
      } catch {
        // Backend not available — fall back to localStorage
        setApiAvailable(false);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  const addTask = useCallback(async (taskData: Omit<Task, 'id' | 'createdAt' | 'order'>) => {
    if (apiAvailable) {
      const task = await api.tasks.create(taskData);
      dispatch({ type: 'ADD_TASK', task });
      return task.id;
    } else {
      const task: Task = { ...taskData, id: generateId(), createdAt: new Date().toISOString(), order: state.tasks.length };
      dispatch({ type: 'ADD_TASK', task });
      return task.id;
    }
  }, [apiAvailable, state.tasks.length]);

  const updateTask = useCallback(async (task: Task) => {
    if (apiAvailable) {
      const updated = await api.tasks.update(task.id, task);
      dispatch({ type: 'UPDATE_TASK', task: updated });
    } else {
      dispatch({ type: 'UPDATE_TASK', task });
    }
  }, [apiAvailable]);

  const deleteTask = useCallback(async (id: string) => {
    if (apiAvailable) {
      await api.tasks.remove(id);
    }
    dispatch({ type: 'DELETE_TASK', id });
  }, [apiAvailable]);

  const toggleTask = useCallback(async (id: string) => {
    if (apiAvailable) {
      const task = await api.tasks.toggle(id);
      dispatch({ type: 'TOGGLE_TASK', task });
    } else {
      const task = state.tasks.find(t => t.id === id);
      if (!task) return;
      const updated: Task = {
        ...task,
        status: task.status === 'completed' ? 'pending' : 'completed',
        completedAt: task.status === 'completed' ? null : new Date().toISOString(),
      };
      dispatch({ type: 'TOGGLE_TASK', task: updated });
    }
  }, [apiAvailable, state.tasks]);

  const addCategory = useCallback(async (data: Omit<Category, 'id'>) => {
    if (apiAvailable) {
      const category = await api.categories.create(data);
      dispatch({ type: 'ADD_CATEGORY', category });
    } else {
      dispatch({ type: 'ADD_CATEGORY', category: { ...data, id: generateId() } });
    }
  }, [apiAvailable]);

  const updateCategory = useCallback(async (category: Category) => {
    if (apiAvailable) {
      const updated = await api.categories.update(category.id, category);
      dispatch({ type: 'UPDATE_CATEGORY', category: updated });
    } else {
      dispatch({ type: 'UPDATE_CATEGORY', category });
    }
  }, [apiAvailable]);

  const deleteCategory = useCallback(async (id: string) => {
    if (apiAvailable) await api.categories.remove(id);
    dispatch({ type: 'DELETE_CATEGORY', id });
  }, [apiAvailable]);

  const updateSettings = useCallback(async (settings: Partial<Settings>) => {
    if (apiAvailable) {
      const updated = await api.settings.update(settings);
      dispatch({ type: 'UPDATE_SETTINGS', settings: updated });
    } else {
      dispatch({ type: 'UPDATE_SETTINGS', settings: { ...state.settings, ...settings } });
    }
  }, [apiAvailable, state.settings]);

  const clearData = useCallback(async () => {
    if (apiAvailable) {
      await api.tasks.clear();
      const tasks = await api.tasks.getAll();
      dispatch({ type: 'SET_STATE', state: { tasks } });
    } else {
      dispatch({ type: 'CLEAR_DATA' });
    }
  }, [apiAvailable]);

  return (
    <AppContext.Provider value={{
      state, currentPage, setCurrentPage, selectedCategory, setSelectedCategory,
      loading, apiAvailable,
      addTask, updateTask, deleteTask, toggleTask,
      addCategory, updateCategory, deleteCategory,
      updateSettings, clearData, generateId,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
