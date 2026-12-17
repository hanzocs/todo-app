import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Inbox, Sun, Calendar, ListTodo, CheckSquare,
  Tag, Settings, Plus, X, Flame
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import type { Page } from '../../types';

interface NavItem {
  id: Page;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: () => void;
}

export function Sidebar({ isOpen, onClose, onAddTask }: SidebarProps) {
  const { state, currentPage, setCurrentPage, setSelectedCategory } = useApp();

  const today = new Date().toISOString().split('T')[0];
  const inboxCount = state.tasks.filter(t => t.status === 'pending' && !t.dueDate).length;
  const todayCount = state.tasks.filter(t => t.status === 'pending' && t.dueDate === today).length;
  const upcomingCount = state.tasks.filter(t => t.status === 'pending' && t.dueDate && t.dueDate > today).length;
  const allCount = state.tasks.filter(t => t.status === 'pending').length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inbox', label: 'Inbox', icon: Inbox, badge: inboxCount || undefined },
    { id: 'today', label: 'Today', icon: Sun, badge: todayCount || undefined },
    { id: 'upcoming', label: 'Upcoming', icon: Calendar, badge: upcomingCount || undefined },
    { id: 'all', label: 'All Tasks', icon: ListTodo, badge: allCount || undefined },
    { id: 'completed', label: 'Completed', icon: CheckSquare },
    { id: 'categories', label: 'Categories', icon: Tag },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const navigate = (page: Page, categoryId?: string) => {
    setCurrentPage(page);
    setSelectedCategory(categoryId || null);
    onClose();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-app">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
            <CheckSquare className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-app text-lg">Taskly</span>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg hover:bg-sidebar-hover text-secondary transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Add */}
      <div className="px-3 pt-4">
        <button
          onClick={() => { onAddTask(); onClose(); }}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white transition-colors font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          Add Task
          <span className="ml-auto text-xs opacity-70">⌘K</span>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="space-y-0.5">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                currentPage === item.id
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'
                  : 'text-secondary hover:bg-sidebar-hover hover:text-app'
              }`}
            >
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="ml-auto text-xs bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400 px-1.5 py-0.5 rounded-full font-semibold">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Categories */}
        {state.categories.length > 0 && (
          <div className="mt-6">
            <p className="px-3 text-xs font-semibold text-muted uppercase tracking-wider mb-2">
              Categories
            </p>
            <div className="space-y-0.5">
              {state.categories.map(cat => {
                const count = state.tasks.filter(t => t.category === cat.id && t.status === 'pending').length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => navigate('all', cat.id)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-secondary hover:bg-sidebar-hover hover:text-app transition-colors"
                  >
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                    <span>{cat.name}</span>
                    {count > 0 && (
                      <span className="ml-auto text-xs text-muted">{count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Streak */}
      {state.currentStreak > 0 && (
        <div className="px-4 py-4 border-t border-app">
          <div className="flex items-center gap-2 text-sm">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-secondary">{state.currentStreak} day streak</span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 h-screen border-r border-app bg-sidebar flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="lg:hidden fixed inset-0 bg-black/40 z-40"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="lg:hidden fixed left-0 top-0 h-full w-72 z-50 bg-sidebar border-r border-app"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
