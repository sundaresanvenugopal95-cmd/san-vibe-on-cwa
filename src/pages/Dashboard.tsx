import React from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  Wallet,
  CalendarCheck,
  TrendingUp,
  UserPlus,
  PlusCircle,
  ClipboardList,
  ArrowRight,
} from 'lucide-react'
import { Card, StatCard, Badge, Button } from '../components/ui'
import { useStudents, usePayments, useAttendance, usePrograms, useSettings } from '../lib/store'
import { useAuth } from '../auth/AuthContext'
import { formatCurrency, formatDate, percent, todayISO } from '../lib/utils'

const Dashboard: React.FC = () => {
  const { items: students } = useStudents()
  const { items: payments } = usePayments()
  const { items: attendance } = useAttendance()
  const { items: programs } = usePrograms()
  const { settings } = useSettings()
  const { isAdmin } = useAuth()

  const currency = settings?.currency ?? 'INR'
  const studioName = settings?.name ?? 'San Vibe On Dance Studio'
  const tagline = settings?.tagline ?? 'Feel the rhythm, live the vibe'

  const activeStudents = students.filter((s) => s.status === 'active').length
  const revenue = payments
    .filter((p) => p.status === 'paid' || p.status === 'partial')
    .reduce((sum, p) => sum + (p.status === 'partial' ? p.amount / 2 : p.amount), 0)
  const pendingCount = payments.filter((p) => p.status !== 'paid').length

  const today = todayISO()
  const todaysRecords = attendance.filter((a) => a.date === today)
  const presentToday = todaysRecords.filter((a) => a.status === 'present').length
  const attendanceRate = percent(presentToday, todaysRecords.length || 1)

  const recentPayments = [...payments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  const quickActions = [
    { label: 'Add Student', to: '/students', icon: UserPlus },
    { label: 'Record Payment', to: '/payments', icon: PlusCircle },
    { label: 'Mark Attendance', to: '/attendance', icon: ClipboardList },
    { label: 'View Reports', to: '/reports', icon: TrendingUp },
  ]

  return (
    <div className="animate-fade-in space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl border border-vibe-border bg-gradient-to-br from-vibe-card via-vibe-card to-vibe-black p-6">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-vibe-yellow/10 blur-2xl" />
        <p className="text-sm text-vibe-yellow">{tagline}</p>
        <h1 className="mt-1 text-2xl font-bold text-vibe-text sm:text-3xl">
          Welcome back 👋
        </h1>
        <p className="mt-1 max-w-md text-sm text-vibe-muted">
          Here's what's happening at {studioName} today.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Students"
          value={students.length}
          hint={`${activeStudents} active`}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label={isAdmin ? 'Revenue' : 'My Collections'}
          value={formatCurrency(revenue, currency)}
          hint={isAdmin ? 'Collected to date' : 'Payments you recorded'}
          tone="success"
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatCard
          label={isAdmin ? 'Pending Payments' : 'My Pending'}
          value={pendingCount}
          hint={isAdmin ? 'Need follow-up' : 'On your payments'}
          tone="danger"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatCard
          label="Attendance Today"
          value={`${attendanceRate}%`}
          hint={`${presentToday}/${todaysRecords.length || 0} present`}
          tone="info"
          icon={<CalendarCheck className="h-5 w-5" />}
        />
      </div>

      {/* Quick actions */}
      <Card>
        <h2 className="mb-3 text-base font-semibold text-vibe-text">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {quickActions.map((a) => (
            <Link
              key={a.label}
              to={a.to}
              className="flex flex-col items-center gap-2 rounded-lg border border-vibe-border bg-vibe-dark p-3 text-center transition-colors hover:border-vibe-yellow hover:bg-vibe-yellow/5"
            >
              <a.icon className="h-5 w-5 text-vibe-yellow" />
              <span className="text-xs font-medium text-vibe-text">{a.label}</span>
            </Link>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent payments */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-vibe-text">
              {isAdmin ? 'Recent Payments' : 'My Recent Payments'}
            </h2>
            <Link
              to="/payments"
              className="flex items-center gap-1 text-xs font-medium text-vibe-yellow hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2">
            {recentPayments.length === 0 && (
              <p className="py-6 text-center text-sm text-vibe-muted">No payments yet.</p>
            )}
            {recentPayments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-lg border border-vibe-border bg-vibe-dark px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-vibe-text">
                    {p.studentName}
                  </p>
                  <p className="text-xs text-vibe-muted">{formatDate(p.date)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-vibe-text">
                    {formatCurrency(p.amount, currency)}
                  </span>
                  <Badge
                    tone={
                      p.status === 'paid'
                        ? 'success'
                        : p.status === 'partial'
                          ? 'warning'
                          : 'danger'
                    }
                  >
                    {p.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Program enrollment */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-vibe-text">Program Enrollment</h2>
            <Link
              to="/programs"
              className="flex items-center gap-1 text-xs font-medium text-vibe-yellow hover:underline"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-4">
            {programs.slice(0, 4).map((p) => {
              const fill = percent(p.enrolled, p.capacity)
              return (
                <div key={p.id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-vibe-text">{p.name}</span>
                    <span className="text-xs text-vibe-muted">
                      {p.enrolled}/{p.capacity}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-vibe-dark">
                    <div
                      className="h-full rounded-full bg-vibe-yellow transition-all"
                      style={{ width: `${Math.min(fill, 100)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
          <Link to="/students" className="mt-4 block">
            <Button variant="secondary" size="sm" className="w-full">
              <UserPlus className="h-4 w-4" /> Add a student
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
