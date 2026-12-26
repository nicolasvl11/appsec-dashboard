import { coverageByCwe } from '../api/findings'
import type { Coverage, Finding } from '../api/findings'

function foundBy({ sast, dast }: Coverage) {
  if (sast && dast) return { label: 'Both', cls: 'text-emerald-300' }
  return sast
    ? { label: 'Code only', cls: 'text-violet-300' }
    : { label: 'Running app only', cls: 'text-cyan-300' }
}

export function SastVsDast({ findings }: { findings: Finding[] }) {
  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 overflow-x-auto">
      <h2 className="text-white font-semibold">SAST vs DAST</h2>
      <p className="text-slate-400 text-xs mt-1 mb-4">Which scan found each weakness</p>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-slate-400 text-xs uppercase tracking-wide text-left">
            <th className="pb-2 pr-3">Weakness</th>
            <th className="pb-2 pr-3 text-right">SAST</th>
            <th className="pb-2 pr-3 text-right">DAST</th>
            <th className="pb-2">Found by</th>
          </tr>
        </thead>
        <tbody>
          {coverageByCwe(findings).map(row => {
            const { label, cls } = foundBy(row)
            return (
              <tr key={row.cwe} className="border-t border-slate-800">
                <td className="py-2 pr-3 text-slate-300">
                  <span className="font-mono text-xs text-slate-400">{row.cwe}</span> {row.name}
                </td>
                <td className="py-2 pr-3 text-right text-white">{row.sast}</td>
                <td className="py-2 pr-3 text-right text-white">{row.dast}</td>
                <td className={`py-2 whitespace-nowrap ${cls}`}>{label}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
