import React, { useMemo, useState } from 'react'
import {
  Plus,
  Wallet,
  Pencil,
  Trash2,
  Search,
  TrendingUp,
  Clock,
  CheckCircle2,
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
import { usePayments, useStudents, useSettings } from '../lib/store'
import { useAuth } from '../auth/AuthContext'
import { formatCurrency, formatDate, todayISO } from '../lib/utils'
import type { Payment } from '../lib/types'

type PaymentForm = Omit<Payment, 'id' | 'studentName'>

const emptyPayment = (): PaymentForm => ({
  studentId: '',
  amount: 0,
  method: 'Cash',
  date: todayISO(),
  status: 'paid',
  transactionId: '',
  notes: '',
})

const statusTone = (s: Payment['status']) =>
  s === 'paid' ? 'success' : s === 'partial' ? 'warning' : 'danger'

const Payments: React.FC = () => {
  const { items: payments, create, update, remove } = usePayments()
  const { items: students } = useStudents()
  const { settings } = useSettings()
  const { isAdmin } = useAuth()
  const currency = settings?.currency ?? 'INR'

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | Payment['status']>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Payment | null>(null)
  const [form, setForm] = useState<PaymentForm>(emptyPayment())
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [toDelete, setToDelete] = useState<Payment | null>(null)

  const filtered = useMemo(
    () =>
      payments.filter((p) => {
        const q = query.toLowerCase()
        const matchesQuery = !q || p.studentName.toLowerCase().includes(q)
        const matchesStatus = statusFilter === 'all' || p.status === statusFilter
        return matchesQuery && matchesStatus
      }),
    [payments, query, statusFilter],
  )

  const collected = payments
    .filter((p) => p.status === 'paid' || p.status === 'partial')
    .reduce((s, p) => s + (p.status === 'partial' ? p.amount / 2 : p.amount), 0)
  const pending = payments
    .filter((p) => p.status === 'pending')
    .reduce((s, p) => s + p.amount, 0)

  const openAdd = () => {
    setEditing(null)
    setForm(emptyPayment())
    setErrors({})
    setModalOpen(true)
  }
  const openEdit = (p: Payment) => {
    setEditing(p)
    const { id, studentName, ...rest } = p
    void id
    void studentName
    setForm(rest)
    setErrors({})
    setModalOpen(true)
  }

  const save = async () => {
    const e: Record<string, string> = {}
    if (!form.studentId) e.studentId = 'Select a student'
    if (!form.amount || form.amount <= 0) e.amount = 'Enter a valid amount'
    setErrors(e)
    if (Object.keys(e).length) return
    const student = students.find((s) => s.id === form.studentId)
    const studentName = student?.fullName ?? 'Unknown student'
    try {
      if (editing) {
        await update(editing.id, { ...form, studentName })
      } else {
        await create({ ...form, studentName })
      }
      setModalOpen(false)
    } catch (err) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Could not save payment'
      setErrors({ form: message })
    }
  }

  const set = <K extends keyof PaymentForm>(key: K, value: PaymentForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Payments & Transactions"
        subtitle={
          isAdmin
            ? 'Record fee payments and track studio revenue.'
            : 'Record fee payments. You only see the payments you recorded.'
        }
        action={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" /> Record Payment
          </Button>
        }
      />

      {!isAdmin && (
        <div className="rounded-lg border border-vibe-yellow/30 bg-vibe-yellow/5 px-3 py-2.5 text-sm text-vibe-muted">
          <span className="font-medium text-vibe-yellow">Staff view.</span>{' '}
          You can record and manage your own payments. Studio-wide revenue is
          visible to admins only.
        </div>
      )}

      <div className={`grid grid-cols-2 gap-3 sm:gap-4 ${isAdmin ? 'lg:grid-cols-4' : ''}`}>
        <StatCard
          label={isAdmin ? 'Collected' : 'My Collections'}
          value={formatCurrency(collected, currency)}
          hint={isAdmin ? undefined : 'Payments you recorded'}
          tone="success"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        {isAdmin ? (
          <>
            <StatCard
              label="Pending"
              value={formatCurrency(pending, currency)}
              tone="danger"
              icon={<Clock className="h-5 w-5" />}
            />
            <StatCard label="Transactions" value={payments.length} icon={<Wallet className="h-5 w-5" />} />
            <StatCard
              label="Paid"
              value={payments.filter((p) => p.status === 'paid').length}
              tone="info"
              icon={<TrendingUp className="h-5 w-5" />}
            />
          </>
        ) : (
          <StatCard
            label="My Transactions"
            value={payments.length}
            hint="Recorded by you"
            icon={<Wallet className="h-5 w-5" />}
          />
        )}
      </div>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vibe-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by student name..."
            className="w-full rounded-lg border border-vibe-border bg-vibe-dark py-2.5 pl-9 pr-3 text-sm text-vibe-text placeholder:text-vibe-muted/60 focus:border-vibe-yellow focus:outline-none"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | Payment['status'])}
          className="sm:w-44"
        >
          <option value="all">All status</option>
          <option value="paid">Paid</option>
          <option value="partial">Partial</option>
          <option value="pending">Pending</option>
        </Select>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Wallet className="h-6 w-6" />}
            title="No payments found"
            message={
              isAdmin
                ? 'Record a payment to start tracking revenue.'
                : 'Record a payment to see it here.'
            }
            action={
              <Button onClick={openAdd}>
                <Plus className="h-4 w-4" /> Record Payment
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <Card key={p.id} className="flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-vibe-text">{p.studentName}</p>
                  <p className="text-xs text-vibe-muted">{formatDate(p.date)}</p>
                </div>
                <Badge tone={statusTone(p.status)}>{p.status}</Badge>
              </div>
              <p className="mt-3 text-2xl font-bold text-vibe-yellow">
                {formatCurrency(p.amount, currency)}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-vibe-muted">
                <span>{p.method}</span>
                {p.transactionId && <span>Txn: {p.transactionId}</span>}
                {isAdmin && p.createdByName && (
                  <span>by {p.createdByName}</span>
                )}
              </div>
              {p.notes && <p className="mt-2 text-xs text-vibe-muted">{p.notes}</p>}
              <div className="mt-3 flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => openEdit(p)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => setToDelete(p)}>
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Payment' : 'Record Payment'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>{editing ? 'Save Changes' : 'Record Payment'}</Button>
          </>
        }
      >
        {errors.form && (
          <div className="mb-4 rounded-lg border border-vibe-accent/40 bg-vibe-accent/10 px-3 py-2 text-sm text-vibe-accent">
            {errors.form}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Student" required error={errors.studentId} className="sm:col-span-2">
            <Select value={form.studentId} onChange={(e) => set('studentId', e.target.value)}>
              <option value="">Select student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Amount" required error={errors.amount}>
            <Input
              type="number"
              value={form.amount}
              onChange={(e) => set('amount', Number(e.target.value))}
            />
          </Field>
          <Field label="Payment Method">
            <Select
              value={form.method}
              onChange={(e) => set('method', e.target.value as Payment['method'])}
            >
              <option>Cash</option>
              <option>UPI</option>
              <option>Card</option>
              <option>Bank Transfer</option>
            </Select>
          </Field>
          <Field label="Date">
            <Input
              type="date"
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
            />
          </Field>
          <Field label="Status">
            <Select
              value={form.status}
              onChange={(e) => set('status', e.target.value as Payment['status'])}
            >
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="pending">Pending</option>
            </Select>
          </Field>
          <Field label="Transaction ID" className="sm:col-span-2">
            <Input
              value={form.transactionId}
              onChange={(e) => set('transactionId', e.target.value)}
              placeholder="Optional reference number"
            />
          </Field>
          <Field label="Notes" className="sm:col-span-2">
            <Textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </Field>
        </div>
      </Modal>

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete Payment"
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
          Delete this payment record for{' '}
          <span className="font-semibold text-vibe-text">{toDelete?.studentName}</span>?
        </p>
      </Modal>
    </div>
  )
}

export default Payments
