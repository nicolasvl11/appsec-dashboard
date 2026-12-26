import { readFileSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

const sample = JSON.parse(readFileSync('public/sample-report.json', 'utf-8'))

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

async function openReport(content: unknown) {
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByText('View a scan report without signing in'))
  const file = new File([JSON.stringify(content)], 'report.json', { type: 'application/json' })
  await user.upload(screen.getByLabelText('Open report'), file)
  return user
}

it('shows a report without signing in and filters it by source', async () => {
  const user = await openReport(sample)
  await screen.findByText('Findings (18)')
  await user.selectOptions(screen.getByLabelText('Source'), 'DAST')
  expect(screen.getByText('Findings (8)')).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
})

it('warns when a probe did not run, even with no findings', async () => {
  const probes = [{ id: 'DAST-IDOR', name: 'IDOR', status: 'error', detail: 'login rejected' }]
  await openReport({ ...sample, findings: [], complete: false, probes })
  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toContain('Incomplete scan')
  expect(alert.textContent).toContain('DAST-IDOR (error): login rejected')
})

it('renders markup from a report as text', async () => {
  const finding = { ...sample.findings[0], evidence: '<img src=x onerror=alert(1)>' }
  await openReport({ ...sample, findings: [finding] })
  expect(await screen.findByText('<img src=x onerror=alert(1)>')).toBeTruthy()
  expect(document.querySelector('img')).toBeNull()
})

it('says so when the audit events cannot be loaded', async () => {
  sessionStorage.setItem('access_token', 'test-only')
  vi.stubGlobal('fetch', async () => new Response('', { status: 503 }))
  render(<App />)
  expect((await screen.findByRole('alert')).textContent).toContain('could not be loaded')
})
