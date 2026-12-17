import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { CheckCircle, Clock, AlertTriangle, TrendingUp, Flame, Plus } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { getGreeting, isTodayTask, isOverdue } from '../utils';
import { TaskItem } from '../components/tasks/TaskItem';
import type { Task } from '../types';
import { useEffect } from 'react';
import confetti from 'canvas-confetti';

interface DashboardProps {
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
}

export function Dashboard({ onAddTask, onEditTask }: DashboardProps) {
  const { state } = useApp();

  const todayTasks = state.tasks.filter(isTodayTask);
  const overdueTasks = state.tasks.filter(isOverdue);
  const pendingTasks = state.tasks.filter(t => t.status === 'pending');
  const completedTasks = state.tasks.filter(t => t.status === 'completed');
  const todayCompleted = todayTasks.filter(t => t.status === 'completed');
  const todayPending = todayTasks.filter(t => t.status === 'pending');
  const completionPct = todayTasks.length > 0
    ? Math.round((todayCompleted.length / todayTasks.length) * 100)
    : 0;

  useEffect(() => {
    if (todayTasks.length > 0 && todayPending.length === 0 && todayCompleted.length > 0) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
  }, [todayCompleted.length, todayTasks.length, todayPending.length]);

  const stats = [
    { label: 'Total', value: state.tasks.length, icon: TrendingUp, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
    { label: 'Completed', value: completedTasks.length, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Pending', value: pendingTasks.length, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    { label: 'Overdue', value: overdueTasks.length, icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
  ];

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Greeting */}
      <div>
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-app"
        >
          {getGreeting()} 👋
        </motion.h1>
        <p className="text-secondary mt-1">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-app border border-app rounded-2xl p-4"
          >
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-app">{stat.value}</p>
            <p className="text-sm text-secondary">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Daily Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-app border border-app rounded-2xl p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-app">Today's Progress</h2>
          <span className="text-2xl font-bold text-indigo-500">{completionPct}%</span>
        </div>
        <div className="w-full bg-tertiary rounded-full h-3 mb-3">
          <motion.div
            className="h-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
            initial={{ width: 0 }}
            animate={{ width: `${completionPct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
          />
        </div>
        <p className="text-sm text-secondary">
          {todayCompleted.length} of {todayTasks.length} tasks completed today
          {todayPending.length === 0 && todayTasks.length > 0 && (
            <span className="text-emerald-500 font-medium ml-2">🎉 All done!</span>
          )}
        </p>

        {state.currentStreak > 0 && (
          <div className="flex items-center gap-2 mt-4 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
            <Flame className="w-5 h-5 text-orange-500" />
            <div>
              <p className="text-sm font-medium text-app">{state.currentStreak} day streak! 🔥</p>
              <p className="text-xs text-secondary">Longest: {state.longestStreak} days</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Today's Tasks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-app">Today's Tasks</h2>
          <button
            onClick={onAddTask}
            className="flex items-center gap-1.5 text-sm text-indigo-500 hover:text-indigo-600 font-medium"
          >
            <Plus className="w-4 h-4" /> Add task
          </button>
        </div>
        {todayTasks.length === 0 ? (
          <div className="text-center py-10 bg-secondary rounded-2xl border border-app">
            <p className="text-secondary text-sm">No tasks scheduled for today.</p>
            <button
              onClick={onAddTask}
              className="mt-3 text-sm text-indigo-500 hover:text-indigo-600 font-medium"
            >
              Add a task →
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {todayTasks.map(task => (
              <TaskItem key={task.id} task={task} onEdit={onEditTask} />
            ))}
          </div>
        )}
      </div>

      {/* Overdue */}
      {overdueTasks.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-red-500 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" /> Overdue ({overdueTasks.length})
          </h2>
          <div className="space-y-2">
            {overdueTasks.map(task => (
              <TaskItem key={task.id} task={task} onEdit={onEditTask} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
