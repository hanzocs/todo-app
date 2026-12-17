import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../store/AppContext';

export function usePomodoro() {
  const { state } = useApp();
  const { pomodoroFocusDuration, pomodoroShortBreak, pomodoroLongBreak } = state.settings;

  const [mode, setMode] = useState<'focus' | 'short' | 'long'>('focus');
  const [timeLeft, setTimeLeft] = useState(pomodoroFocusDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const getDuration = useCallback((m: 'focus' | 'short' | 'long') => {
    if (m === 'focus') return pomodoroFocusDuration * 60;
    if (m === 'short') return pomodoroShortBreak * 60;
    return pomodoroLongBreak * 60;
  }, [pomodoroFocusDuration, pomodoroShortBreak, pomodoroLongBreak]);

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setIsRunning(false);
          if (mode === 'focus') {
            setSessionsCompleted(s => s + 1);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current!);
  }, [isRunning, mode]);

  const start = () => setIsRunning(true);
  const pause = () => setIsRunning(false);
  const reset = () => {
    setIsRunning(false);
    setTimeLeft(getDuration(mode));
  };
  const switchMode = (m: 'focus' | 'short' | 'long') => {
    setIsRunning(false);
    setMode(m);
    setTimeLeft(getDuration(m));
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const total = getDuration(mode);
  const progress = ((total - timeLeft) / total) * 100;

  return { mode, timeLeft, minutes, seconds, isRunning, sessionsCompleted, progress, start, pause, reset, switchMode };
}
