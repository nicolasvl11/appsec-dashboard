import { ShieldAlert, Users, Activity, Ban } from 'lucide-react'
import type { AuditEvent } from '../api/types'

interface Props { events: AuditEvent[] }

function Card({ icon, label, value, color }: {
  icon: React.ReactNode
  label: string
  value: number | string
  color: string
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
      <div className={`${color} p-2.5 rounded-lg`}>{icon}</div>
      <div>
        <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-white mt-0.5">{value}</p>
      </div>
    </div>
  )
}

export function StatsCards({ events }: Props) {
  const total = events.length
  const uniqueActors = new Set(events.map(e => e.actor)).size
  const failures = events.filter(e =>
    e.action.toLowerCase().includes('fail') ||
    e.action.toLowerCase().includes('denied') ||
    e.action.toLowerCase().includes('lock')
  ).length
  const rateLimited = events.filter(e =>
    e.action.toLowerCase().includes('rate') ||
    e.action.toLowerCase().includes('block')
  ).length

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card
        icon={<Activity className="w-5 h-5 text-indigo-300" />}
        label="Total Events"
        value={total}
        color="bg-indigo-950"
      />
      <Card
        icon={<Users className="w-5 h-5 text-emerald-300" />}
        label="Unique Actors"
        value={uniqueActors}
        color="bg-emerald-950"
      />
      <Card
        icon={<ShieldAlert className="w-5 h-5 text-red-300" />}
        label="Auth Failures"
        value={failures}
        color="bg-red-950"
      />
      <Card
        icon={<Ban className="w-5 h-5 text-amber-300" />}
        label="Rate Limited"
        value={rateLimited}
        color="bg-amber-950"
      />
    </div>
  )
}
