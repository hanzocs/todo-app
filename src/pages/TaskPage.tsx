import { useMemo } from 'react';
import type { Task } from '../types';
import { useApp } from '../store/AppContext';
import { TaskList } from '../components/tasks/TaskList';
import { isTodayTask, isUpcomingTask } from '../utils';
import { CalendarView } from '../components/productivity/CalendarView';
import { WeeklyChart } from '../components/productivity/WeeklyChart';
import { PomodoroTimer } from '../components/productivity/PomodoroTimer';
import { Flame } from 'lucide-react';
import { format } from 'date-fns';

interface TaskPageProps {
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
}

export function InboxPage({ onAddTask, onEditTask }: TaskPageProps) {
  const { state } = useApp();
  const tasks = useMemo(() =>
    state.tasks.filter(t => !t.dueDate),
    [state.tasks]
  );
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-app">Inbox</h1>
        <p className="text-secondary mt-1">Tasks without a due date</p>
      </div>
      <TaskList tasks={tasks} onEdit={onEditTask} onAdd={onAddTask}
        emptyTitle="Inbox is empty" emptyDescription="Tasks without a due date appear here." />
    </div>
  );
}

export function TodayPage({ onAddTask, onEditTask }: TaskPageProps) {
  const { state } = useApp();
  const tasks = useMemo(() =>
    state.tasks.filter(isTodayTask),
    [state.tasks]
  );
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pct = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-app">Today</h1>
          <p className="text-secondary mt-1">{format(new Date(), 'EEEE, MMMM d')}</p>
        </div>
        {tasks.length > 0 && (
          <div className="text-right">
            <p className="text-2xl font-bold text-indigo-500">{pct}%</p>
            <p className="text-xs text-secondary">{completed}/{tasks.length} done</p>
          </div>
        )}
      </div>
      {tasks.length > 0 && (
        <div className="w-full bg-tertiary rounded-full h-2">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
      <TaskList tasks={tasks} onEdit={onEditTask} onAdd={onAddTask}
        emptyTitle="Nothing for today" emptyDescription="Add tasks with today's date to see them here." />
    </div>
  );
}

export function UpcomingPage({ onAddTask, onEditTask }: TaskPageProps) {
  const { state } = useApp();
  const tasks = useMemo(() =>
    state.tasks.filter(t => t.status === 'pending' && isUpcomingTask(t)),
    [state.tasks]
  );
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-app">Upcoming</h1>
        <p className="text-secondary mt-1">Tasks due in the future</p>
      </div>
      <TaskList tasks={tasks} onEdit={onEditTask} onAdd={onAddTask}
        emptyTitle="Nothing upcoming" emptyDescription="Tasks with future due dates appear here." />
    </div>
  );
}

export function AllTasksPage({ onAddTask, onEditTask }: TaskPageProps) {
  const { state, selectedCategory } = useApp();
  const tasks = useMemo(() =>
    selectedCategory
      ? state.tasks.filter(t => t.category === selectedCategory)
      : state.tasks,
    [state.tasks, selectedCategory]
  );
  const catName = selectedCategory
    ? state.categories.find(c => c.id === selectedCategory)?.name
    : null;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-app">
          {catName ? catName : 'All Tasks'}
        </h1>
        <p className="text-secondary mt-1">{tasks.length} tasks total</p>
      </div>
      <TaskList tasks={tasks} onEdit={onEditTask} onAdd={onAddTask} />
    </div>
  );
}

export function CompletedPage({ onEditTask }: { onEditTask: (task: Task) => void }) {
  const { state } = useApp();
  const tasks = useMemo(() =>
    state.tasks.filter(t => t.status === 'completed'),
    [state.tasks]
  );
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-app">Completed</h1>
        <p className="text-secondary mt-1">{tasks.length} tasks completed</p>
      </div>
      <TaskList tasks={tasks} onEdit={onEditTask} showFilters={false}
        emptyTitle="No completed tasks" emptyDescription="Complete tasks to see them here." />
    </div>
  );
}

export function ProductivityPage(_props: TaskPageProps) {
  const { state } = useApp();

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-app">Productivity</h1>
        <p className="text-secondary mt-1">Track your focus and progress</p>
      </div>

      {/* Streak cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-app border border-app rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
            <Flame className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-app">{state.currentStreak}</p>
            <p className="text-sm text-secondary">Current streak</p>
          </div>
        </div>
        <div className="bg-app border border-app rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
            <Flame className="w-6 h-6 text-purple-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-app">{state.longestStreak}</p>
            <p className="text-sm text-secondary">Longest streak</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PomodoroTimer />
        <WeeklyChart />
      </div>

      <CalendarView />
    </div>
  );
}
