import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Tag, Check } from 'lucide-react';
import { useApp } from '../store/AppContext';
import type { Category } from '../types';

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b',
  '#10b981', '#06b6d4', '#3b82f6', '#84cc16', '#f97316',
];

interface CategoryFormProps {
  initial?: Partial<Category>;
  onSave: (data: Omit<Category, 'id'>) => void;
  onCancel: () => void;
}

function CategoryForm({ initial, onSave, onCancel }: CategoryFormProps) {
  const [name, setName] = useState(initial?.name || '');
  const [color, setColor] = useState(initial?.color || COLORS[0]);

  return (
    <div className="p-4 bg-secondary rounded-xl border border-app space-y-4">
      <input
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Category name..."
        autoFocus
        className="w-full text-sm bg-app border border-app rounded-lg px-3 py-2 text-app placeholder:text-muted focus:border-indigo-500 transition-colors"
      />
      <div>
        <p className="text-xs text-muted mb-2">Color</p>
        <div className="flex flex-wrap gap-2">
          {COLORS.map(c => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className="w-6 h-6 rounded-full transition-transform hover:scale-110 relative"
              style={{ backgroundColor: c }}
            >
              {color === c && (
                <Check className="w-3 h-3 text-white absolute inset-0 m-auto" />
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => { if (name.trim()) onSave({ name: name.trim(), color, icon: 'tag' }); }}
          disabled={!name.trim()}
          className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
        >
          Save
        </button>
        <button onClick={onCancel} className="px-4 py-2 text-sm text-secondary hover:text-app transition-colors">
          Cancel
        </button>
      </div>
    </div>
  );
}

export function Categories() {
  const { state, addCategory, updateCategory, deleteCategory } = useApp();
  const [showNew, setShowNew] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-app">Categories</h1>
          <p className="text-secondary mt-1">Organize your tasks by category</p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium rounded-xl transition-colors"
        >
          <Plus className="w-4 h-4" /> New category
        </button>
      </div>

      <AnimatePresence>
        {showNew && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <CategoryForm
              onSave={data => { addCategory(data); setShowNew(false); }}
              onCancel={() => setShowNew(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2">
        {state.categories.map(cat => {
          const taskCount = state.tasks.filter(t => t.category === cat.id).length;
          const pendingCount = state.tasks.filter(t => t.category === cat.id && t.status === 'pending').length;

          if (editing === cat.id) {
            return (
              <motion.div key={cat.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <CategoryForm
                  initial={cat}
                  onSave={data => { updateCategory({ ...cat, ...data }); setEditing(null); }}
                  onCancel={() => setEditing(null)}
                />
              </motion.div>
            );
          }

          return (
            <motion.div
              key={cat.id}
              layout
              className="group flex items-center gap-4 p-4 bg-app border border-app rounded-xl hover:border-indigo-200 dark:hover:border-indigo-700/50 transition-colors"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${cat.color}20` }}
              >
                <Tag className="w-5 h-5" style={{ color: cat.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-app">{cat.name}</p>
                <p className="text-xs text-secondary mt-0.5">
                  {taskCount} tasks · {pendingCount} pending
                </p>
              </div>
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setEditing(cat.id)}
                  className="p-1.5 rounded-lg hover:bg-secondary text-secondary hover:text-app transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteCategory(cat.id)}
                  className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-secondary hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {state.categories.length === 0 && (
        <div className="text-center py-16">
          <Tag className="w-12 h-12 text-muted mx-auto mb-3" />
          <p className="text-secondary">No categories yet. Create one to organize your tasks.</p>
        </div>
      )}
    </div>
  );
}
