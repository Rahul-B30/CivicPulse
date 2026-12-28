import { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import '../../css/Login.css'

function Login() {
  let { user, login, isAuthenticated } = useContext(AuthContext)
  let [email, setEmail] = useState('')
  let [password, setPassword] = useState('')
  let [errorMessage, setErrorMessage] = useState('')
  let navigate = useNavigate()

  let roleRoutes = {
    citizen: '/dashboard',
    admin: '/admin',
    officer: '/officer',
  }

  let handleSubmit = (event) => {
    event.preventDefault()
    setErrorMessage('')

    let result = login(email, password)

    if (!result.success) {
      setErrorMessage(result.error)
      return
    }

    let targetPath = roleRoutes[result.user.role] || '/dashboard'
    navigate(targetPath)
  }

  if (isAuthenticated) {
    return (
      <main className="login-page">
        <section className="login-card">
          <h1>Login to CivicPulse</h1>
          <p className="login-message">
            You are already logged in as {user.name}.
          </p>
          <Link to={roleRoutes[user.role] || '/dashboard'} className="login-link">
            Go to your dashboard
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <h1>Login to CivicPulse</h1>

        <form className="login-form" onSubmit={handleSubmit}>
          <Input
            label="Email Address"
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email address"
            required
          />

          <Input
            label="Password"
            type="password"
            name="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
          />

          {errorMessage && (
            <p className="login-error" role="alert">
              {errorMessage}
            </p>
          )}

          <Button type="submit">Login</Button>
        </form>

        <p className="login-footer">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="login-link">
            Register
          </Link>
        </p>
      </section>
    </main>
  )
}

export default Login
