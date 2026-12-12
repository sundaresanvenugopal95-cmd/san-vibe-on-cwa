import type { ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { Layout } from './components/Layout'
import { useAuth } from './auth/AuthContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import Attendance from './pages/Attendance'
import Programs from './pages/Programs'
import Payments from './pages/Payments'
import Staff from './pages/Staff'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import { EmptyState } from './components/ui'

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-vibe-dark">
      <div className="flex flex-col items-center gap-3 text-vibe-muted">
        <Loader2 className="h-8 w-8 animate-spin text-vibe-yellow" />
        <p className="text-sm">Loading studio…</p>
      </div>
    </div>
  )
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <FullScreenLoader />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAdmin, loading } = useAuth()
  if (loading) return <FullScreenLoader />
  if (!isAdmin) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

function NotFound() {
  return (
    <EmptyState
      icon={<span className="text-2xl">💃</span>}
      title="Page not found"
      message="The page you're looking for doesn't exist."
    />
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/students" element={<Students />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/staff" element={<RequireAdmin><Staff /></RequireAdmin>} />
          <Route path="/reports" element={<RequireAdmin><Reports /></RequireAdmin>} />
          <Route path="/settings" element={<RequireAdmin><Settings /></RequireAdmin>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
