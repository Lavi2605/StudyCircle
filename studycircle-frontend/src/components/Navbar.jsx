import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  }, [])

  return (
    <nav className="border-b bg-white">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to={user ? '/dashboard' : '/'} className="font-bold text-xl">StudyCircle</Link>
        <div className="space-x-4 flex items-center">
          {user ? (
            <>
              <Link 
                to="/create-group" 
                className="px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700 transition-colors"
              >
                Create Group
              </Link>
              <div className="relative" ref={menuRef}>
                <button 
                  onClick={()=>setOpen(o=>!o)} 
                  className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 flex items-center space-x-1"
                >
                  <span>{user.name || 'Account'}</span>
                  <svg 
                    className={`w-4 h-4 transition-transform ${open ? 'transform rotate-180' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24" 
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {open && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow-lg z-50 overflow-hidden">
                    <Link 
                      to="/dashboard" 
                      onClick={()=>setOpen(false)} 
                      className="block px-4 py-2 hover:bg-gray-50 transition-colors"
                    >
                      Dashboard
                    </Link>
                    <Link 
                      to="/account" 
                      onClick={()=>setOpen(false)} 
                      className="block px-4 py-2 hover:bg-gray-50 transition-colors"
                    >
                      Edit Profile
                    </Link>
                    <Link 
                      to="/account/password" 
                      onClick={()=>setOpen(false)} 
                      className="block px-4 py-2 hover:bg-gray-50 transition-colors"
                    >
                      Change Password
                    </Link>
                    <div className="border-t border-gray-100"></div>
                    <button 
                      onClick={() => { 
                        setOpen(false); 
                        logout(); 
                        navigate('/'); 
                      }} 
                      className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 transition-colors">
                Login
              </Link>
              <Link to="/signup" className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
