import React from 'react'
import { Link } from 'react-router-dom'
import Button from './ui/Button'

function NavBar({ user, onLogout }) {
  return (
    <div className='navWrap'>
      <div className='navInner'>
      <Link to='/' style={{ marginRight: '1rem' }}>Tournaments</Link>

      {!user && (
        <>
          <Link to='/login' style={{ marginRight: '1rem' }}>Login</Link>
          <Link to='/register' style={{ marginRight: '1rem' }}>Register</Link>
        </>
      )}

      {user && user.role === 'ORGANIZER' && (
        <>
          <Link to='/my-tournaments' style={{ marginRight: '1rem' }}>My tournaments</Link>
          <Link to='/tournaments/new' style={{ marginRight: '1rem' }}>New tournament</Link>
        </>
      )}

      {user && (
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          {user.username} ({user.role})
          <Button variant='secondary' onClick={onLogout}>Logout</Button>
        </span>
      )}
      </div>
    </div>
  )
}

export default NavBar
