import React, { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Music2,
  Wallet,
  UserCog,
  BarChart3,
  Settings as SettingsIcon,
  Menu,
  X,
  Sparkles,
  LogOut,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, adminOnly: false },
  { label: 'Students', to: '/students', icon: Users, adminOnly: false },
  { label: 'Attendance', to: '/attendance', icon: CalendarCheck, adminOnly: false },
  { label: 'Programs', to: '/programs', icon: Music2, adminOnly: false },
  { label: 'Payments', to: '/payments', icon: Wallet, adminOnly: false },
  { label: 'Staff', to: '/staff', icon: UserCog, adminOnly: true },
  { label: 'Reports', to: '/reports', icon: BarChart3, adminOnly: true },
  { label: 'Settings', to: '/settings', icon: SettingsIcon, adminOnly: true },
]

const Brand: React.FC = () => (
  <div className="flex items-center gap-2.5">
    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-vibe-yellow text-black">
      <Sparkles className="h-5 w-5" />
    </div>
    <div className="leading-tight">
      <p className="text-sm font-bold text-vibe-text">San Vibe On</p>
      <p className="text-[11px] text-vibe-muted">Dance Studio</p>
    </div>
  </div>
)

const NavList: React.FC<{ onNavigate?: () => void; isAdmin: boolean }> = ({ onNavigate, isAdmin }) => (
  <nav className="flex flex-1 flex-col gap-1">
    {navItems.filter((item) => isAdmin || !item.adminOnly).map((item) => (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={onNavigate}
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
            isActive
              ? 'bg-vibe-yellow text-black'
              : 'text-vibe-muted hover:bg-vibe-yellow/10 hover:text-vibe-yellow'
          }`
        }
      >
        <item.icon className="h-[18px] w-[18px]" />
        <span>{item.label}</span>
      </NavLink>
    ))}
  </nav>
)

export const Layout: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const { user, logout, isAdmin } = useAuth()
  const visibleItems = navItems.filter((n) => isAdmin || !n.adminOnly)
  const current = visibleItems.find((n) => location.pathname.startsWith(n.to))

  return (
    <div className="min-h-screen bg-vibe-dark">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-vibe-border bg-vibe-black p-4 lg:flex">
        <div className="mb-6 px-1">
          <Brand />
        </div>
        <NavList isAdmin={isAdmin} />
        <div className="mt-4 rounded-lg border border-vibe-border bg-vibe-card p-3">
          <div className="flex items-center gap-2.5">
            {user?.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                className="h-8 w-8 rounded-full"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-vibe-yellow text-xs font-bold text-black">
                {user?.name?.charAt(0).toUpperCase() ?? 'U'}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-vibe-text">
                {user?.name ?? 'User'}
              </p>
              <p className="truncate text-[11px] text-vibe-muted">
                {user?.username ? `@${user.username}` : user?.email ?? ''} · {user?.role ?? ''}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-vibe-border py-2 text-xs font-medium text-vibe-muted transition-colors hover:border-vibe-accent hover:text-vibe-accent"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-vibe-border bg-vibe-black/95 px-4 backdrop-blur lg:hidden">
        <Brand />
        <button
          onClick={() => setMenuOpen(true)}
          className="rounded-lg p-2 text-vibe-yellow hover:bg-vibe-yellow/10"
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>
      </header>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="animate-fade-in absolute inset-y-0 left-0 flex w-72 flex-col border-r border-vibe-border bg-vibe-black p-4">
            <div className="mb-6 flex items-center justify-between">
              <Brand />
              <button
                onClick={() => setMenuOpen(false)}
                className="rounded-lg p-1.5 text-vibe-muted hover:bg-white/10 hover:text-vibe-text"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavList isAdmin={isAdmin} onNavigate={() => setMenuOpen(false)} />
            <div className="mt-4 border-t border-vibe-border pt-4">
              <p className="truncate text-xs font-medium text-vibe-text">
                {user?.name ?? 'User'}
              </p>
              <p className="truncate text-[11px] text-vibe-muted">
                {user?.username ? `@${user.username}` : user?.email ?? ''} · {user?.role ?? ''}
              </p>
              <button
                onClick={logout}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-vibe-border py-2 text-xs font-medium text-vibe-muted hover:border-vibe-accent hover:text-vibe-accent"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="lg:pl-64">
        <div className="hidden border-b border-vibe-border bg-vibe-black/60 px-6 py-3 lg:block">
          <p className="text-sm text-vibe-muted">
            {current?.label ?? 'Dashboard'}
          </p>
        </div>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
