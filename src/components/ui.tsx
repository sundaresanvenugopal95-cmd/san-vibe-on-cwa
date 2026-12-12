import React from 'react'
import { X } from 'lucide-react'

/* ---------------------------------- Card --------------------------------- */

export const Card: React.FC<{
  className?: string
  children: React.ReactNode
}> = ({ className = '', children }) => (
  <div
    className={`rounded-xl border border-vibe-border bg-vibe-card p-5 ${className}`}
  >
    {children}
  </div>
)

/* --------------------------------- Button -------------------------------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const buttonStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-vibe-yellow text-black font-semibold hover:bg-vibe-yellow-dark active:scale-[0.98]',
  secondary:
    'bg-vibe-card-light text-vibe-text border border-vibe-border hover:border-vibe-yellow hover:text-vibe-yellow',
  ghost: 'text-vibe-muted hover:text-vibe-yellow hover:bg-vibe-yellow/10',
  danger: 'bg-vibe-accent/15 text-vibe-accent hover:bg-vibe-accent/25',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'text-xs px-3 py-1.5 gap-1.5',
  md: 'text-sm px-4 py-2.5 gap-2',
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => (
  <button
    className={`inline-flex items-center justify-center rounded-lg transition-colors disabled:opacity-50 disabled:pointer-events-none ${buttonStyles[variant]} ${sizeStyles[size]} ${className}`}
    {...props}
  >
    {children}
  </button>
)

/* --------------------------------- Badge --------------------------------- */

export const Badge: React.FC<{
  children: React.ReactNode
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'yellow'
}> = ({ children, tone = 'neutral' }) => {
  const tones: Record<string, string> = {
    success: 'bg-vibe-success/15 text-vibe-success',
    warning: 'bg-vibe-warning/15 text-vibe-warning',
    danger: 'bg-vibe-accent/15 text-vibe-accent',
    info: 'bg-vibe-info/15 text-vibe-info',
    yellow: 'bg-vibe-yellow/15 text-vibe-yellow',
    neutral: 'bg-white/10 text-vibe-muted',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

/* --------------------------------- Fields -------------------------------- */

interface FieldProps {
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: React.ReactNode
  className?: string
}

export const Field: React.FC<FieldProps> = ({
  label,
  required,
  error,
  hint,
  children,
  className = '',
}) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-sm font-medium text-vibe-text">
      {label}
      {required && <span className="text-vibe-accent"> *</span>}
    </span>
    {children}
    {error ? (
      <span className="mt-1 block text-xs text-vibe-accent">{error}</span>
    ) : hint ? (
      <span className="mt-1 block text-xs text-vibe-muted">{hint}</span>
    ) : null}
  </label>
)

const inputBase =
  'w-full rounded-lg border border-vibe-border bg-vibe-dark px-3 py-2.5 text-sm text-vibe-text placeholder:text-vibe-muted/60 focus:border-vibe-yellow focus:outline-none focus:ring-1 focus:ring-vibe-yellow/40 transition-colors'

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({
  className = '',
  ...props
}) => <input className={`${inputBase} ${className}`} {...props} />

export const Textarea: React.FC<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
> = ({ className = '', ...props }) => (
  <textarea className={`${inputBase} min-h-[90px] resize-y ${className}`} {...props} />
)

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({
  className = '',
  children,
  ...props
}) => (
  <select className={`${inputBase} ${className}`} {...props}>
    {children}
  </select>
)

/* --------------------------------- Modal --------------------------------- */

export const Modal: React.FC<{
  open: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
  footer?: React.ReactNode
  wide?: boolean
}> = ({ open, title, onClose, children, footer, wide }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div
        className={`animate-fade-in flex max-h-[92vh] w-full flex-col rounded-t-2xl border border-vibe-border bg-vibe-card sm:rounded-2xl ${
          wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'
        }`}
      >
        <div className="flex items-center justify-between border-b border-vibe-border px-5 py-4">
          <h3 className="text-lg font-semibold text-vibe-text">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-vibe-muted transition-colors hover:bg-white/10 hover:text-vibe-text"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="flex justify-end gap-2 border-t border-vibe-border px-5 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------- PageHeader ------------------------------ */

export const PageHeader: React.FC<{
  title: string
  subtitle?: string
  action?: React.ReactNode
}> = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold text-vibe-text">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-vibe-muted">{subtitle}</p>}
    </div>
    {action}
  </div>
)

/* --------------------------------- StatCard ------------------------------ */

export const StatCard: React.FC<{
  label: string
  value: React.ReactNode
  icon: React.ReactNode
  hint?: string
  tone?: 'yellow' | 'success' | 'info' | 'danger'
}> = ({ label, value, icon, hint, tone = 'yellow' }) => {
  const tones: Record<string, string> = {
    yellow: 'bg-vibe-yellow/15 text-vibe-yellow',
    success: 'bg-vibe-success/15 text-vibe-success',
    info: 'bg-vibe-info/15 text-vibe-info',
    danger: 'bg-vibe-accent/15 text-vibe-accent',
  }
  return (
    <Card className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-vibe-muted">
          {label}
        </p>
        <p className="mt-2 text-2xl font-bold text-vibe-text">{value}</p>
        {hint && <p className="mt-1 text-xs text-vibe-muted">{hint}</p>}
      </div>
      <div className={`rounded-lg p-2.5 ${tones[tone]}`}>{icon}</div>
    </Card>
  )
}

/* ------------------------------- EmptyState ------------------------------ */

export const EmptyState: React.FC<{
  icon: React.ReactNode
  title: string
  message?: string
  action?: React.ReactNode
}> = ({ icon, title, message, action }) => (
  <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
    <div className="mb-3 rounded-full bg-vibe-card-light p-4 text-vibe-muted">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-vibe-text">{title}</h3>
    {message && <p className="mt-1 max-w-sm text-sm text-vibe-muted">{message}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
)

/* -------------------------------- Search -------------------------------- */

export const SearchInput: React.FC<{
  value: string
  onChange: (v: string) => void
  placeholder?: string
}> = ({ value, onChange, placeholder }) => (
  <input
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    className={`${inputBase} max-w-xs`}
  />
)
