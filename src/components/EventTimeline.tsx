import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import type { AuditEvent } from '../api/types'

interface Props { events: AuditEvent[] }

function bucketByHour(events: AuditEvent[]) {
  const counts: Record<string, number> = {}
  events.forEach(e => {
    const d = new Date(e.eventTime)
    const key = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:00`
    counts[key] = (counts[key] ?? 0) + 1
  })
  return Object.entries(counts)
    .map(([time, count]) => ({ time, count }))
    .slice(-24)
}

export function EventTimeline({ events }: Props) {
  const data = bucketByHour(events)

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h2 className="text-white font-semibold mb-4">Event Timeline (last 24h buckets)</h2>
      {data.length === 0 ? (
        <p className="text-slate-500 text-sm text-center py-8">No events to display</p>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} allowDecimals={false} />
            <Tooltip
              contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }}
              labelStyle={{ color: '#e2e8f0' }}
              itemStyle={{ color: '#818cf8' }}
            />
            <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
