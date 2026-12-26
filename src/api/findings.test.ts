import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { countByOwasp, coverageByCwe, parseReport, probesNotRun } from './findings'

const sampleText = readFileSync('public/sample-report.json', 'utf-8')
const sample = parseReport(sampleText)

describe('parseReport', () => {
  it('reads a real unified report', () => {
    expect(sample.findings).toHaveLength(18)
    expect(sample.complete).toBe(true)
  })

  it('accepts reports made before probe status existed', () => {
    const old = JSON.parse(sampleText)
    delete old.complete
    delete old.probes
    expect(probesNotRun(parseReport(JSON.stringify(old)))).toEqual([])
  })

  it.each([
    ['not json', 'not valid JSON'],
    ['null', 'not a "unified"'],
    ['{"findings": [{}], "scan_target": "x", "scan_time": "y"}', 'not a "unified"'],
    ['{"findings": [], "summary": {"HIGH": 0}}', 'comes from "scan"'],
  ])('explains what is wrong with %s', (text, message) => {
    expect(() => parseReport(text)).toThrow(message)
  })
})

describe('coverageByCwe', () => {
  const row = (cwe: string) => coverageByCwe(sample.findings).find(r => r.cwe === cwe)

  it('shows IDOR as found only in the running app', () => {
    expect(row('CWE-639')).toMatchObject({ sast: 0, dast: 1 })
  })

  it('shows SQL injection as found by both scans', () => {
    expect(row('CWE-89')).toMatchObject({ sast: 1, dast: 1 })
  })
})

it('counts every finding once in the OWASP breakdown', () => {
  const total = countByOwasp(sample.findings).reduce((sum, r) => sum + r.count, 0)
  expect(total).toBe(sample.findings.length)
})
