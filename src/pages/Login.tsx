import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { Capacitor } from '@capacitor/core'
import { Sparkles, AlertCircle, Loader2, ArrowRight, User, Lock } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { apiErrorMessage } from '../lib/api'
import { Button, Input } from '../components/ui'

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined
const isNative = Capacitor.isNativePlatform()

export default function Login() {
  const { user, loading, config, loginWithPassword, loginWithGoogle, devLogin } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && user) return <Navigate to="/dashboard" replace />

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password) {
      setError('Enter username and password')
      return
    }
    setBusy(true)
    setError('')
    try {
      await loginWithPassword(username.trim(), password)
    } catch (e) {
      setError(apiErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const handleGoogle = async (credential?: string) => {
    if (!credential) return
    setBusy(true)
    setError('')
    try {
      await loginWithGoogle(credential)
    } catch (e) {
      setError(apiErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const handleDev = async () => {
    setBusy(true)
    setError('')
    try {
      await devLogin()
    } catch (e) {
      setError(apiErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const googleReady =
    Boolean(clientId) && Boolean(config?.googleEnabled) && !isNative

  return (
    <div className="flex min-h-screen items-center justify-center bg-vibe-dark px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-vibe-yellow text-black">
            <Sparkles className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-vibe-text">San Vibe On</h1>
          <p className="mt-1 text-sm text-vibe-muted">
            Dance Studio Management · Sign in to continue
          </p>
        </div>

        <div className="rounded-2xl border border-vibe-border bg-vibe-card p-6">
          {loading ? (
            <div className="flex flex-col items-center gap-3 py-8 text-vibe-muted">
              <Loader2 className="h-6 w-6 animate-spin text-vibe-yellow" />
              <p className="text-sm">Connecting to server…</p>
            </div>
          ) : (
            <div className="space-y-5">
              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-vibe-accent/40 bg-vibe-accent/10 px-3 py-2.5 text-sm text-vibe-accent">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handlePassword} className="space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-vibe-muted">Username</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vibe-muted" />
                    <Input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter username"
                      className="pl-9"
                      autoComplete="username"
                      autoCapitalize="none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-vibe-muted">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vibe-muted" />
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="pl-9"
                      autoComplete="current-password"
                    />
                  </div>
                </div>
                <Button type="submit" disabled={busy} className="w-full">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                  Sign in
                </Button>
              </form>

              {googleReady && (
                <>
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-vibe-border" />
                    <span className="text-xs uppercase tracking-wide text-vibe-muted">or</span>
                    <div className="h-px flex-1 bg-vibe-border" />
                  </div>
                  <div className="flex justify-center">
                    <GoogleLogin
                      onSuccess={(res) => handleGoogle(res.credential)}
                      onError={() => setError('Google sign-in failed. Try again.')}
                      theme="filled_black"
                      shape="pill"
                      size="large"
                      width="320"
                    />
                  </div>
                </>
              )}

              {config?.devLoginEnabled && (
                <>
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-vibe-border" />
                    <span className="text-xs uppercase tracking-wide text-vibe-muted">dev</span>
                    <div className="h-px flex-1 bg-vibe-border" />
                  </div>
                  <Button
                    onClick={handleDev}
                    disabled={busy}
                    variant="secondary"
                    className="w-full"
                  >
                    <ArrowRight className="h-4 w-4" /> Continue in demo mode
                  </Button>
                </>
              )}
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-vibe-muted">
          Secure sign-in · Data stored in MongoDB
        </p>
      </div>
    </div>
  )
}
