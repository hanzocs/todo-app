import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, Plus } from 'lucide-react';
import type { Task } from '../../types';
import { useApp } from '../../store/AppContext';
import { sortTasks, filterTasks } from '../../utils';
import { TaskItem } from './TaskItem';
import { EmptyState } from '../common/EmptyState';
import { ListTodo } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onAdd?: () => void;
  showFilters?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function TaskList({ tasks, onEdit, onAdd, showFilters = true, emptyTitle, emptyDescription }: TaskListProps) {
  const { state } = useApp();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'priority' | 'created' | 'title'>('created');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const filtered = useMemo(() => {
    const f = filterTasks(tasks, {
      search,
      priority: filterPriority,
      category: filterCategory,
      status: filterStatus,
    });
    return sortTasks(f, sortBy);
  }, [tasks, search, sortBy, filterPriority, filterCategory, filterStatus]);

  if (tasks.length === 0 && !showFilters) {
    return (
      <EmptyState
        icon={ListTodo}
        title={emptyTitle || 'No tasks'}
        description={emptyDescription || 'Create a new task to get started.'}
        action={onAdd && (
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4" /> New task
          </button>
        )}
      />
    );
  }

  return (
    <div className="space-y-4">
      {showFilters && (
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-secondary border border-app rounded-xl text-app placeholder:text-muted focus:border-indigo-500 transition-colors"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as typeof sortBy)}
              className="text-sm bg-secondary border border-app rounded-xl px-3 py-2.5 text-secondary focus:border-indigo-500 transition-colors"
            >
              <option value="created">Date created</option>
              <option value="date">Due date</option>
              <option value="priority">Priority</option>
              <option value="title">Title</option>
            </select>
            <button
              onClick={() => setShowFilterPanel(f => !f)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-sm border rounded-xl transition-colors ${
                showFilterPanel || filterPriority !== 'all' || filterCategory !== 'all' || filterStatus !== 'all'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-900/30 dark:border-indigo-700 dark:text-indigo-400'
                  : 'bg-secondary border-app text-secondary hover:text-app'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filter
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showFilterPanel && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-3 p-4 bg-secondary rounded-xl border border-app">
              <div>
                <label className="text-xs text-muted block mb-1">Priority</label>
                <select
                  value={filterPriority}
                  onChange={e => setFilterPriority(e.target.value)}
                  className="text-sm bg-app border border-app rounded-lg px-2 py-1 text-app focus:border-indigo-500"
                >
                  <option value="all">All</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Category</label>
                <select
                  value={filterCategory}
                  onChange={e => setFilterCategory(e.target.value)}
                  className="text-sm bg-app border border-app rounded-lg px-2 py-1 text-app focus:border-indigo-500"
                >
                  <option value="all">All</option>
                  {state.categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Status</label>
                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="text-sm bg-app border border-app rounded-lg px-2 py-1 text-app focus:border-indigo-500"
                >
                  <option value="all">All</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <button
                onClick={() => { setFilterPriority('all'); setFilterCategory('all'); setFilterStatus('all'); }}
                className="self-end text-xs text-secondary hover:text-app transition-colors"
              >
                Reset filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title={search ? 'No results found' : (emptyTitle || 'No tasks')}
          description={search ? `No tasks match "${search}"` : (emptyDescription || 'Create a new task to get started.')}
          action={!search && onAdd && (
            <button
              onClick={onAdd}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" /> New task
            </button>
          )}
        />
      ) : (
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {filtered.map(task => (
              <TaskItem key={task.id} task={task} onEdit={onEdit} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
