import { useState } from 'react';
import { Moon, Sun, Monitor, Trash2, AlertCircle } from 'lucide-react';
import { useApp } from '../store/AppContext';
import type { Theme } from '../types';

interface SettingsProps {
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export function Settings({ onToast }: SettingsProps) {
  const { state, updateSettings, clearData } = useApp();
  const { settings } = state;
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleClear = () => {
    clearData();
    setShowClearConfirm(false);
    onToast('All data cleared', 'success');
  };

  const themes: { value: Theme; label: string; icon: React.ElementType }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-app">Settings</h1>
        <p className="text-secondary mt-1">Customize your experience</p>
      </div>

      {/* Appearance */}
      <section className="bg-app border border-app rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-app mb-4">Appearance</h2>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-app mb-3">Theme</label>
            <div className="flex gap-3">
              {themes.map(t => (
                <button
                  key={t.value}
                  onClick={() => updateSettings({ theme: t.value })}
                  className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    settings.theme === t.value
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                      : 'border-app hover:border-indigo-300 dark:hover:border-indigo-700'
                  }`}
                >
                  <t.icon className={`w-5 h-5 ${settings.theme === t.value ? 'text-indigo-500' : 'text-secondary'}`} />
                  <span className={`text-sm font-medium ${settings.theme === t.value ? 'text-indigo-600 dark:text-indigo-400' : 'text-secondary'}`}>
                    {t.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* General */}
      <section className="bg-app border border-app rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-app mb-4">General</h2>
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-app">First day of week</p>
              <p className="text-xs text-secondary mt-0.5">Choose when your week starts</p>
            </div>
            <select
              value={settings.firstDayOfWeek}
              onChange={e => updateSettings({ firstDayOfWeek: Number(e.target.value) as 0 | 1 })}
              className="text-sm bg-secondary border border-app rounded-lg px-3 py-2 text-app focus:border-indigo-500"
            >
              <option value={1}>Monday</option>
              <option value={0}>Sunday</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-app">Time format</p>
              <p className="text-xs text-secondary mt-0.5">12-hour or 24-hour clock</p>
            </div>
            <div className="flex gap-2">
              {(['12h', '24h'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => updateSettings({ timeFormat: f })}
                  className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-all ${
                    settings.timeFormat === f
                      ? 'bg-indigo-500 border-indigo-500 text-white'
                      : 'border-app text-secondary hover:border-indigo-300'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-app">Notifications</p>
              <p className="text-xs text-secondary mt-0.5">Enable browser notifications</p>
            </div>
            <button
              onClick={() => updateSettings({ notifications: !settings.notifications })}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                settings.notifications ? 'bg-indigo-500' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                settings.notifications ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>
      </section>

      {/* Pomodoro */}
      <section className="bg-app border border-app rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-app mb-4">Pomodoro Timer</h2>
        <div className="space-y-5">
          {[
            { key: 'pomodoroFocusDuration' as const, label: 'Focus duration', min: 5, max: 60 },
            { key: 'pomodoroShortBreak' as const, label: 'Short break', min: 1, max: 15 },
            { key: 'pomodoroLongBreak' as const, label: 'Long break', min: 5, max: 30 },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between">
              <p className="text-sm font-medium text-app">{item.label}</p>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={item.min}
                  max={item.max}
                  value={settings[item.key]}
                  onChange={e => updateSettings({ [item.key]: Number(e.target.value) })}
                  className="w-24 accent-indigo-500"
                />
                <span className="text-sm font-medium text-app w-12 text-right">
                  {settings[item.key]} min
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Data */}
      <section className="bg-app border border-app rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-app mb-4">Data</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-app">Clear all data</p>
            <p className="text-xs text-secondary mt-0.5">Permanently delete all tasks and settings</p>
          </div>
          {!showClearConfirm ? (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-500 border border-red-200 dark:border-red-800 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-red-500">
                <AlertCircle className="w-4 h-4" />
                Are you sure?
              </div>
              <button
                onClick={handleClear}
                className="px-3 py-1.5 text-xs font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Yes, clear
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-3 py-1.5 text-xs font-medium border border-app text-secondary rounded-lg hover:text-app transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
