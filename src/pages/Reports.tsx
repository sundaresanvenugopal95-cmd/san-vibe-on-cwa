import React from 'react'
import {
  BarChart3,
  Wallet,
  Users,
  CalendarCheck,
  TrendingUp,
  PieChart,
} from 'lucide-react'
import { Card, PageHeader, StatCard, Badge } from '../components/ui'
import {
  usePayments,
  useStudents,
  usePrograms,
  useAttendance,
  useSettings,
} from '../lib/store'
import { formatCurrency, percent } from '../lib/utils'

const Reports: React.FC = () => {
  const { items: payments } = usePayments()
  const { items: students } = useStudents()
  const { items: programs } = usePrograms()
  const { items: attendance } = useAttendance()
  const { settings } = useSettings()
  const currency = settings?.currency ?? 'INR'

  const collected = payments
    .filter((p) => p.status === 'paid' || p.status === 'partial')
    .reduce((s, p) => s + (p.status === 'partial' ? p.amount / 2 : p.amount), 0)
  const pending = payments
    .filter((p) => p.status !== 'paid')
    .reduce((s, p) => s + p.amount, 0)

  // Revenue by method
  const methods = ['Cash', 'UPI', 'Card', 'Bank Transfer'] as const
  const byMethod = methods.map((m) => ({
    label: m,
    value: payments
      .filter((p) => p.method === m && p.status !== 'pending')
      .reduce((s, p) => s + p.amount, 0),
  }))
  const methodTotal = byMethod.reduce((s, m) => s + m.value, 0) || 1

  // Attendance breakdown
  const present = attendance.filter((a) => a.status === 'present').length
  const late = attendance.filter((a) => a.status === 'late').length
  const absent = attendance.filter((a) => a.status === 'absent').length
  const attTotal = attendance.length || 1

  // Enrollment by program
  const enrollment = programs
    .map((p) => ({ label: p.name, value: p.enrolled, capacity: p.capacity }))
    .sort((a, b) => b.value - a.value)
  const maxEnrolled = Math.max(...enrollment.map((e) => e.value), 1)

  // Top students by attendance %
  const topStudents = [...students]
    .map((s) => ({
      name: s.fullName,
      rate: percent(s.attendanceCount, s.totalClasses || 1),
    }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 5)

  const attTone = (rate: number) =>
    rate >= 80 ? 'success' : rate >= 60 ? 'warning' : 'danger'

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="A snapshot of revenue, attendance and enrollment."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatCurrency(collected, currency)}
          tone="success"
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatCard
          label="Outstanding"
          value={formatCurrency(pending, currency)}
          tone="danger"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatCard
          label="Avg. Attendance"
          value={`${percent(present + late, attTotal)}%`}
          tone="info"
          icon={<CalendarCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Total Students"
          value={students.length}
          icon={<Users className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Revenue by method */}
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <PieChart className="h-4 w-4 text-vibe-yellow" />
            <h2 className="text-base font-semibold text-vibe-text">Revenue by Method</h2>
          </div>
          <div className="space-y-4">
            {byMethod.map((m) => {
              const fill = percent(m.value, methodTotal)
              return (
                <div key={m.label}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-vibe-text">{m.label}</span>
                    <span className="text-vibe-muted">
                      {formatCurrency(m.value, currency)}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-vibe-dark">
                    <div
                      className="h-full rounded-full bg-vibe-yellow"
                      style={{ width: `${fill}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Attendance breakdown */}
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <CalendarCheck className="h-4 w-4 text-vibe-yellow" />
            <h2 className="text-base font-semibold text-vibe-text">Attendance Breakdown</h2>
          </div>
          <div className="space-y-4">
            <Meter label="Present" value={present} total={attTotal} tone="bg-vibe-success" />
            <Meter label="Late" value={late} total={attTotal} tone="bg-vibe-warning" />
            <Meter label="Absent" value={absent} total={attTotal} tone="bg-vibe-accent" />
          </div>
        </Card>

        {/* Enrollment by program */}
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-vibe-yellow" />
            <h2 className="text-base font-semibold text-vibe-text">Enrollment by Program</h2>
          </div>
          <div className="space-y-4">
            {enrollment.map((e) => (
              <div key={e.label}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-vibe-text">{e.label}</span>
                  <span className="text-vibe-muted">
                    {e.value}/{e.capacity}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-vibe-dark">
                  <div
                    className="h-full rounded-full bg-vibe-info"
                    style={{ width: `${percent(e.value, maxEnrolled)}%` }}
                  />
                </div>
              </div>
            ))}
            {enrollment.length === 0 && (
              <p className="text-sm text-vibe-muted">No programs yet.</p>
            )}
          </div>
        </Card>

        {/* Top students */}
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-4 w-4 text-vibe-yellow" />
            <h2 className="text-base font-semibold text-vibe-text">Top Attendance</h2>
          </div>
          <div className="space-y-2">
            {topStudents.map((s, i) => (
              <div
                key={s.name}
                className="flex items-center justify-between rounded-lg border border-vibe-border bg-vibe-dark px-3 py-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-vibe-yellow/15 text-xs font-bold text-vibe-yellow">
                    {i + 1}
                  </span>
                  <span className="text-sm text-vibe-text">{s.name}</span>
                </div>
                <Badge tone={attTone(s.rate)}>{s.rate}%</Badge>
              </div>
            ))}
            {topStudents.length === 0 && (
              <p className="text-sm text-vibe-muted">No students yet.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

const Meter: React.FC<{
  label: string
  value: number
  total: number
  tone: string
}> = ({ label, value, total, tone }) => (
  <div>
    <div className="mb-1 flex justify-between text-sm">
      <span className="text-vibe-text">{label}</span>
      <span className="text-vibe-muted">
        {value} ({percent(value, total)}%)
      </span>
    </div>
    <div className="h-2.5 overflow-hidden rounded-full bg-vibe-dark">
      <div
        className={`h-full rounded-full ${tone}`}
        style={{ width: `${percent(value, total)}%` }}
      />
    </div>
  </div>
)

export default Reports
