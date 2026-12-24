'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMonth, formatPrice } from '@/lib/format';

const COLORS = ['#0d5c46', '#f7b518', '#5b8def'];

interface MonthlyChartProps<T> {
  data: T[];
  series: { key: keyof T & string; label: string }[];
  isMoney?: boolean;
}

const compact = (value: number) => new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value);

/** Bars per month. Money and counts are never mixed in one chart. */
export function MonthlyChart<T extends { month: string }>({ data, series, isMoney = false }: MonthlyChartProps<T>) {
  const hasData = data.some((row) => series.some(({ key }) => Number(row[key]) > 0));
  if (!hasData) {
    return <p className="grid h-64 place-items-center text-center text-muted">Nothing in the last six months yet.</p>;
  }

  return (
    <div>
      {series.length > 1 ? (
        <ul className="mb-3 flex flex-wrap gap-4 text-sm">
          {series.map(({ key, label }, index) => (
            <li key={key} className="flex items-center gap-2">
              <span aria-hidden className="size-3 rounded-sm" style={{ background: COLORS[index] }} /> {label}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barGap={3} accessibilityLayer>
            <CartesianGrid vertical={false} stroke="#d9e2db" />
            <XAxis dataKey="month" tickFormatter={formatMonth} tickLine={false} axisLine={false} tick={{ fill: '#55685f', fontSize: 13 }} />
            <YAxis
              width={46}
              allowDecimals={false}
              tickFormatter={(value: number) => (isMoney ? `৳${compact(value)}` : compact(value))}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#55685f', fontSize: 13 }}
            />
            <Tooltip
              cursor={{ fill: '#e8f0ea' }}
              labelFormatter={(label) => formatMonth(String(label))}
              formatter={(value, name) => [isMoney ? formatPrice(Number(value)) : String(value), name]}
              contentStyle={{ borderRadius: 10, borderColor: '#d9e2db' }}
            />
            {series.map(({ key, label }, index) => (
              <Bar key={key} dataKey={key as string} name={label} fill={COLORS[index]} radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={false} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** Horizontal bars for shares, for example listings by status. */
export function ShareBars({ rows }: { rows: { label: string; value: number }[] }) {
  const largest = Math.max(...rows.map((row) => row.value), 1);

  return (
    <ul className="space-y-3.5">
      {rows.map(({ label, value }) => (
        <li key={label}>
          <div className="flex justify-between gap-3 text-sm">
            <span className="font-medium">{label}</span>
            <span className="font-semibold tabular-nums">{value.toLocaleString('en-US')}</span>
          </div>
          <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-soft">
            <div className="h-full rounded-full bg-primary" style={{ width: `${(value / largest) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
