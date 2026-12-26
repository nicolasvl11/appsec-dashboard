import { useEffect, useState, useCallback } from 'react'
import { Shield, LogOut, RefreshCw, ScanSearch, ShieldX } from 'lucide-react'
import { auditEvents, auth } from '../api/audit'
import { clearToken } from '../api/client'
import type { AuditEvent, PageResponse, UserProfile } from '../api/types'
import type { QuickFilter } from '../api/filters'
import { StatsCards } from './StatsCards'
import { EventTimeline } from './EventTimeline'
import { ActionBreakdown } from './ActionBreakdown'
import { AuditTable } from './AuditTable'

interface Props { onLogout: () => void; onShowFindings: () => void }

const QUICK_FILTER_LABELS: Record<QuickFilter, string> = {
  all: 'All Events',
  failures: 'Auth Failures',
  rate_limited: 'Rate Limited',
  suspicious: 'Suspicious',
}

export function Dashboard({ onLogout, onShowFindings }: Props) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [allEvents, setAllEvents] = useState<AuditEvent[]>([])
  const [page, setPage] = useState<PageResponse<AuditEvent> | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [actor, setActor] = useState('')
  const [action, setAction] = useState('')
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all')
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const fetchPage = useCallback((p: number, a: string, ac: string) =>
    auditEvents.list(p, 20, a || undefined, ac || undefined)
      .then(res => {
        setPage(res)
        setFailed(false)
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false)), [])

  const fetchAllForCharts = useCallback(() =>
    auditEvents.list(0, 100)
      .then(res => setAllEvents(res.content))
      .catch(() => {}), [])

  useEffect(() => {
    auth.me().then(setUser).catch(() => {})
    fetchAllForCharts()
  }, [fetchAllForCharts])

  useEffect(() => {
    fetchPage(currentPage, actor, action)
  }, [currentPage, actor, action, fetchPage])

  useEffect(() => {
    const interval = setInterval(() => {
      fetchAllForCharts()
      fetchPage(currentPage, actor, action)
      setLastRefresh(new Date())
    }, 30_000)
    return () => clearInterval(interval)
  }, [currentPage, actor, action, fetchAllForCharts, fetchPage])

  function handleLogout() {
    clearToken()
    onLogout()
  }

  function handleFilter(a: string, ac: string) {
    setActor(a)
    setAction(ac)
    setCurrentPage(0)
  }

  function handleActorClick(actorName: string) {
    setActor(actorName)
    setAction('')
    setCurrentPage(0)
  }

  function handleRefresh() {
    fetchAllForCharts()
    fetchPage(currentPage, actor, action)
    setLastRefresh(new Date())
  }

  function handleQuickFilter(f: QuickFilter) {
    setQuickFilter(f)
    setCurrentPage(0)
  }

  const QUICK_FILTERS: { label: string; value: QuickFilter; cls: string }[] = [
    { label: 'All', value: 'all', cls: 'bg-slate-700 hover:bg-slate-600 text-white' },
    { label: 'Auth Failures', value: 'failures', cls: 'bg-red-900/60 hover:bg-red-900 text-red-200' },
    { label: 'Rate Limited', value: 'rate_limited', cls: 'bg-amber-900/60 hover:bg-amber-900 text-amber-200' },
    { label: 'Suspicious', value: 'suspicious', cls: 'bg-orange-900/60 hover:bg-orange-900 text-orange-200' },
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none">AppSec Dashboard</h1>
            <p className="text-slate-500 text-xs mt-0.5">appsec-java-core · Security Monitor</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onShowFindings} className="flex items-center gap-2 text-sm text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors">
            <ScanSearch className="w-4 h-4" /> Scan findings
          </button>
          <button onClick={handleRefresh} className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors" title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </button>
          <span className="text-slate-500 text-xs hidden sm:block">
            {lastRefresh.toLocaleTimeString()}
          </span>
          {user && (
            <span className="text-slate-300 text-sm bg-slate-800 px-3 py-1.5 rounded-lg">
              {user.username} · <span className="text-indigo-400">{user.role}</span>
            </span>
          )}
          <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 p-2 rounded-lg hover:bg-slate-800 transition-colors" title="Logout">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {failed && (
          <div role="alert" className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-xl p-4">
            Audit events could not be loaded. What you see may be out of date.
          </div>
        )}
        <StatsCards events={allEvents} activeFilter={quickFilter} onFilter={handleQuickFilter} />

        <div className="flex items-center gap-2">
          <ShieldX className="w-4 h-4 text-slate-500" />
          <span className="text-slate-500 text-xs">Quick filter:</span>
          {QUICK_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => handleQuickFilter(f.value)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${f.cls} ${
                quickFilter === f.value ? 'ring-2 ring-white/20 opacity-100' : 'opacity-60 hover:opacity-100'
              }`}
            >
              {f.label}
            </button>
          ))}
          {quickFilter !== 'all' && (
            <span className="text-slate-500 text-xs ml-2">
              Showing: <span className="text-white">{QUICK_FILTER_LABELS[quickFilter]}</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EventTimeline events={allEvents} />
          <ActionBreakdown events={allEvents} />
        </div>

        <AuditTable
          data={page}
          loading={loading}
          page={currentPage}
          quickFilter={quickFilter}
          onPageChange={setCurrentPage}
          onFilter={handleFilter}
          onActorClick={handleActorClick}
        />
      </main>
    </div>
  )
}
