import React, { useMemo, useState } from 'react'
import {
  Plus,
  Music2,
  Pencil,
  Trash2,
  Users,
  Clock,
  IndianRupee,
  CalendarDays,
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
import { usePrograms, useSettings } from '../lib/store'
import { formatCurrency, percent } from '../lib/utils'
import type { Program } from '../lib/types'

const emptyProgram: Omit<Program, 'id'> = {
  name: '',
  description: '',
  instructor: '',
  level: 'Beginner',
  schedule: '',
  duration: 60,
  fee: 2500,
  capacity: 20,
  enrolled: 0,
  status: 'active',
}

const Programs: React.FC = () => {
  const { items: programs, create, update, remove } = usePrograms()
  const { settings } = useSettings()
  const currency = settings?.currency ?? 'INR'

  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Program | null>(null)
  const [form, setForm] = useState<Omit<Program, 'id'>>(emptyProgram)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [toDelete, setToDelete] = useState<Program | null>(null)

  const filtered = useMemo(
    () =>
      programs.filter(
        (p) =>
          !query ||
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.instructor.toLowerCase().includes(query.toLowerCase()),
      ),
    [programs, query],
  )

  const openAdd = () => {
    setEditing(null)
    setForm(emptyProgram)
    setErrors({})
    setModalOpen(true)
  }
  const openEdit = (p: Program) => {
    setEditing(p)
    const { id: _id, ...rest } = p
    setForm(rest)
    setErrors({})
    setModalOpen(true)
  }

  const save = async () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Program name is required'
    if (!form.instructor.trim()) e.instructor = 'Instructor is required'
    setErrors(e)
    if (Object.keys(e).length) return
    try {
      if (editing) {
        await update(editing.id, form)
      } else {
        await create(form)
      }
      setModalOpen(false)
    } catch (err) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Could not save program'
      setErrors({ form: message })
    }
  }

  const set = <K extends keyof Omit<Program, 'id'>>(
    key: K,
    value: Omit<Program, 'id'>[K],
  ) => setForm((f) => ({ ...f, [key]: value }))

  const totalEnrolled = programs.reduce((s, p) => s + p.enrolled, 0)
  const totalCapacity = programs.reduce((s, p) => s + p.capacity, 0)

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Programs & Classes"
        subtitle="Create and manage dance programs, schedules and instructors."
        action={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Program
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Programs" value={programs.length} icon={<Music2 className="h-5 w-5" />} />
        <StatCard
          label="Active"
          value={programs.filter((p) => p.status === 'active').length}
          tone="success"
          icon={<Music2 className="h-5 w-5" />}
        />
        <StatCard label="Enrolled" value={totalEnrolled} tone="info" icon={<Users className="h-5 w-5" />} />
        <StatCard
          label="Capacity Used"
          value={`${percent(totalEnrolled, totalCapacity || 1)}%`}
          tone="yellow"
          icon={<Users className="h-5 w-5" />}
        />
      </div>

      <Card>
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search programs or instructors..."
          className="max-w-sm"
        />
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Music2 className="h-6 w-6" />}
            title="No programs found"
            message="Create your first dance program to get started."
            action={
              <Button onClick={openAdd}>
                <Plus className="h-4 w-4" /> Add Program
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => {
            const fill = percent(p.enrolled, p.capacity || 1)
            return (
              <Card key={p.id} className="flex flex-col">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-vibe-text">{p.name}</h3>
                    <p className="text-xs text-vibe-muted">by {p.instructor}</p>
                  </div>
                  <Badge tone={p.status === 'active' ? 'success' : 'neutral'}>
                    {p.status}
                  </Badge>
                </div>
                <Badge tone="yellow">{p.level}</Badge>
                <p className="mt-2 line-clamp-2 text-sm text-vibe-muted">{p.description}</p>

                <div className="mt-3 space-y-1.5 text-xs text-vibe-muted">
                  <p className="flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" /> {p.schedule || 'Schedule TBD'}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> {p.duration} mins
                  </p>
                  <p className="flex items-center gap-1.5">
                    <IndianRupee className="h-3.5 w-3.5" />
                    {formatCurrency(p.fee, currency)}/month
                  </p>
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-xs text-vibe-muted">
                    <span>Enrollment</span>
                    <span>
                      {p.enrolled}/{p.capacity}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-vibe-dark">
                    <div
                      className="h-full rounded-full bg-vibe-yellow"
                      style={{ width: `${Math.min(fill, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(p)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => setToDelete(p)}>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Program' : 'Add Program'}
        wide
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>{editing ? 'Save Changes' : 'Add Program'}</Button>
          </>
        }
      >
        {errors.form && (
          <div className="mb-4 rounded-lg border border-vibe-accent/40 bg-vibe-accent/10 px-3 py-2 text-sm text-vibe-accent">
            {errors.form}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Program Name" required error={errors.name} className="sm:col-span-2">
            <Input
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="e.g. Hip Hop"
            />
          </Field>
          <Field label="Instructor" required error={errors.instructor}>
            <Input
              value={form.instructor}
              onChange={(e) => set('instructor', e.target.value)}
            />
          </Field>
          <Field label="Level">
            <Select
              value={form.level}
              onChange={(e) => set('level', e.target.value as Program['level'])}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
              <option>All Levels</option>
            </Select>
          </Field>
          <Field label="Schedule" className="sm:col-span-2">
            <Input
              value={form.schedule}
              onChange={(e) => set('schedule', e.target.value)}
              placeholder="Mon, Wed, Fri - 6:00 PM"
            />
          </Field>
          <Field label="Duration (mins)">
            <Input
              type="number"
              value={form.duration}
              onChange={(e) => set('duration', Number(e.target.value))}
            />
          </Field>
          <Field label="Monthly Fee">
            <Input
              type="number"
              value={form.fee}
              onChange={(e) => set('fee', Number(e.target.value))}
            />
          </Field>
          <Field label="Capacity">
            <Input
              type="number"
              value={form.capacity}
              onChange={(e) => set('capacity', Number(e.target.value))}
            />
          </Field>
          <Field label="Enrolled">
            <Input
              type="number"
              value={form.enrolled}
              onChange={(e) => set('enrolled', Number(e.target.value))}
            />
          </Field>
          <Field label="Status">
            <Select
              value={form.status}
              onChange={(e) => set('status', e.target.value as Program['status'])}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <Textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete Program"
        footer={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                if (toDelete) {
                  await remove(toDelete.id)
                  setToDelete(null)
                }
              }}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-vibe-muted">
          Delete <span className="font-semibold text-vibe-text">{toDelete?.name}</span>? This
          cannot be undone.
        </p>
      </Modal>
    </div>
  )
}

export default Programs
