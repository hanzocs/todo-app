import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu } from 'lucide-react';
import { AppProvider, useApp } from './store/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { TaskModal } from './components/modals/TaskModal';
import { ToastContainer } from './components/common/Toast';
import { Dashboard } from './pages/Dashboard';
import { Settings } from './pages/Settings';
import { Categories } from './pages/Categories';
import {
  InboxPage, TodayPage, UpcomingPage, AllTasksPage, CompletedPage
} from './pages/TaskPage';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';
import type { Task } from './types';

function AppInner() {
  useTheme();
  const { currentPage, loading, apiAvailable } = useApp();
  const { toasts, addToast, removeToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultDate, setDefaultDate] = useState<string | undefined>();

  const openAddTask = useCallback((date?: string) => {
    setEditingTask(null);
    setDefaultDate(date);
    setTaskModalOpen(true);
  }, []);

  const openEditTask = useCallback((task: Task) => {
    setEditingTask(task);
    setDefaultDate(undefined);
    setTaskModalOpen(true);
  }, []);

  const closeTaskModal = useCallback(() => {
    setTaskModalOpen(false);
    setEditingTask(null);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        openAddTask();
      }
      if (e.key === 'Escape') {
        setTaskModalOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [openAddTask]);

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard onAddTask={() => openAddTask()} onEditTask={openEditTask} />;
      case 'inbox': return <InboxPage onAddTask={() => openAddTask()} onEditTask={openEditTask} />;
      case 'today': return <TodayPage onAddTask={() => openAddTask(new Date().toISOString().split('T')[0])} onEditTask={openEditTask} />;
      case 'upcoming': return <UpcomingPage onAddTask={() => openAddTask()} onEditTask={openEditTask} />;
      case 'all': return <AllTasksPage onAddTask={() => openAddTask()} onEditTask={openEditTask} />;
      case 'completed': return <CompletedPage onEditTask={openEditTask} />;
      case 'categories': return <Categories />;
      case 'settings': return <Settings onToast={addToast} />;
      default: return <Dashboard onAddTask={() => openAddTask()} onEditTask={openEditTask} />;
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-app">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-secondary text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-app">
      {!apiAvailable && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-white text-xs text-center py-1 px-3">
          ⚠️ Backend ulanmagan — offline rejimda ishlayapti (localStorage)
        </div>
      )}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onAddTask={() => openAddTask()}
      />

      {/* Main content */}
      <main className={`flex-1 flex flex-col min-w-0 h-screen overflow-y-auto ${!apiAvailable ? 'pt-6' : ''}`}>
        {/* Mobile header */}
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-app bg-app sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-secondary text-secondary hover:text-app transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-app">Taskly</span>
        </div>

        <div className="flex-1 px-6 py-8 max-w-5xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <TaskModal
        isOpen={taskModalOpen}
        onClose={closeTaskModal}
        task={editingTask}
        defaultDate={defaultDate}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
