import { useState } from 'react'
import { supabase } from './lib/supabaseClient'

function Auth() {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const credentials = { email, password }
    const { data, error } = isRegister
      ? await supabase.auth.signUp(credentials)
      : await supabase.auth.signInWithPassword(credentials)

    if (error) {
      setMessage(error.message)
    } else if (isRegister && !data.session) {
      setMessage('Check your email to confirm your account.')
    }
    setLoading(false)
  }

  return (
    <div>
      <h2>{isRegister ? 'Register' : 'Log in'}</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password (min 6 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Please wait...' : isRegister ? 'Register' : 'Log in'}
        </button>
      </form>

      {message && <p>{message}</p>}

      <button
        type="button"
        onClick={() => {
          setIsRegister(!isRegister)
          setMessage('')
        }}
      >
        {isRegister ? 'Have an account? Log in' : 'New here? Register'}
      </button>
    </div>
  )
}

export default Auth