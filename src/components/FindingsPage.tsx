import { useState } from 'react'
import { ArrowLeft, FileUp, ScanSearch, TriangleAlert } from 'lucide-react'
import { parseReport, probesNotRun } from '../api/findings'
import type { ScanReport } from '../api/findings'
import { FindingsTable } from './FindingsTable'
import { OwaspBreakdown } from './OwaspBreakdown'
import { SastVsDast } from './SastVsDast'

function ProbeWarning({ report }: { report: ScanReport }) {
  const notRun = probesNotRun(report)
  if (report.complete !== false && notRun.length === 0) return null
  return (
    <div role="alert" className="bg-amber-950 border border-amber-900 text-amber-200 text-sm rounded-xl p-4 flex gap-3">
      <TriangleAlert className="w-5 h-5 shrink-0" />
      <div>
        <p className="font-medium">Incomplete scan. Some probes did not run, so their weaknesses were not checked.</p>
        <ul className="mt-1 space-y-0.5">
          {notRun.map(p => <li key={p.id}>{p.id} ({p.status}): {p.detail}</li>)}
        </ul>
      </div>
    </div>
  )
}

export function FindingsPage({ onBack }: { onBack: () => void }) {
  const [report, setReport] = useState<ScanReport | null>(null)
  const [error, setError] = useState('')

  async function open(read: () => Promise<string>) {
    try {
      setReport(parseReport(await read()))
      setError('')
    } catch (e) {
      setReport(null)
      setError(e instanceof Error ? e.message : 'The report could not be read.')
    }
  }

  function openSample() {
    void open(async () => {
      const res = await fetch('/sample-report.json')
      if (!res.ok) throw new Error('The sample report could not be loaded.')
      return res.text()
    })
  }

  const count = (source: string) => report?.findings.filter(f => f.source === source).length

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 px-6 py-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg"><ScanSearch className="w-5 h-5" /></div>
          <div>
            <h1 className="font-bold text-lg leading-none">Scan Findings</h1>
            <p className="text-slate-400 text-xs mt-0.5">Reports from sast-scanner-py</p>
          </div>
        </div>
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-wrap gap-3 items-center">
          <label className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 focus-within:ring-2 focus-within:ring-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer transition-colors">
            <FileUp className="w-4 h-4" /> Open report
            <input type="file" accept=".json,application/json" className="sr-only"
              onChange={e => {
                const file = e.target.files?.[0]
                if (file) void open(() => file.text())
                e.target.value = ''
              }} />
          </label>
          <button onClick={openSample} className="text-sm text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors">
            Use the sample report
          </button>
          <p className="text-slate-400 text-xs">The file stays in your browser. It is not uploaded.</p>
        </div>

        {error && <div role="alert" className="bg-red-950 border border-red-800 text-red-300 text-sm rounded-xl p-4">{error}</div>}

        {report && (
          <>
            <ProbeWarning report={report} />
            <p className="text-slate-300 text-sm">
              <span className="text-white font-medium">{report.findings.length} findings</span>
              {' '}({count('SAST')} from the code, {count('DAST')} from the running app)
              <span className="block text-slate-400 text-xs mt-1 break-all">
                {report.scan_target} · {new Date(report.scan_time).toLocaleString()}
              </span>
            </p>
            {report.findings.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <SastVsDast findings={report.findings} />
                <OwaspBreakdown findings={report.findings} />
              </div>
            )}
            <FindingsTable findings={report.findings} />
          </>
        )}
      </main>
    </div>
  )
}
