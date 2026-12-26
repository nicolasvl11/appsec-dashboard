import { countByOwasp } from '../api/findings'
import type { Finding } from '../api/findings'

export function OwaspBreakdown({ findings }: { findings: Finding[] }) {
  const rows = countByOwasp(findings)
  const max = Math.max(...rows.map(r => r.count), 1)

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <h2 className="text-white font-semibold mb-4">OWASP Top 10</h2>
      <ul className="space-y-3">
        {rows.map(({ category, count }) => (
          <li key={category}>
            <div className="flex justify-between gap-3 text-sm mb-1">
              <span className="text-slate-300">{category.replace(':2021-', ' · ')}</span>
              <span className="text-white font-medium">{count}</span>
            </div>
            <div className="h-1.5 bg-slate-800 rounded">
              <div className="h-full bg-indigo-500 rounded" style={{ width: `${(count / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
