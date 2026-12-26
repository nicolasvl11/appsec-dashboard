import { useState } from 'react'
import { isAuthenticated } from './api/client'
import { LoginPage } from './components/LoginPage'
import { Dashboard } from './components/Dashboard'
import { FindingsPage } from './components/FindingsPage'

export default function App() {
  const [authed, setAuthed] = useState(isAuthenticated)
  const [showFindings, setShowFindings] = useState(false)

  if (showFindings) return <FindingsPage onBack={() => setShowFindings(false)} />
  return authed
    ? <Dashboard onLogout={() => setAuthed(false)} onShowFindings={() => setShowFindings(true)} />
    : <LoginPage onLogin={() => setAuthed(true)} onShowFindings={() => setShowFindings(true)} />
}
