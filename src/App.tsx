import { useState } from 'react'
import { isAuthenticated } from './api/client'
import { LoginPage } from './components/LoginPage'
import { Dashboard } from './components/Dashboard'

export default function App() {
  const [authed, setAuthed] = useState(isAuthenticated)
  return authed
    ? <Dashboard onLogout={() => setAuthed(false)} />
    : <LoginPage onLogin={() => setAuthed(true)} />
}
