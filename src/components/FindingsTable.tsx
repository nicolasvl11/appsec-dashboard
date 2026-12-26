import { useState } from 'react'
import { SEVERITIES } from '../api/findings'
import type { Finding, Severity, Source } from '../api/findings'

const SEVERITY_CLASS: Record<Severity, string> = {
  CRITICAL: 'bg-red-950 text-red-300 border-red-900',
  HIGH: 'bg-orange-950 text-orange-300 border-orange-900',
  MEDIUM: 'bg-amber-950 text-amber-300 border-amber-900',
  LOW: 'bg-emerald-950 text-emerald-300 border-emerald-900',
  NONE: 'bg-slate-800 text-slate-300 border-slate-700',
}

const SELECT = 'bg-slate-800 border border-slate-700 text-white text-sm px-3 py-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500'

export function FindingsTable({ findings }: { findings: Finding[] }) {
  const [severity, setSeverity] = useState<Severity | ''>('')
  const [source, setSource] = useState<Source | ''>('')

  const visible = findings
    .filter(f => (!severity || f.cvss_severity === severity) && (!source || f.source === source))
    .sort((a, b) => b.cvss_score - a.cvss_score)

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="p-5 border-b border-slate-800 flex flex-wrap gap-3 items-center justify-between">
        <h2 className="text-white font-semibold">Findings ({visible.length})</h2>
        <div className="flex gap-2">
          <select aria-label="Severity" className={SELECT} value={severity}
            onChange={e => setSeverity(e.target.value as Severity | '')}>
            <option value="">All severities</option>
            {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select aria-label="Source" className={SELECT} value={source}
            onChange={e => setSource(e.target.value as Source | '')}>
            <option value="">SAST and DAST</option>
            <option value="SAST">SAST</option>
            <option value="DAST">DAST</option>
          </select>
        </div>
      </div>
      <ul>
        {visible.length === 0 && <li className="text-center text-slate-400 py-12 text-sm">No findings to show</li>}
        {visible.map((f, i) => (
          <li key={`${f.rule_id}-${f.location}-${i}`} className="border-b border-slate-800/50">
            <details>
              <summary className="px-5 py-3 cursor-pointer hover:bg-slate-800/40">
                <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded border mr-3 ${SEVERITY_CLASS[f.cvss_severity]}`}>
                  {f.cvss_score.toFixed(1)} {f.cvss_severity}
                </span>
                <span className="text-white text-sm font-medium">{f.rule_name}</span>
                <span className="text-slate-400 text-xs ml-2">{f.source} · {f.cwe}</span>
                <span className="block text-slate-400 font-mono text-xs mt-1 break-all">{f.location}</span>
              </summary>
              <div className="px-5 pb-4 text-sm text-slate-300 space-y-2">
                <p>{f.description}</p>
                <p><span className="text-white font-medium">Fix:</span> {f.remediation}</p>
                {(f.evidence || f.code) && (
                  <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs whitespace-pre-wrap break-all">
                    {(f.evidence || f.code)?.trim()}
                  </pre>
                )}
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  )
}
