import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatCompactCurrency, formatCurrency, formatDate, formatNumber } from '@/lib/format';
import type { ToolOutput } from '@/contracts';

type Data = ToolOutput<'forecast'>;

export interface ForecastAreaChartProps {
  data: Data;
  height?: number;
}

const shortDate = (d: string) => formatDate(d).split(', ')[1] ?? d;
const fmtValue = (unit: string, v: number) =>
  unit === 'VND' ? formatCompactCurrency(v) : formatNumber(v);

/** Biểu đồ vùng + dải khoảng tin cậy. Tách file để import lazy (Recharts nặng). */
export default function ForecastAreaChart({ data, height = 220 }: ForecastAreaChartProps) {
  const rows = data.points.map((p) => ({
    date: p.date,
    actual: p.actual ?? null,
    // Đường dự báo chỉ vẽ từ điểm không có actual, nối từ điểm thực tế cuối cùng để liền nét.
    predicted: p.predicted,
    range: [p.lowerBound, p.upperBound] as [number, number],
    lower: p.lowerBound,
    upper: p.upperBound,
  }));

  const lows = rows.map((r) => Math.min(r.lower, r.actual ?? r.lower));
  const highs = rows.map((r) => Math.max(r.upper, r.actual ?? r.upper));
  const lo = Math.min(...lows);
  const hi = Math.max(...highs);
  const step = 10 ** Math.floor(Math.log10(Math.max(hi - lo, 1)));
  const domain: [number, number] = [Math.max(0, Math.floor(lo / step) * step), Math.ceil(hi / step) * step];

  return (
    <div style={{ height }} className="w-full" role="img" aria-label="Biểu đồ dự báo kèm khoảng tin cậy">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <ComposedChart data={rows} margin={{ top: 12, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tickFormatter={shortDate}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            interval="preserveStartEnd"
            minTickGap={16}
          />
          <YAxis
            width={60}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
            tickFormatter={(v: number) => fmtValue(data.unit, v)}
            domain={domain}
            tickCount={4}
          />
          <Tooltip
            cursor={{ stroke: 'var(--color-border)' }}
            contentStyle={{
              borderRadius: 12,
              border: '1px solid var(--color-border)',
              fontSize: 12,
              boxShadow: 'var(--shadow-card)',
            }}
            labelFormatter={(l) => formatDate(String(l))}
            formatter={(value, name) => {
              if (name === 'range') return [null, null] as never;
              const label = name === 'actual' ? 'Thực tế' : 'Dự báo';
              const v = Number(value);
              return [data.unit === 'VND' ? formatCurrency(v) : formatNumber(v), label];
            }}
            itemSorter={() => 0}
          />
          <Area
            dataKey="range"
            stroke="none"
            fill="var(--color-brand)"
            fillOpacity={0.16}
            isAnimationActive={false}
            legendType="none"
          />
          <Line
            dataKey="predicted"
            stroke="var(--color-brand)"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="actual"
            stroke="var(--color-text)"
            strokeWidth={2.5}
            dot={{ r: 3, fill: 'var(--color-text)', stroke: 'var(--color-surface)', strokeWidth: 1.5 }}
            connectNulls={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
