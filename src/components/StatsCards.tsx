import { ShieldAlert, Users, Activity, Ban } from 'lucide-react'
import type { AuditEvent } from '../api/types'
import { isAuthFailure, isNoise, isRateLimited } from '../api/filters'
import type { QuickFilter } from '../api/filters'

interface Props {
  events: AuditEvent[]
  activeFilter: QuickFilter
  onFilter: (f: QuickFilter) => void
}

function Card({ icon, label, value, color, active, onClick }: {
  icon: React.ReactNode
  label: string
  value: number | string
  color: string
  active?: boolean
  onClick?: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`bg-slate-900 border rounded-xl p-5 flex items-center gap-4 w-full text-left transition-all ${
        active ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-800 hover:border-slate-600'
      }`}
    >
      <div className={`${color} p-2.5 rounded-lg`}>{icon}</div>
      <div>
        <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-white mt-0.5">{value}</p>
      </div>
    </button>
  )
}

export function StatsCards({ events, activeFilter, onFilter }: Props) {
  const securityEvents = events.filter(e => !isNoise(e))
  const uniqueActors = new Set(events.map(e => e.actor)).size
  const failures = events.filter(isAuthFailure).length
  const rateLimited = events.filter(isRateLimited).length

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card
        icon={<Activity className="w-5 h-5 text-indigo-300" />}
        label="Security Events"
        value={securityEvents.length}
        color="bg-indigo-950"
        active={activeFilter === 'all'}
        onClick={() => onFilter('all')}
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
        active={activeFilter === 'failures'}
        onClick={() => onFilter('failures')}
      />
      <Card
        icon={<Ban className="w-5 h-5 text-amber-300" />}
        label="Rate Limited"
        value={rateLimited}
        color="bg-amber-950"
        active={activeFilter === 'rate_limited'}
        onClick={() => onFilter('rate_limited')}
      />
    </div>
  )
}
