import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { format, isToday, parseISO } from 'date-fns';
import { useApp } from '../../store/AppContext';
import { getDaysInMonth } from '../../utils';

interface CalendarViewProps {
  onDateClick?: (date: string) => void;
}

export function CalendarView({ onDateClick }: CalendarViewProps) {
  const { state } = useApp();
  const [current, setCurrent] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const year = current.getFullYear();
  const month = current.getMonth();
  const days = getDaysInMonth(year, month);

  const firstDow = days[0].getDay();
  const offset = state.settings.firstDayOfWeek === 1 ? (firstDow === 0 ? 6 : firstDow - 1) : firstDow;

  const weekDays = state.settings.firstDayOfWeek === 1
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const tasksOnDate = (dateStr: string) =>
    state.tasks.filter(t => t.dueDate === dateStr);

  const handleDateClick = (date: Date) => {
    const str = date.toISOString().split('T')[0];
    setSelectedDate(str === selectedDate ? null : str);
    onDateClick?.(str);
  };

  const selectedTasks = selectedDate ? tasksOnDate(selectedDate) : [];

  return (
    <div className="bg-app border border-app rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-app">Calendar</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrent(new Date(year, month - 1, 1))}
            className="p-1.5 rounded-lg hover:bg-secondary text-secondary hover:text-app transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-app min-w-32 text-center">
            {format(current, 'MMMM yyyy')}
          </span>
          <button
            onClick={() => setCurrent(new Date(year, month + 1, 1))}
            className="p-1.5 rounded-lg hover:bg-secondary text-secondary hover:text-app transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-2">
        {weekDays.map(d => (
          <div key={d} className="text-center text-xs font-semibold text-muted py-1">{d}</div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: offset }).map((_, i) => <div key={`e-${i}`} />)}
        {days.map(day => {
          const dateStr = day.toISOString().split('T')[0];
          const dayTasks = tasksOnDate(dateStr);
          const hasCompleted = dayTasks.some(t => t.status === 'completed');
          const hasPending = dayTasks.some(t => t.status === 'pending');
          const isSelected = selectedDate === dateStr;
          const today = isToday(day);

          return (
            <button
              key={dateStr}
              onClick={() => handleDateClick(day)}
              className={`relative aspect-square flex flex-col items-center justify-center rounded-lg text-sm transition-colors ${
                isSelected
                  ? 'bg-indigo-500 text-white'
                  : today
                  ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 font-semibold'
                  : 'hover:bg-secondary text-app'
              }`}
            >
              <span className="text-xs font-medium">{day.getDate()}</span>
              {dayTasks.length > 0 && (
                <div className="flex gap-0.5 mt-0.5">
                  {hasPending && <div className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-400'}`} />}
                  {hasCompleted && <div className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white/70' : 'bg-emerald-400'}`} />}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected date tasks */}
      {selectedDate && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 pt-4 border-t border-app"
        >
          <h3 className="text-sm font-semibold text-app mb-3">
            {format(parseISO(selectedDate), 'MMMM d, yyyy')}
          </h3>
          {selectedTasks.length === 0 ? (
            <p className="text-sm text-secondary">No tasks for this day</p>
          ) : (
            <div className="space-y-2">
              {selectedTasks.map(task => (
                <div key={task.id} className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    task.status === 'completed' ? 'bg-emerald-400' : 'bg-indigo-400'
                  }`} />
                  <span className={`text-sm ${task.status === 'completed' ? 'line-through text-muted' : 'text-app'}`}>
                    {task.title}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
