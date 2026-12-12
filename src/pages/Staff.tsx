import React, { useMemo, useState } from 'react'
import {
  Plus,
  UserCog,
  Pencil,
  Trash2,
  Mail,
  Phone,
  ShieldCheck,
  Search,
} from 'lucide-react'
import {
  Card,
  Button,
  Badge,
  Modal,
  Field,
  Input,
  Select,
  PageHeader,
  StatCard,
  EmptyState,
} from '../components/ui'
import { useStaff } from '../lib/store'
import { formatDate, todayISO } from '../lib/utils'
import type { Staff as StaffType } from '../lib/types'

const emptyStaff = (): Omit<StaffType, 'id'> => ({
  name: '',
  email: '',
  phone: '',
  role: 'Staff',
  status: 'active',
  joinedDate: todayISO(),
})

const roleTone = (r: StaffType['role']) =>
  r === 'Admin' ? 'yellow' : r === 'Instructor' ? 'info' : 'neutral'

const Staff: React.FC = () => {
  const { items: staff, create, update, remove } = useStaff()

  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<StaffType | null>(null)
  const [form, setForm] = useState<Omit<StaffType, 'id'>>(emptyStaff())
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [toDelete, setToDelete] = useState<StaffType | null>(null)

  const filtered = useMemo(
    () =>
      staff.filter(
        (s) =>
          !query ||
          s.name.toLowerCase().includes(query.toLowerCase()) ||
          s.email.toLowerCase().includes(query.toLowerCase()),
      ),
    [staff, query],
  )

  const openAdd = () => {
    setEditing(null)
    setForm(emptyStaff())
    setErrors({})
    setModalOpen(true)
  }
  const openEdit = (s: StaffType) => {
    setEditing(s)
    const { id: _id, ...rest } = s
    setForm(rest)
    setErrors({})
    setModalOpen(true)
  }

  const save = async () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email'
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
          ?.message || 'Could not save member'
      setErrors({ form: message })
    }
  }

  const set = <K extends keyof Omit<StaffType, 'id'>>(
    key: K,
    value: Omit<StaffType, 'id'>[K],
  ) => setForm((f) => ({ ...f, [key]: value }))

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Staff & Members"
        subtitle="Manage studio team accounts and permissions."
        action={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Member
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Team Size" value={staff.length} icon={<UserCog className="h-5 w-5" />} />
        <StatCard
          label="Admins"
          value={staff.filter((s) => s.role === 'Admin').length}
          tone="yellow"
          icon={<ShieldCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Instructors"
          value={staff.filter((s) => s.role === 'Instructor').length}
          tone="info"
          icon={<UserCog className="h-5 w-5" />}
        />
        <StatCard
          label="Active"
          value={staff.filter((s) => s.status === 'active').length}
          tone="success"
          icon={<UserCog className="h-5 w-5" />}
        />
      </div>

      <Card>
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vibe-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-lg border border-vibe-border bg-vibe-dark py-2.5 pl-9 pr-3 text-sm text-vibe-text placeholder:text-vibe-muted/60 focus:border-vibe-yellow focus:outline-none"
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<UserCog className="h-6 w-6" />}
            title="No team members"
            message="Add staff to help manage the studio."
            action={
              <Button onClick={openAdd}>
                <Plus className="h-4 w-4" /> Add Member
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => (
            <Card key={s.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-vibe-yellow text-sm font-bold text-black">
                    {s.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-vibe-text">{s.name}</p>
                    <p className="text-xs text-vibe-muted">Joined {formatDate(s.joinedDate)}</p>
                  </div>
                </div>
                <Badge tone={s.status === 'active' ? 'success' : 'neutral'}>
                  {s.status}
                </Badge>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge tone={roleTone(s.role)}>{s.role}</Badge>
              </div>
              <div className="mt-3 space-y-1.5 text-xs text-vibe-muted">
                <p className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> {s.email}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> {s.phone || '—'}
                </p>
              </div>
              <div className="mt-3 flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => openEdit(s)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => setToDelete(s)}>
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Member' : 'Add Member'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>{editing ? 'Save Changes' : 'Add Member'}</Button>
          </>
        }
      >
        {errors.form && (
          <div className="mb-4 rounded-lg border border-vibe-accent/40 bg-vibe-accent/10 px-3 py-2 text-sm text-vibe-accent">
            {errors.form}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full Name" required error={errors.name} className="sm:col-span-2">
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Email" required error={errors.email} className="sm:col-span-2">
            <Input
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
            />
          </Field>
          <Field label="Phone">
            <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </Field>
          <Field label="Role">
            <Select
              value={form.role}
              onChange={(e) => set('role', e.target.value as StaffType['role'])}
            >
              <option>Admin</option>
              <option>Staff</option>
              <option>Instructor</option>
            </Select>
          </Field>
          <Field label="Joining Date">
            <Input
              type="date"
              value={form.joinedDate}
              onChange={(e) => set('joinedDate', e.target.value)}
            />
          </Field>
          <Field label="Status">
            <Select
              value={form.status}
              onChange={(e) => set('status', e.target.value as StaffType['status'])}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </Field>
        </div>
      </Modal>

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Remove Member"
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
              <Trash2 className="h-4 w-4" /> Remove
            </Button>
          </>
        }
      >
        <p className="text-sm text-vibe-muted">
          Remove <span className="font-semibold text-vibe-text">{toDelete?.name}</span> from
          the team?
        </p>
      </Modal>
    </div>
  )
}

export default Staff
