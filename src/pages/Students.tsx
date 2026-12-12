import React, { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  Phone,
  MapPin,
  Filter,
} from 'lucide-react'
import {
  Card,
  Button,
  Badge,
  Modal,
  Field,
  Input,
  Select,
  Textarea,
  PageHeader,
  StatCard,
  EmptyState,
} from '../components/ui'
import { useStudents, usePrograms, useSettings } from '../lib/store'
import { formatCurrency, formatDate, todayISO, percent } from '../lib/utils'
import type { Student } from '../lib/types'

const emptyStudent: Omit<Student, 'id'> = {
  fullName: '',
  age: 15,
  gender: 'Male',
  contactNumber: '',
  parentContact: '',
  address: '',
  program: '',
  classes: [],
  trainingType: 'Group',
  joiningDate: todayISO(),
  monthlyFee: 2000,
  status: 'active',
  attendanceCount: 0,
  totalClasses: 0,
  notes: '',
}

const Students: React.FC = () => {
  const { items: students, create, update, remove } = useStudents()
  const { items: programs } = usePrograms()
  const { settings } = useSettings()
  const currency = settings?.currency ?? 'INR'

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [programFilter, setProgramFilter] = useState('all')

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)
  const [form, setForm] = useState<Omit<Student, 'id'>>(emptyStudent)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [viewing, setViewing] = useState<Student | null>(null)
  const [toDelete, setToDelete] = useState<Student | null>(null)

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const q = query.toLowerCase()
      const matchesQuery =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.contactNumber.includes(q) ||
        s.program.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter
      const matchesProgram = programFilter === 'all' || s.program === programFilter
      return matchesQuery && matchesStatus && matchesProgram
    })
  }, [students, query, statusFilter, programFilter])

  const openAdd = () => {
    setEditing(null)
    setForm({ ...emptyStudent, joiningDate: todayISO() })
    setErrors({})
    setModalOpen(true)
  }

  const openEdit = (s: Student) => {
    setEditing(s)
    const { id: _id, ...rest } = s
    setForm(rest)
    setErrors({})
    setModalOpen(true)
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.fullName.trim()) e.fullName = 'Full name is required'
    if (!form.contactNumber.trim()) e.contactNumber = 'Contact number is required'
    if (!form.program) e.program = 'Select a program'
    if (form.age <= 0) e.age = 'Enter a valid age'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const save = async () => {
    if (!validate()) return
    try {
      if (editing) {
        await update(editing.id, form)
      } else {
        await create(form)
      }
      setModalOpen(false)
    } catch (e) {
      const message =
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Could not save student'
      setErrors({ form: message })
    }
  }

  const confirmDelete = async () => {
    if (toDelete) {
      await remove(toDelete.id)
      setToDelete(null)
    }
  }

  const set = <K extends keyof Omit<Student, 'id'>>(
    key: K,
    value: Omit<Student, 'id'>[K],
  ) => setForm((f) => ({ ...f, [key]: value }))

  const activeCount = students.filter((s) => s.status === 'active').length
  const avgAttendance =
    students.length === 0
      ? 0
      : Math.round(
          students.reduce(
            (sum, s) => sum + percent(s.attendanceCount, s.totalClasses || 1),
            0,
          ) / students.length,
        )

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Students"
        subtitle="Manage student profiles, programs and contact details."
        action={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Student
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Total" value={students.length} icon={<Users className="h-5 w-5" />} />
        <StatCard
          label="Active"
          value={activeCount}
          tone="success"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Inactive"
          value={students.length - activeCount}
          tone="danger"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Avg. Attendance"
          value={`${avgAttendance}%`}
          tone="info"
          icon={<Users className="h-5 w-5" />}
        />
      </div>

      {/* Filters */}
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vibe-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, phone or program..."
            className="w-full rounded-lg border border-vibe-border bg-vibe-dark py-2.5 pl-9 pr-3 text-sm text-vibe-text placeholder:text-vibe-muted/60 focus:border-vibe-yellow focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="hidden h-4 w-4 text-vibe-muted sm:block" />
          <Select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
            }
            className="w-auto"
          >
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
          <Select
            value={programFilter}
            onChange={(e) => setProgramFilter(e.target.value)}
            className="w-auto"
          >
            <option value="all">All programs</option>
            {programs.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No students found"
            message="Try adjusting your filters, or add a new student."
            action={
              <Button onClick={openAdd}>
                <Plus className="h-4 w-4" /> Add Student
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <Card className="hidden overflow-hidden p-0 lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-vibe-border text-xs uppercase tracking-wide text-vibe-muted">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Program</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Attendance</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vibe-border">
                {filtered.map((s) => (
                  <tr key={s.id} className="transition-colors hover:bg-vibe-yellow/5">
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setViewing(s)}
                        className="text-left font-medium text-vibe-text hover:text-vibe-yellow"
                      >
                        {s.fullName}
                      </button>
                      <p className="text-xs text-vibe-muted">
                        {s.age} yrs · {s.gender}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-vibe-muted">{s.program || '—'}</td>
                    <td className="px-4 py-3 text-vibe-muted">{s.contactNumber}</td>
                    <td className="px-4 py-3 text-vibe-text">
                      {formatCurrency(s.monthlyFee, currency)}
                    </td>
                    <td className="px-4 py-3 text-vibe-muted">
                      {percent(s.attendanceCount, s.totalClasses || 1)}%
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={s.status === 'active' ? 'success' : 'neutral'}>
                        {s.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEdit(s)}
                          className="rounded-lg p-1.5 text-vibe-muted hover:bg-vibe-yellow/10 hover:text-vibe-yellow"
                          aria-label="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setToDelete(s)}
                          className="rounded-lg p-1.5 text-vibe-muted hover:bg-vibe-accent/15 hover:text-vibe-accent"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Mobile cards */}
          <div className="grid gap-3 lg:hidden">
            {filtered.map((s) => (
              <Card key={s.id} className="animate-fade-in">
                <div className="flex items-start justify-between gap-2">
                  <button
                    onClick={() => setViewing(s)}
                    className="text-left"
                  >
                    <p className="font-semibold text-vibe-text">{s.fullName}</p>
                    <p className="text-xs text-vibe-muted">
                      {s.age} yrs · {s.gender} · {s.program || 'No program'}
                    </p>
                  </button>
                  <Badge tone={s.status === 'active' ? 'success' : 'neutral'}>
                    {s.status}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-vibe-muted">
                  <span className="flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> {s.contactNumber || '—'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />{' '}
                    {percent(s.attendanceCount, s.totalClasses || 1)}% attendance
                  </span>
                  <span className="flex items-center gap-1">
                    Fee {formatCurrency(s.monthlyFee, currency)}
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(s)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setToDelete(s)}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Student' : 'Add Student'}
        wide
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>{editing ? 'Save Changes' : 'Add Student'}</Button>
          </>
        }
      >
        {errors.form && (
          <div className="mb-4 rounded-lg border border-vibe-accent/40 bg-vibe-accent/10 px-3 py-2 text-sm text-vibe-accent">
            {errors.form}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full Name" required error={errors.fullName} className="sm:col-span-2">
            <Input
              value={form.fullName}
              onChange={(e) => set('fullName', e.target.value)}
              placeholder="e.g. Aarav Sharma"
            />
          </Field>
          <Field label="Age" required error={errors.age}>
            <Input
              type="number"
              value={form.age}
              onChange={(e) => set('age', Number(e.target.value))}
            />
          </Field>
          <Field label="Gender">
            <Select
              value={form.gender}
              onChange={(e) => set('gender', e.target.value as Student['gender'])}
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </Select>
          </Field>
          <Field label="Contact Number" required error={errors.contactNumber}>
            <Input
              value={form.contactNumber}
              onChange={(e) => set('contactNumber', e.target.value)}
              placeholder="10-digit number"
            />
          </Field>
          <Field label="Parent Contact">
            <Input
              value={form.parentContact}
              onChange={(e) => set('parentContact', e.target.value)}
            />
          </Field>
          <Field label="Program" required error={errors.program}>
            <Select value={form.program} onChange={(e) => set('program', e.target.value)}>
              <option value="">Select program</option>
              {programs.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Training Type">
            <Select
              value={form.trainingType}
              onChange={(e) =>
                set('trainingType', e.target.value as Student['trainingType'])
              }
            >
              <option>Group</option>
              <option>Private</option>
              <option>Online</option>
            </Select>
          </Field>
          <Field
            label="Classes"
            hint="Separate multiple classes with commas"
            className="sm:col-span-2"
          >
            <Input
              value={form.classes.join(', ')}
              onChange={(e) =>
                set(
                  'classes',
                  e.target.value
                    .split(',')
                    .map((c) => c.trim())
                    .filter(Boolean),
                )
              }
              placeholder="Hip Hop Basics, Freestyle"
            />
          </Field>
          <Field label="Joining Date">
            <Input
              type="date"
              value={form.joiningDate}
              onChange={(e) => set('joiningDate', e.target.value)}
            />
          </Field>
          <Field label="Monthly Fee">
            <Input
              type="number"
              value={form.monthlyFee}
              onChange={(e) => set('monthlyFee', Number(e.target.value))}
            />
          </Field>
          <Field label="Attendance Count">
            <Input
              type="number"
              value={form.attendanceCount}
              onChange={(e) => set('attendanceCount', Number(e.target.value))}
            />
          </Field>
          <Field label="Total Classes">
            <Input
              type="number"
              value={form.totalClasses}
              onChange={(e) => set('totalClasses', Number(e.target.value))}
            />
          </Field>
          <Field label="Status">
            <Select
              value={form.status}
              onChange={(e) => set('status', e.target.value as Student['status'])}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <Input
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
            />
          </Field>
          <Field label="Notes" className="sm:col-span-2">
            <Textarea
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="Any notes about the student..."
            />
          </Field>
        </div>
      </Modal>

      {/* View modal */}
      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.fullName ?? 'Student'}
        footer={
          <Button
            onClick={() => {
              if (viewing) {
                openEdit(viewing)
                setViewing(null)
              }
            }}
          >
            <Pencil className="h-4 w-4" /> Edit
          </Button>
        }
      >
        {viewing && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Badge tone={viewing.status === 'active' ? 'success' : 'neutral'}>
                {viewing.status}
              </Badge>
              <Badge tone="yellow">{viewing.trainingType}</Badge>
            </div>
            <Detail label="Program" value={viewing.program} />
            <Detail
              label="Classes"
              value={viewing.classes.length ? viewing.classes.join(', ') : '—'}
            />
            <Detail
              label="Age / Gender"
              value={`${viewing.age} yrs · ${viewing.gender}`}
            />
            <Detail
              label="Contact"
              value={
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> {viewing.contactNumber}
                </span>
              }
            />
            <Detail
              label="Parent Contact"
              value={viewing.parentContact || '—'}
            />
            <Detail
              label="Address"
              value={
                <span className="flex items-start gap-1.5">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {viewing.address || '—'}
                </span>
              }
            />
            <Detail label="Joining Date" value={formatDate(viewing.joiningDate)} />
            <Detail
              label="Monthly Fee"
              value={formatCurrency(viewing.monthlyFee, currency)}
            />
            <Detail
              label="Attendance"
              value={`${viewing.attendanceCount}/${viewing.totalClasses} · ${percent(
                viewing.attendanceCount,
                viewing.totalClasses || 1,
              )}%`}
            />
            {viewing.notes && <Detail label="Notes" value={viewing.notes} />}
          </div>
        )}
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete Student"
        footer={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-vibe-muted">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-vibe-text">{toDelete?.fullName}</span>? This
          action cannot be undone.
        </p>
      </Modal>
    </div>
  )
}

const Detail: React.FC<{ label: string; value: React.ReactNode }> = ({
  label,
  value,
}) => (
  <div className="flex items-start justify-between gap-4 border-b border-vibe-border pb-2.5 last:border-0">
    <span className="text-vibe-muted">{label}</span>
    <span className="text-right font-medium text-vibe-text">{value}</span>
  </div>
)

export default Students
