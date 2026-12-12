import React, { useEffect, useState } from 'react'
import {
  Settings as SettingsIcon,
  Save,
  Building2,
  Shield,
  Download,
  CheckCircle2,
  Database,
  Loader2,
  UserPlus,
  Trash2,
} from 'lucide-react'
import {
  Card,
  Button,
  Field,
  Input,
  Select,
  PageHeader,
  Badge,
} from '../components/ui'
import { useSettings } from '../lib/store'
import { api, apiErrorMessage } from '../lib/api'
import { seedSettings } from '../lib/seed'
import type { StudioSettings } from '../lib/types'

type AppUser = {
  id: string
  name: string
  username: string
  email: string
  role: 'admin' | 'staff'
}

const Settings: React.FC = () => {
  const { settings, loading, save } = useSettings()
  const [form, setForm] = useState<StudioSettings | null>(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // user accounts
  const [users, setUsers] = useState<AppUser[]>([])
  const [usersLoading, setUsersLoading] = useState(true)
  const [userForm, setUserForm] = useState({ name: '', username: '', password: '', role: 'staff' as 'admin' | 'staff' })
  const [userError, setUserError] = useState('')
  const [userBusy, setUserBusy] = useState(false)

  const loadUsers = async () => {
    setUsersLoading(true)
    try {
      const { data } = await api.get<AppUser[]>('/auth/users')
      setUsers(data)
    } catch (e) {
      setUserError(apiErrorMessage(e))
    } finally {
      setUsersLoading(false)
    }
  }

  useEffect(() => { loadUsers() }, [])

  const createUser = async () => {
    setUserError('')
    if (!userForm.name || !userForm.username || !userForm.password) {
      setUserError('Name, username and password are required')
      return
    }
    if (userForm.password.length < 6) {
      setUserError('Password must be at least 6 characters')
      return
    }
    setUserBusy(true)
    try {
      const { data } = await api.post<AppUser>('/auth/users', userForm)
      setUsers((prev) => [data, ...prev])
      setUserForm({ name: '', username: '', password: '', role: 'staff' })
    } catch (e) {
      setUserError(apiErrorMessage(e))
    } finally {
      setUserBusy(false)
    }
  }

  const removeUser = async (id: string) => {
    if (!confirm('Remove this user?')) return
    try {
      await api.delete(`/auth/users/${id}`)
      setUsers((prev) => prev.filter((u) => u.id !== id))
    } catch (e) {
      setUserError(apiErrorMessage(e))
    }
  }

  useEffect(() => {
    if (settings) setForm(settings)
  }, [settings])

  if (loading || !form) {
    return (
      <div className="flex items-center justify-center py-20 text-vibe-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-vibe-yellow" />
        Loading settings…
      </div>
    )
  }

  const dirty = JSON.stringify(form) !== JSON.stringify(settings)

  const set = <K extends keyof StudioSettings>(
    key: K,
    value: StudioSettings[K],
  ) => setForm((f) => (f ? { ...f, [key]: value } : f))

  const handleSave = async () => {
    setBusy(true)
    setError('')
    try {
      await save(form)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (e) {
      setError(apiErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const exportData = async () => {
    setError('')
    try {
      const [students, programs, payments, staff, attendance] =
        await Promise.all([
          api.get('/students'),
          api.get('/programs'),
          api.get('/payments'),
          api.get('/staff'),
          api.get('/attendance'),
        ])
      const data = {
        exportedAt: new Date().toISOString(),
        settings: form,
        students: students.data,
        programs: programs.data,
        payments: payments.data,
        staff: staff.data,
        attendance: attendance.data,
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'san-vibe-on-backup.json'
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      setError(apiErrorMessage(e))
    }
  }

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Configure your studio profile and application preferences."
        action={
          <Button onClick={handleSave} disabled={busy || (!dirty && !saved)}>
            {saved ? (
              <>
                <CheckCircle2 className="h-4 w-4" /> Saved
              </>
            ) : busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> Save Changes
              </>
            )}
          </Button>
        }
      />

      {error && (
        <div className="rounded-lg border border-vibe-accent/40 bg-vibe-accent/10 px-3 py-2 text-sm text-vibe-accent">
          {error}
        </div>
      )}

      <Card>
        <div className="mb-4 flex items-center gap-2 border-b border-vibe-border pb-3">
          <Building2 className="h-4 w-4 text-vibe-yellow" />
          <h2 className="text-base font-semibold text-vibe-text">Studio Information</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Studio Name">
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Tagline">
            <Input value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
          </Field>
          <Field label="Email">
            <Input
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
            />
          </Field>
          <Field label="Phone">
            <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </Field>
          <Field label="Address" className="sm:col-span-2">
            <Input value={form.address} onChange={(e) => set('address', e.target.value)} />
          </Field>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-2 border-b border-vibe-border pb-3">
          <SettingsIcon className="h-4 w-4 text-vibe-yellow" />
          <h2 className="text-base font-semibold text-vibe-text">Preferences</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Currency">
            <Select value={form.currency} onChange={(e) => set('currency', e.target.value)}>
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </Select>
          </Field>
          <Field label="Low Attendance Threshold (%)">
            <Input
              type="number"
              value={form.lowAttendanceThreshold}
              onChange={(e) => set('lowAttendanceThreshold', Number(e.target.value))}
            />
          </Field>
          <Field label="Late Fee">
            <Input
              type="number"
              value={form.lateFee}
              onChange={(e) => set('lateFee', Number(e.target.value))}
            />
          </Field>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-2 border-b border-vibe-border pb-3">
          <Shield className="h-4 w-4 text-vibe-yellow" />
          <h2 className="text-base font-semibold text-vibe-text">Data & Security</h2>
        </div>
        <p className="mb-4 text-sm text-vibe-muted">
          Your studio data is stored securely in MongoDB. Export a JSON backup at any time.
          To reseed the database, run <code className="text-vibe-yellow">npm run seed</code>{' '}
          inside the <code className="text-vibe-yellow">server</code> folder.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={exportData}>
            <Download className="h-4 w-4" /> Export Data
          </Button>
          <Button variant="secondary" onClick={() => setForm(seedSettings)}>
            <Database className="h-4 w-4" /> Restore Defaults
          </Button>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-2 border-b border-vibe-border pb-3">
          <UserPlus className="h-4 w-4 text-vibe-yellow" />
          <h2 className="text-base font-semibold text-vibe-text">User Accounts (Admin / Staff)</h2>
        </div>
        <p className="mb-4 text-sm text-vibe-muted">
          Create login credentials for staff. Staff can use the app and record payments, but cannot access Settings, Staff management, Reports, or studio-wide revenue.
        </p>
        {userError && (
          <div className="mb-3 rounded-lg border border-vibe-accent/40 bg-vibe-accent/10 px-3 py-2 text-sm text-vibe-accent">
            {userError}
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name"><Input value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} placeholder="Full name" /></Field>
          <Field label="Username"><Input value={userForm.username} onChange={(e) => setUserForm({ ...userForm, username: e.target.value })} placeholder="e.g. staff1" autoCapitalize="none" /></Field>
          <Field label="Password"><Input type="password" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} placeholder="Min 6 characters" /></Field>
          <Field label="Role">
            <Select value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value as 'admin' | 'staff' })}>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </Select>
          </Field>
        </div>
        <div className="mt-4">
          <Button onClick={createUser} disabled={userBusy}>
            {userBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            Create User
          </Button>
        </div>

        <div className="mt-5 space-y-2">
          {usersLoading ? (
            <p className="text-sm text-vibe-muted">Loading users…</p>
          ) : users.length === 0 ? (
            <p className="text-sm text-vibe-muted">No users yet.</p>
          ) : (
            users.map((u) => (
              <div key={u.id} className="flex items-center justify-between gap-3 rounded-lg border border-vibe-border bg-vibe-dark px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-vibe-text">{u.name} <span className="text-vibe-muted">@{u.username || '—'}</span></p>
                  <p className="text-xs text-vibe-muted">{u.email || 'No email'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={u.role === 'admin' ? 'warning' : 'neutral'}>{u.role}</Badge>
                  <button onClick={() => removeUser(u.id)} className="rounded-lg p-1.5 text-vibe-muted hover:bg-vibe-accent/15 hover:text-vibe-accent" aria-label="Delete user">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      <div className="pb-6 text-center text-xs text-vibe-muted">
        San Vibe On Studio Manager · v1.0 · 2026
      </div>
    </div>
  )
}

export default Settings
