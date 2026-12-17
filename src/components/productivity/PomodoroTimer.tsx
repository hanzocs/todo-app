import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Coffee, Zap } from 'lucide-react';
import { usePomodoro } from '../../hooks/usePomodoro';

export function PomodoroTimer() {
  const { mode, minutes, seconds, isRunning, sessionsCompleted, progress, start, pause, reset, switchMode } = usePomodoro();

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const modeColors = {
    focus: '#6366f1',
    short: '#10b981',
    long: '#3b82f6',
  };

  const modeLabels = {
    focus: 'Focus',
    short: 'Short Break',
    long: 'Long Break',
  };

  const color = modeColors[mode];

  return (
    <div className="bg-app border border-app rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-app">Pomodoro Timer</h2>
        <div className="flex items-center gap-1 text-sm text-secondary">
          <Zap className="w-4 h-4" />
          {sessionsCompleted} sessions
        </div>
      </div>

      {/* Mode selector */}
      <div className="flex gap-2 mb-6">
        {(['focus', 'short', 'long'] as const).map(m => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              mode === m
                ? 'text-white'
                : 'bg-secondary text-secondary hover:text-app'
            }`}
            style={mode === m ? { backgroundColor: color } : {}}
          >
            {modeLabels[m]}
          </button>
        ))}
      </div>

      {/* Timer circle */}
      <div className="flex flex-col items-center">
        <div className="relative w-48 h-48 mb-6">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
            <circle
              cx="80" cy="80" r={radius}
              fill="none"
              stroke="var(--color-bg-tertiary)"
              strokeWidth="8"
            />
            <motion.circle
              cx="80" cy="80" r={radius}
              fill="none"
              stroke={color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transition={{ duration: 0.5 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold text-app font-mono">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-xs text-secondary mt-1">{modeLabels[mode]}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={reset}
            className="p-3 rounded-full bg-secondary hover:bg-tertiary text-secondary hover:text-app transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            onClick={isRunning ? pause : start}
            className="p-4 rounded-full text-white transition-transform hover:scale-105 active:scale-95"
            style={{ backgroundColor: color }}
          >
            {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
          </button>
          <button
            onClick={() => switchMode(mode === 'focus' ? 'short' : 'focus')}
            className="p-3 rounded-full bg-secondary hover:bg-tertiary text-secondary hover:text-app transition-colors"
          >
            <Coffee className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Session dots */}
      <div className="flex justify-center gap-1.5 mt-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: i < (sessionsCompleted % 4) ? color : 'var(--color-bg-tertiary)' }}
          />
        ))}
      </div>
      <p className="text-center text-xs text-muted mt-2">
        {4 - (sessionsCompleted % 4)} sessions until long break
      </p>
    </div>
  );
}
