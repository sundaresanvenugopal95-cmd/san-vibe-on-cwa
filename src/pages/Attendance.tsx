import React, { useMemo, useState } from 'react'
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Trash2,
  UserCheck,
} from 'lucide-react'
import {
  Card,
  Button,
  Badge,
  PageHeader,
  StatCard,
  Select,
  Input,
  EmptyState,
} from '../components/ui'
import { useAttendance, useStudents } from '../lib/store'
import { formatDate, todayISO, percent } from '../lib/utils'

type MarkStatus = 'present' | 'absent' | 'late'

const Attendance: React.FC = () => {
  const { items: attendance, mark: markApi, remove } = useAttendance()
  const { items: students } = useStudents()

  const [date, setDate] = useState(todayISO())
  const [programFilter, setProgramFilter] = useState('all')
  const [tab, setTab] = useState<'mark' | 'history'>('mark')

  const activeStudents = students.filter((s) => s.status === 'active')
  const programs = Array.from(new Set(students.map((s) => s.program).filter(Boolean)))

  const roster = useMemo(
    () =>
      activeStudents.filter(
        (s) => programFilter === 'all' || s.program === programFilter,
      ),
    [activeStudents, programFilter],
  )

  const recordsForDate = attendance.filter((a) => a.date === date)
  const recordFor = (studentId: string) =>
    recordsForDate.find((r) => r.studentId === studentId)

  const mark = (
    studentId: string,
    studentName: string,
    program: string,
    status: MarkStatus,
  ) => markApi({ studentId, studentName, program, date, status })

  const markAll = async (status: MarkStatus) => {
    for (const s of roster) {
      await markApi({
        studentId: s.id,
        studentName: s.fullName,
        program: s.program,
        date,
        status,
      })
    }
  }

  const present = recordsForDate.filter((r) => r.status === 'present').length
  const late = recordsForDate.filter((r) => r.status === 'late').length
  const absent = recordsForDate.filter((r) => r.status === 'absent').length
  const rate = percent(present + late, roster.length || 1)

  const history = [...attendance]
    .sort((a, b) => b.date.localeCompare(a.date) || a.studentName.localeCompare(b.studentName))
    .slice(0, 60)

  const statusTone = (s: MarkStatus) =>
    s === 'present' ? 'success' : s === 'late' ? 'warning' : 'danger'

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Attendance"
        subtitle="Mark daily attendance and review history."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Present" value={present} tone="success" icon={<CheckCircle2 className="h-5 w-5" />} />
        <StatCard label="Late" value={late} tone="yellow" icon={<Clock className="h-5 w-5" />} />
        <StatCard label="Absent" value={absent} tone="danger" icon={<XCircle className="h-5 w-5" />} />
        <StatCard label="Rate" value={`${rate}%`} tone="info" icon={<CalendarCheck className="h-5 w-5" />} />
      </div>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1.5 block text-sm font-medium text-vibe-text">Date</label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="flex-1">
          <label className="mb-1.5 block text-sm font-medium text-vibe-text">Program</label>
          <Select value={programFilter} onChange={(e) => setProgramFilter(e.target.value)}>
            <option value="all">All programs</option>
            {programs.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant={tab === 'mark' ? 'primary' : 'secondary'} onClick={() => setTab('mark')}>
            Mark
          </Button>
          <Button variant={tab === 'history' ? 'primary' : 'secondary'} onClick={() => setTab('history')}>
            History
          </Button>
        </div>
      </Card>

      {tab === 'mark' ? (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm text-vibe-muted">
              <Users className="h-4 w-4" />
              {roster.length} students · {formatDate(date)}
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => markAll('present')}>
                <UserCheck className="h-4 w-4" /> Mark all present
              </Button>
            </div>
          </div>

          {roster.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No students to mark"
              message="Add active students or change the program filter."
            />
          ) : (
            <div className="space-y-2">
              {roster.map((s) => {
                const rec = recordFor(s.id)
                return (
                  <div
                    key={s.id}
                    className="flex flex-col gap-2 rounded-lg border border-vibe-border bg-vibe-dark px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-vibe-text">
                        {s.fullName}
                      </p>
                      <p className="text-xs text-vibe-muted">{s.program || 'No program'}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {rec && (
                        <Badge tone={statusTone(rec.status)}>{rec.status}</Badge>
                      )}
                      <div className="ml-auto flex gap-1.5">
                        <Button
                          size="sm"
                          variant={rec?.status === 'present' ? 'primary' : 'secondary'}
                          onClick={() => mark(s.id, s.fullName, s.program, 'present')}
                        >
                          Present
                        </Button>
                        <Button
                          size="sm"
                          variant={rec?.status === 'late' ? 'primary' : 'secondary'}
                          onClick={() => mark(s.id, s.fullName, s.program, 'late')}
                        >
                          Late
                        </Button>
                        <Button
                          size="sm"
                          variant={rec?.status === 'absent' ? 'primary' : 'secondary'}
                          onClick={() => mark(s.id, s.fullName, s.program, 'absent')}
                        >
                          Absent
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="border-b border-vibe-border px-4 py-3">
            <h2 className="text-sm font-semibold text-vibe-text">Attendance History</h2>
          </div>
          {history.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck className="h-6 w-6" />}
              title="No records yet"
              message="Start marking attendance to see history here."
            />
          ) : (
            <div className="divide-y divide-vibe-border">
              {history.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-vibe-text">
                      {r.studentName}
                    </p>
                    <p className="text-xs text-vibe-muted">
                      {r.program} · {formatDate(r.date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={statusTone(r.status)}>{r.status}</Badge>
                    <button
                      onClick={() => remove(r.id)}
                      className="rounded-lg p-1.5 text-vibe-muted hover:bg-vibe-accent/15 hover:text-vibe-accent"
                      aria-label="Delete record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}

export default Attendance
