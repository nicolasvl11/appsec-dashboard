import { useState } from 'react'
import { Search, ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { AuditEvent, PageResponse } from '../api/types'
import type { QuickFilter } from '../api/filters'
import { applyQuickFilter } from '../api/filters'

interface Props {
  data: PageResponse<AuditEvent> | null
  loading: boolean
  page: number
  quickFilter: QuickFilter
  onPageChange: (p: number) => void
  onFilter: (actor: string, action: string) => void
  onActorClick: (actor: string) => void
}

function severityClass(action: string): string {
  const a = action.toLowerCase()
  if (a.includes('fail') || a.includes('denied') || a.includes('lock') || a.includes('invalid'))
    return 'bg-red-950 text-red-300 border-red-900'
  if (a.includes('rate') || a.includes('block') || a.includes('throttl'))
    return 'bg-amber-950 text-amber-300 border-amber-900'
  if (a.includes('login') || a.includes('register'))
    return 'bg-indigo-950 text-indigo-300 border-indigo-900'
  if (a.includes('logout'))
    return 'bg-slate-800 text-slate-300 border-slate-700'
  if (a === 'http_request' || a === 'http.request')
    return 'bg-slate-900 text-slate-500 border-slate-800'
  return 'bg-emerald-950 text-emerald-300 border-emerald-900'
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}


export function AuditTable({ data, loading, page, quickFilter, onPageChange, onFilter, onActorClick }: Props) {
  const [actor, setActor] = useState('')
  const [action, setAction] = useState('')

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    onFilter(actor, action)
  }

  function clearSearch() {
    setActor('')
    setAction('')
    onFilter('', '')
  }

  const displayEvents = data
    ? applyQuickFilter(data.content, quickFilter)
    : []

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="p-5 border-b border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <h2 className="text-white font-semibold">Audit Events</h2>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
              <input
                value={actor}
                onChange={e => setActor(e.target.value)}
                placeholder="Actor"
                className="bg-slate-800 border border-slate-700 text-white text-sm pl-8 pr-3 py-2 rounded-lg w-32 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-500"
              />
            </div>
            <input
              value={action}
              onChange={e => setAction(e.target.value)}
              placeholder="Action"
              className="bg-slate-800 border border-slate-700 text-white text-sm px-3 py-2 rounded-lg w-32 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-500"
            />
            <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-3 py-2 rounded-lg transition-colors">
              Filter
            </button>
            {(actor || action) && (
              <button type="button" onClick={clearSearch} className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors">
                <X className="w-4 h-4" />
              </button>
            )}
          </form>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase tracking-wide">
              <th className="text-left px-5 py-3">Time</th>
              <th className="text-left px-5 py-3">Actor</th>
              <th className="text-left px-5 py-3">Action</th>
              <th className="text-left px-5 py-3">Target</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="text-center text-slate-500 py-12">Loading…</td></tr>
            ) : displayEvents.length === 0 ? (
              <tr><td colSpan={4} className="text-center text-slate-500 py-12">No events found</td></tr>
            ) : displayEvents.map(e => (
              <tr key={e.id} className="border-b border-slate-800/50 hover:bg-slate-800/40 transition-colors">
                <td className="px-5 py-3 text-slate-400 whitespace-nowrap font-mono text-xs">{formatTime(e.eventTime)}</td>
                <td className="px-5 py-3">
                  <button
                    onClick={() => onActorClick(e.actor)}
                    className="text-white font-medium hover:text-indigo-400 transition-colors"
                    title={`Filter by ${e.actor}`}
                  >
                    {e.actor}
                  </button>
                </td>
                <td className="px-5 py-3">
                  <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded border ${severityClass(e.action)}`}>
                    {e.action}
                  </span>
                </td>
                <td className="px-5 py-3 text-slate-400 font-mono text-xs">{e.target ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="px-5 py-3 border-t border-slate-800 flex items-center justify-between text-sm text-slate-400">
          <span>Page {page + 1} of {data.totalPages} · {data.totalElements} events</span>
          <div className="flex gap-1">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page === 0}
              className="p-1.5 rounded hover:bg-slate-800 disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page >= data.totalPages - 1}
              className="p-1.5 rounded hover:bg-slate-800 disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
