import React, { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'

import { apiGet } from './api/api'
import { clearToken } from './api/auth'

import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'

import Tournaments from './pages/Tournaments'
import TournamentDetails from './pages/TournamentDetails'
import TournamentStandings from './pages/TournamentStandings'
import Login from './pages/Login'
import Register from './pages/Register'
import MyTournaments from './pages/MyTournaments'
import NewTournament from './pages/NewTournament'
import EditTournament from './pages/EditTournament'
import ManageEnrollments from './pages/ManageEnrollments'
import ManageMatches from './pages/ManageMatches'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  async function loadMe() {
    setLoading(true)
    try {
      const me = await apiGet('/auth/me')
      setUser(me)
    } catch (err) {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMe()
  }, [])

  useEffect(() => {
    const onAuthChanged = () => {
      loadMe()
    }

    const onStorage = (e) => {
      if (e.key === 'token') loadMe()
    }

    window.addEventListener('auth-changed', onAuthChanged)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('auth-changed', onAuthChanged)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  function handleLogout() {
    clearToken()
    setUser(null)
  }

  if (loading) return <div style={{ padding: '1rem' }}>Loading...</div>

  return (
    <div>
      <NavBar key={user ? user.id : 'guest'} user={user} onLogout={handleLogout} />

      <Routes>
        <Route path='/' element={<Tournaments />} />
        <Route path='/tournaments/:id' element={<TournamentDetails user={user} />} />
        <Route path='/tournaments/:id/standings' element={<TournamentStandings />} />

        <Route path='/login' element={<Login onLogin={loadMe} />} />
        <Route path='/register' element={<Register />} />

        <Route
          path='/my-tournaments'
          element={
            <ProtectedRoute user={user} role='ORGANIZER'>
              <MyTournaments user={user} />
            </ProtectedRoute>
          }
        />

        <Route
          path='/tournaments/new'
          element={
            <ProtectedRoute user={user} role='ORGANIZER'>
              <NewTournament />
            </ProtectedRoute>
          }
        />

        <Route
          path='/tournaments/:id/edit'
          element={
            <ProtectedRoute user={user} role='ORGANIZER'>
              <EditTournament />
            </ProtectedRoute>
          }
        />

        <Route
          path='/tournaments/:id/enrollments/manage'
          element={
            <ProtectedRoute user={user} role='ORGANIZER'>
              <ManageEnrollments />
            </ProtectedRoute>
          }
        />

        <Route
          path='/tournaments/:id/matches/manage'
          element={
            <ProtectedRoute user={user} role='ORGANIZER'>
              <ManageMatches />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  )
}

export default App
