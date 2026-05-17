import { useEffect, useState, useCallback } from 'react'
import { Shield, LogOut, RefreshCw } from 'lucide-react'
import { auditEvents, auth } from '../api/audit'
import { clearToken } from '../api/client'
import type { AuditEvent, PageResponse, UserProfile } from '../api/types'
import { StatsCards } from './StatsCards'
import { EventTimeline } from './EventTimeline'
import { ActionBreakdown } from './ActionBreakdown'
import { AuditTable } from './AuditTable'

interface Props { onLogout: () => void }

export function Dashboard({ onLogout }: Props) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [allEvents, setAllEvents] = useState<AuditEvent[]>([])
  const [page, setPage] = useState<PageResponse<AuditEvent> | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [actor, setActor] = useState('')
  const [action, setAction] = useState('')
  const [loading, setLoading] = useState(false)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const fetchPage = useCallback(async (p: number, a: string, ac: string) => {
    setLoading(true)
    try {
      const res = await auditEvents.list(p, 20, a || undefined, ac || undefined)
      setPage(res)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchAllForCharts = useCallback(async () => {
    const res = await auditEvents.list(0, 100)
    setAllEvents(res.content)
  }, [])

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

  function handleRefresh() {
    fetchAllForCharts()
    fetchPage(currentPage, actor, action)
    setLastRefresh(new Date())
  }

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
          <button onClick={handleRefresh} className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors" title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </button>
          <span className="text-slate-500 text-xs hidden sm:block">
            Updated {lastRefresh.toLocaleTimeString()}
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
        <StatsCards events={allEvents} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EventTimeline events={allEvents} />
          <ActionBreakdown events={allEvents} />
        </div>
        <AuditTable
          data={page}
          loading={loading}
          page={currentPage}
          onPageChange={setCurrentPage}
          onFilter={handleFilter}
        />
      </main>
    </div>
  )
}
