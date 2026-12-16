import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Apple, BarChart3, CalendarDays, LayoutDashboard, UserRound, Plus, ArrowUpRight,
} from 'lucide-react'
import { getActiveUser, getCurrentUser, userChangedEventName, type UserProfile } from '../api/user'
import { isAuthenticated } from '../api/auth'
import { ErrorState, LoadingState } from './ui'

const links = [
  { to: '/dashboard', label: 'Training', icon: LayoutDashboard },
  { to: '/schedule', label: 'Schedule', icon: CalendarDays },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/nutrition', label: 'Nutrition', icon: Apple },
  { to: '/profile', label: 'Profile', icon: UserRound },
]

export function AppShell() {
  const queryClient = useQueryClient()
  const location = useLocation()
  const [activeUser, setActiveUser] = useState<UserProfile | null>(() => getActiveUser())
  const [authenticated, setAuthenticated] = useState(() => isAuthenticated())
  const currentUserQuery = useQuery({
    queryKey: ['currentUser'],
    queryFn: getCurrentUser,
    enabled: authenticated,
    retry: false,
  })
  const displayUser = currentUserQuery.data ?? activeUser

  useEffect(() => {
    const syncUser = () => {
      queryClient.clear()
      setActiveUser(getActiveUser())
      setAuthenticated(isAuthenticated())
    }
    window.addEventListener(userChangedEventName(), syncUser)
    return () => window.removeEventListener(userChangedEventName(), syncUser)
  }, [queryClient])

  if (!authenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />
  }
  if (currentUserQuery.isLoading) return <LoadingState label="Verifying your account…" />
  if (currentUserQuery.error) return <ErrorState message="Your account details couldn't be verified." retry={() => { void currentUserQuery.refetch() }} />

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/dashboard" className="brand">
          <span className="brand-mark">L</span>
          <span><strong>level up</strong><small>TRAINING LOG</small></span>
        </NavLink>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <NavLink to="/auth" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <UserRound size={18} strokeWidth={1.8} /><span>Account</span>
          </NavLink>
          <div className="sidebar-note">
            <div className="avatar">{(displayUser?.name || 'M').slice(0, 1).toUpperCase()}</div>
            <div><strong>{displayUser?.name || 'Member'}</strong><small>{displayUser?.id ?? 'Set up profile'}</small></div>
            <ArrowUpRight size={15} />
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="mobile-header">
          <NavLink to="/dashboard" className="brand">
            <span className="brand-mark">L</span><strong>level up</strong>
          </NavLink>
          <NavLink to="/workouts/new" className="mobile-start" aria-label="Start workout"><Plus size={19} /></NavLink>
        </header>
        <div className="mobile-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} aria-label={label} className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}>
              <Icon size={19} />
            </NavLink>
          ))}
          <NavLink to="/auth" aria-label="Account" className={({ isActive }) => `mobile-nav-link${isActive ? ' active' : ''}`}>
            <UserRound size={19} />
          </NavLink>
        </div>
        <main className="main-content">
          <Outlet />
        </main>
        <footer className="app-footer"><span>Train. Track. Progress.</span><span>LEVEL UP / V1</span></footer>
      </div>
    </div>
  )
}
