import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import type { AuditEvent } from '../api/types'
import { isNoise } from '../api/filters'

interface Props { events: AuditEvent[] }

const COLORS = ['#6366f1', '#22d3ee', '#34d399', '#f59e0b', '#f87171', '#a78bfa']

export function ActionBreakdown({ events }: Props) {
  const counts: Record<string, number> = {}
  events.filter(e => !isNoise(e)).forEach(e => {
    counts[e.action] = (counts[e.action] ?? 0) + 1
  })

  const data = Object.entries(counts)
    .map(([action, count]) => ({ action, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h2 className="text-white font-semibold mb-1">Top Security Actions</h2>
      <p className="text-slate-500 text-xs mb-4">http_request excluded</p>
      {data.length === 0 ? (
        <p className="text-slate-500 text-sm text-center py-8">No security events to display</p>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} layout="vertical">
            <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} allowDecimals={false} />
            <YAxis type="category" dataKey="action" tick={{ fill: '#94a3b8', fontSize: 11 }} width={130} />
            <Tooltip
              contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }}
              labelStyle={{ color: '#e2e8f0' }}
              itemStyle={{ color: '#818cf8' }}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
