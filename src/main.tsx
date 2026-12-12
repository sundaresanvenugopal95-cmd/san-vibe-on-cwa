import React from 'react'
import ReactDOM from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import './index.css'

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined

const app = (
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
)

ReactDOM.createRoot(document.getElementById('root')!).render(
  clientId ? (
    <GoogleOAuthProvider clientId={clientId}>{app}</GoogleOAuthProvider>
  ) : (
    app
  ),
)
