export type Source = 'SAST' | 'DAST'

export const SEVERITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NONE'] as const
export type Severity = (typeof SEVERITIES)[number]

export interface Finding {
  rule_id: string
  rule_name: string
  source: Source
  cwe: string
  owasp: string
  cvss_score: number
  cvss_severity: Severity
  location: string
  description: string
  remediation: string
  evidence: string | null
  code: string | null
}

export interface ProbeResult {
  id: string
  name: string
  status: 'found' | 'ok' | 'skipped' | 'error'
  detail: string
}

export interface ScanReport {
  scan_target: string
  scan_time: string
  /** Missing in reports made before the scanner recorded probe status. */
  complete?: boolean
  probes?: ProbeResult[]
  findings: Finding[]
}

const TEXT_FIELDS = ['rule_id', 'rule_name', 'cwe', 'owasp', 'location', 'description', 'remediation']

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFinding(value: unknown): value is Finding {
  return isObject(value)
    && TEXT_FIELDS.every(field => typeof value[field] === 'string')
    && (value.source === 'SAST' || value.source === 'DAST')
    && typeof value.cvss_score === 'number'
    && SEVERITIES.includes(value.cvss_severity as Severity)
}

function isProbe(value: unknown): value is ProbeResult {
  return isObject(value) && ['id', 'status', 'detail'].every(field => typeof value[field] === 'string')
}

/** Reads a JSON report from sast-scanner-py. Throws an Error with a message for the user. */
export function parseReport(text: string): ScanReport {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('This file is not valid JSON.')
  }
  if (isObject(data) && isObject(data.summary)) {
    throw new Error('This report comes from "scan", which has no CVSS scores. Use "unified" or "dast" instead.')
  }
  if (!isObject(data) || !Array.isArray(data.findings) || !data.findings.every(isFinding)
    || typeof data.scan_target !== 'string' || typeof data.scan_time !== 'string'
    || (data.probes !== undefined && !(Array.isArray(data.probes) && data.probes.every(isProbe)))) {
    throw new Error('This file is not a "unified" or "dast" report from sast-scanner-py.')
  }
  return data as unknown as ScanReport
}

export function probesNotRun(report: ScanReport): ProbeResult[] {
  return (report.probes ?? []).filter(p => p.status === 'skipped' || p.status === 'error')
}

export function countByOwasp(findings: Finding[]): { category: string; count: number }[] {
  const counts = new Map<string, number>()
  findings.forEach(f => counts.set(f.owasp, (counts.get(f.owasp) ?? 0) + 1))
  return [...counts]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category))
}

export interface Coverage {
  cwe: string
  name: string
  sast: number
  dast: number
}

/** For each weakness, how many findings came from the code and how many from the running app. */
export function coverageByCwe(findings: Finding[]): Coverage[] {
  const rows = new Map<string, Coverage>()
  findings.forEach(f => {
    const row = rows.get(f.cwe) ?? { cwe: f.cwe, name: f.rule_name, sast: 0, dast: 0 }
    if (f.source === 'SAST') row.sast++
    else {
      row.dast++
      row.name = f.rule_name
    }
    rows.set(f.cwe, row)
  })
  return [...rows.values()].sort((a, b) =>
    Number(b.sast > 0 && b.dast > 0) - Number(a.sast > 0 && a.dast > 0) || a.cwe.localeCompare(b.cwe))
}
