import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clock } from 'lucide-react'

import '../styles/auth.css'

import { getUsers, setCurrentUser } from '../utils/storage'
import { isValidEmail, isRequired } from '../utils/validation'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = (e) => {
    e.preventDefault()
    setError('')

    if (!isRequired(email) || !isRequired(password)) {
      setError('Please fill in all fields.')
      return
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }

    const users = getUsers()

    const user = users.find(
      (user) =>
        user.email === email.trim().toLowerCase() &&
        user.password === password
    )

    if (!user) {
      setError('Invalid email or password.')
      return
    }

    setCurrentUser({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    })

    navigate(user.role === 'staff' ? '/staff' : '/customer')
  }

  return (
    <main className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-logo">
          <Clock size={26} />
          <span>Turnora</span>
        </Link>

        <h2>Welcome back!</h2>

        <p className="auth-subtitle">
          Login to continue managing your queue.
        </p>

        <form onSubmit={handleLogin}>

          <div className="form-group">
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p className="form-error">{error}</p>
          )}

          <button type="submit" className="auth-button">
            Login
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>

      </div>
    </main>
  )
}

export default Login