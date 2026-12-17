import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Flag, ChevronDown, Pencil, Trash2 } from 'lucide-react';
import type { Task } from '../../types';
import { useApp } from '../../store/AppContext';
import { formatDate, isOverdue } from '../../utils';
import { PriorityBadge, CategoryBadge } from '../common/Badge';

interface TaskItemProps {
  task: Task;
  onEdit: (task: Task) => void;
}

export function TaskItem({ task, onEdit }: TaskItemProps) {
  const { state, toggleTask, deleteTask, updateTask } = useApp();
  const [expanded, setExpanded] = useState(false);

  const category = state.categories.find(c => c.id === task.category);
  const overdue = isOverdue(task);
  const subtasksDone = task.subtasks.filter(s => s.completed).length;
  const hasSubtasks = task.subtasks.length > 0;

  const toggleSubtask = (subtaskId: string) => {
    const updated = {
      ...task,
      subtasks: task.subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s),
    };
    updateTask(updated);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
      className={`group relative bg-app border rounded-xl transition-all hover:shadow-md ${
        task.status === 'completed'
          ? 'border-app opacity-60'
          : overdue
          ? 'border-red-200 dark:border-red-800/50'
          : 'border-app hover:border-indigo-200 dark:hover:border-indigo-700/50'
      }`}
    >
      <div className="flex items-start gap-3 px-4 py-3">
        {/* Checkbox */}
        <button
          onClick={() => toggleTask(task.id)}
          className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
            task.status === 'completed'
              ? 'bg-indigo-500 border-indigo-500'
              : 'border-gray-300 dark:border-gray-600 hover:border-indigo-500'
          }`}
        >
          {task.status === 'completed' && (
            <motion.svg
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-3 h-3 text-white"
              viewBox="0 0 12 12"
              fill="none"
            >
              <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </motion.svg>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2">
            <span className={`text-sm font-medium leading-tight ${
              task.status === 'completed' ? 'line-through text-muted' : 'text-app'
            }`}>
              {task.title}
            </span>
            {task.priority === 'high' && task.status !== 'completed' && (
              <Flag className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />
            )}
          </div>

          {task.description && (
            <p className="text-xs text-secondary mt-0.5 line-clamp-1">{task.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            {task.dueDate && (
              <span className={`flex items-center gap-1 text-xs font-medium ${
                overdue ? 'text-red-500' : 'text-secondary'
              }`}>
                <Calendar className="w-3 h-3" />
                {formatDate(task.dueDate)}
              </span>
            )}
            {category && <CategoryBadge name={category.name} color={category.color} />}
            <PriorityBadge priority={task.priority} />
            {task.tags.map(tag => (
              <span key={tag} className="text-xs text-muted">#{tag}</span>
            ))}
            {hasSubtasks && (
              <span className="text-xs text-secondary">
                {subtasksDone}/{task.subtasks.length} subtasks
              </span>
            )}
          </div>

          {/* Subtask progress bar */}
          {hasSubtasks && (
            <div className="mt-2 w-full bg-tertiary rounded-full h-1">
              <motion.div
                className="h-1 rounded-full bg-indigo-500"
                initial={{ width: 0 }}
                animate={{ width: `${(subtasksDone / task.subtasks.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {hasSubtasks && (
            <button
              onClick={() => setExpanded(e => !e)}
              className="p-1.5 rounded-lg hover:bg-secondary text-secondary hover:text-app transition-colors"
            >
              <motion.div animate={{ rotate: expanded ? 180 : 0 }}>
                <ChevronDown className="w-4 h-4" />
              </motion.div>
            </button>
          )}
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg hover:bg-secondary text-secondary hover:text-app transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => deleteTask(task.id)}
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-secondary hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Subtasks expanded */}
      <AnimatePresence>
        {expanded && hasSubtasks && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 pl-12 space-y-1.5">
              {task.subtasks.map(st => (
                <div key={st.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={st.completed}
                    onChange={() => toggleSubtask(st.id)}
                    className="w-3.5 h-3.5 rounded accent-indigo-500"
                  />
                  <span className={`text-xs ${st.completed ? 'line-through text-muted' : 'text-secondary'}`}>
                    {st.title}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
