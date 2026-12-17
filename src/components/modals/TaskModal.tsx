import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Trash2, Calendar, Clock, Flag, Tag, AlignLeft, CheckSquare, StickyNote } from 'lucide-react';
import type { Task, Priority, Subtask } from '../../types';
import { useApp } from '../../store/AppContext';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task | null;
  defaultDate?: string;
}

type FormData = {
  title: string;
  description: string;
  dueDate: string | null;
  dueTime: string | null;
  priority: Priority;
  category: string;
  tags: string[];
  status: 'pending' | 'completed';
  subtasks: Subtask[];
  notes: string;
  completedAt: string | null;
};

const emptyTask: FormData = {
  title: '',
  description: '',
  dueDate: null,
  dueTime: null,
  priority: 'medium',
  category: '',
  tags: [],
  status: 'pending',
  subtasks: [],
  notes: '',
  completedAt: null,
};

export function TaskModal({ isOpen, onClose, task, defaultDate }: TaskModalProps) {
  const { state, addTask, updateTask, generateId } = useApp();
  const [form, setForm] = useState<FormData>({ ...emptyTask });
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'details' | 'subtasks' | 'notes'>('details');

  useEffect(() => {
    if (isOpen) {
      if (task) {
        setForm({ ...task });
      } else {
        setForm({ ...emptyTask, dueDate: defaultDate || null });
      }
      setErrors({});
      setActiveTab('details');
      setTagInput('');
    }
  }, [isOpen, task, defaultDate]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Title is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (task) {
      updateTask({ ...task, ...form });
    } else {
      addTask(form);
    }
    onClose();
  };

  const addSubtask = () => {
    const st: Subtask = { id: generateId(), title: '', completed: false };
    setForm(f => ({ ...f, subtasks: [...f.subtasks, st] }));
  };

  const updateSubtask = (id: string, title: string) => {
    setForm(f => ({ ...f, subtasks: f.subtasks.map(s => s.id === id ? { ...s, title } : s) }));
  };

  const removeSubtask = (id: string) => {
    setForm(f => ({ ...f, subtasks: f.subtasks.filter(s => s.id !== id) }));
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !form.tags.includes(t)) {
      setForm(f => ({ ...f, tags: [...f.tags, t] }));
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }));
  };

  const priorities: { value: Priority; label: string; color: string }[] = [
    { value: 'low', label: 'Low', color: '#10b981' },
    { value: 'medium', label: 'Medium', color: '#f59e0b' },
    { value: 'high', label: 'High', color: '#ef4444' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative bg-app border border-app rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-app">
              <h2 className="text-lg font-semibold text-app">{task ? 'Edit Task' : 'New Task'}</h2>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-secondary hover:text-app transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-app">
              {(['details', 'subtasks', 'notes'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 ${
                    activeTab === tab
                      ? 'text-indigo-600 border-indigo-500 dark:text-indigo-400'
                      : 'text-secondary border-transparent hover:text-app'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {activeTab === 'details' && (
                <>
                  {/* Title */}
                  <div>
                    <input
                      type="text"
                      placeholder="Task title *"
                      value={form.title}
                      onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                      onKeyDown={e => e.key === 'Enter' && handleSave()}
                      className={`w-full text-lg font-medium bg-transparent border-b pb-2 focus:border-indigo-500 transition-colors placeholder:text-muted text-app ${
                        errors.title ? 'border-red-500' : 'border-app'
                      }`}
                      autoFocus
                    />
                    {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
                  </div>

                  {/* Description */}
                  <div className="flex gap-3">
                    <AlignLeft className="w-4 h-4 text-muted mt-1 flex-shrink-0" />
                    <textarea
                      placeholder="Add description..."
                      value={form.description}
                      onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                      rows={2}
                      className="flex-1 bg-transparent text-sm text-app placeholder:text-muted resize-none focus:outline-none"
                    />
                  </div>

                  {/* Date & Time */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted" />
                      <input
                        type="date"
                        value={form.dueDate || ''}
                        onChange={e => setForm(f => ({ ...f, dueDate: e.target.value || null }))}
                        className="flex-1 text-sm bg-secondary border border-app rounded-lg px-3 py-2 text-app focus:border-indigo-500 transition-colors"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted" />
                      <input
                        type="time"
                        value={form.dueTime || ''}
                        onChange={e => setForm(f => ({ ...f, dueTime: e.target.value || null }))}
                        className="flex-1 text-sm bg-secondary border border-app rounded-lg px-3 py-2 text-app focus:border-indigo-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="flex items-center gap-2 text-sm text-secondary mb-2">
                      <Flag className="w-4 h-4" /> Priority
                    </label>
                    <div className="flex gap-2">
                      {priorities.map(p => (
                        <button
                          key={p.value}
                          onClick={() => setForm(f => ({ ...f, priority: p.value }))}
                          className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                            form.priority === p.value
                              ? 'border-transparent text-white'
                              : 'border-app bg-secondary text-secondary hover:text-app'
                          }`}
                          style={form.priority === p.value ? { backgroundColor: p.color } : {}}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="flex items-center gap-2 text-sm text-secondary mb-2">
                      <Tag className="w-4 h-4" /> Category
                    </label>
                    <select
                      value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                      className="w-full text-sm bg-secondary border border-app rounded-lg px-3 py-2 text-app focus:border-indigo-500 transition-colors"
                    >
                      <option value="">No category</option>
                      {state.categories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="text-sm text-secondary mb-2 block">Tags</label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {form.tags.map(tag => (
                        <span key={tag} className="flex items-center gap-1 text-xs bg-secondary text-secondary px-2 py-1 rounded-full">
                          #{tag}
                          <button onClick={() => removeTag(tag)} className="text-muted hover:text-app">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add tag..."
                        value={tagInput}
                        onChange={e => setTagInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                        className="flex-1 text-sm bg-secondary border border-app rounded-lg px-3 py-2 text-app placeholder:text-muted focus:border-indigo-500 transition-colors"
                      />
                      <button
                        onClick={addTag}
                        className="px-3 py-2 bg-secondary border border-app rounded-lg text-sm text-secondary hover:text-app hover:border-indigo-500 transition-colors"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'subtasks' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-app">Subtasks ({form.subtasks.filter(s => s.completed).length}/{form.subtasks.length})</h3>
                    <button
                      onClick={addSubtask}
                      className="flex items-center gap-1.5 text-sm text-indigo-500 hover:text-indigo-600 font-medium"
                    >
                      <Plus className="w-4 h-4" /> Add subtask
                    </button>
                  </div>
                  {form.subtasks.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckSquare className="w-10 h-10 text-muted mx-auto mb-2" />
                      <p className="text-sm text-secondary">No subtasks yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {form.subtasks.map(st => (
                        <div key={st.id} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={st.completed}
                            onChange={e => setForm(f => ({
                              ...f,
                              subtasks: f.subtasks.map(s => s.id === st.id ? { ...s, completed: e.target.checked } : s)
                            }))}
                            className="w-4 h-4 rounded accent-indigo-500"
                          />
                          <input
                            type="text"
                            value={st.title}
                            onChange={e => updateSubtask(st.id, e.target.value)}
                            placeholder="Subtask title..."
                            className={`flex-1 text-sm bg-transparent border-b border-app focus:border-indigo-500 pb-1 text-app placeholder:text-muted transition-colors ${
                              st.completed ? 'line-through text-muted' : ''
                            }`}
                          />
                          <button onClick={() => removeSubtask(st.id)} className="text-muted hover:text-red-500 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'notes' && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <StickyNote className="w-4 h-4 text-muted" />
                    <span className="text-sm font-medium text-app">Notes</span>
                  </div>
                  <textarea
                    value={form.notes}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="Add notes, links, or any additional details..."
                    rows={8}
                    className="w-full text-sm bg-secondary border border-app rounded-xl p-4 text-app placeholder:text-muted resize-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-app">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-secondary hover:text-app transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium rounded-xl transition-colors"
              >
                {task ? 'Save changes' : 'Add task'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
