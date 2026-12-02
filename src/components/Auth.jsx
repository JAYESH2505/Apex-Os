import React, { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Sparkles, Mail, Lock, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react'

export function Auth() {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setIsError(false)

    try {
      const credentials = { email, password }
      const { data, error } = isRegister
        ? await supabase.auth.signUp(credentials)
        : await supabase.auth.signInWithPassword(credentials)

      if (error) {
        setIsError(true)
        setMessage(error.message)
      } else if (isRegister && !data.session) {
        setIsError(false)
        setMessage('Check your email inbox to verify your account.')
      }
    } catch (err) {
      setIsError(true)
      setMessage(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {/* Brand Header */}
        <div className="auth-brand">
          <div className="auth-logo-box">
            <Sparkles className="auth-logo-icon" />
          </div>
          <h1 className="auth-title">APEX OS</h1>
          <p className="auth-subtitle">Your Personal Life & Execution Command Center</p>
        </div>

        {/* Feature Pills */}
        <div className="auth-features">
          <div className="feature-pill">
            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Tasks & Kanban</span>
          </div>
          <div className="feature-pill">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Habit Streaks</span>
          </div>
          <div className="feature-pill">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Smart Notes</span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="auth-tabs">
          <button 
            type="button" 
            className={`auth-tab ${!isRegister ? 'active' : ''}`}
            onClick={() => { setIsRegister(false); setMessage('') }}
          >
            Sign In
          </button>
          <button 
            type="button" 
            className={`auth-tab ${isRegister ? 'active' : ''}`}
            onClick={() => { setIsRegister(true); setMessage('') }}
          >
            Create Account
          </button>
        </div>

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email Address</label>
            <div className="input-with-icon">
              <Mail className="input-icon" />
              <input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="input-with-icon">
              <Lock className="input-icon" />
              <input
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={6}
                required
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-block btn-lg" 
            disabled={loading}
          >
            {loading ? (
              <span>Connecting to Supabase...</span>
            ) : (
              <>
                <span>{isRegister ? 'Create Free Account' : 'Access Command Center'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Feedback Message */}
        {message && (
          <div className={`auth-alert ${isError ? 'error' : 'success'}`}>
            <span>{message}</span>
          </div>
        )}

        <div className="auth-footer">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Secured by Supabase Row-Level Security</span>
        </div>
      </div>
    </div>
  )
}

export default Auth
