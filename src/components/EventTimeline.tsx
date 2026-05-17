import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import type { AuditEvent } from '../api/types'
import { isAuthFailure, isNoise, isRateLimited } from '../api/filters'

interface Props { events: AuditEvent[] }

function bucketByHour(events: AuditEvent[]) {
  const buckets: Record<string, { time: string; security: number; failures: number; rateLimited: number }> = {}

  events.filter(e => !isNoise(e)).forEach(e => {
    const d = new Date(e.eventTime)
    const key = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:00`
    if (!buckets[key]) buckets[key] = { time: key, security: 0, failures: 0, rateLimited: 0 }
    buckets[key].security++
    if (isAuthFailure(e)) buckets[key].failures++
    if (isRateLimited(e)) buckets[key].rateLimited++
  })

  return Object.values(buckets).slice(-24)
}

export function EventTimeline({ events }: Props) {
  const data = bucketByHour(events)

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h2 className="text-white font-semibold mb-4">Security Event Timeline</h2>
      {data.length === 0 ? (
        <p className="text-slate-500 text-sm text-center py-8">No security events (http_request excluded)</p>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="time" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} allowDecimals={false} />
            <Tooltip
              contentStyle={{ background: '#0f172a', border: '1px solid #334155', borderRadius: 8 }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
            <Line type="monotone" dataKey="security" name="Security" stroke="#6366f1" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="failures" name="Auth Failures" stroke="#f87171" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="rateLimited" name="Rate Limited" stroke="#fbbf24" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
