import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { subDays, format } from 'date-fns';
import { useApp } from '../../store/AppContext';

export function WeeklyChart() {
  const { state } = useApp();

  const data = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dateStr = date.toISOString().split('T')[0];
    const stat = state.dailyStats.find(s => s.date === dateStr);
    return {
      day: format(date, 'EEE'),
      completed: stat?.completed || 0,
      total: stat?.total || 0,
      isToday: i === 6,
    };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-app border border-app rounded-xl px-3 py-2 shadow-lg text-xs">
        <p className="font-medium text-app">{label}</p>
        <p className="text-secondary">{payload[0].value} completed</p>
      </div>
    );
  };

  return (
    <div className="bg-app border border-app rounded-2xl p-6">
      <h2 className="text-lg font-semibold text-app mb-6">Weekly Progress</h2>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barSize={28}>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
            />
            <YAxis hide />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
            <Bar dataKey="completed" radius={[6, 6, 6, 6]}>
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.isToday ? '#6366f1' : entry.completed > 0 ? '#a5b4fc' : 'var(--color-bg-tertiary)'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-between mt-2">
        {data.map((d, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            {d.total > 0 && (
              <span className="text-xs text-muted">{d.completed}/{d.total}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
