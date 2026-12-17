import type { Priority } from '../../types';

interface PriorityBadgeProps {
  priority: Priority;
  size?: 'sm' | 'md';
}

export function PriorityBadge({ priority, size = 'sm' }: PriorityBadgeProps) {
  const labels: Record<Priority, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
  };

  const cls = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${cls}
      ${priority === 'low' ? 'priority-low-bg' :
        priority === 'medium' ? 'priority-medium-bg' :
        'priority-high-bg'}`}
    >
      {labels[priority]}
    </span>
  );
}

interface CategoryBadgeProps {
  name: string;
  color: string;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ name, color, size = 'sm' }: CategoryBadgeProps) {
  const cls = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${cls}`}
      style={{ backgroundColor: `${color}20`, color }}
    >
      {name}
    </span>
  );
}
