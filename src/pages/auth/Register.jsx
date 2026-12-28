import { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import '../../css/Register.css'

function Register() {
  let { register } = useContext(AuthContext)
  let [name, setName] = useState('')
  let [email, setEmail] = useState('')
  let [password, setPassword] = useState('')
  let [confirmPassword, setConfirmPassword] = useState('')
  let [errorMessage, setErrorMessage] = useState('')
  let [successMessage, setSuccessMessage] = useState('')
  let navigate = useNavigate()

  let handleSubmit = (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    let trimmedName = name.trim()
    let trimmedEmail = email.trim()

    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      setErrorMessage('Please fill in all fields.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage('Password and Confirm Password do not match.')
      return
    }

    let result = register({
      name: trimmedName,
      email: trimmedEmail,
      password: password,
    })

    if (!result.success) {
      setErrorMessage(result.error)
      return
    }

    setSuccessMessage('Registration successful. Redirecting to the login page...')
    navigate('/')
  }

  return (
    <main className="register-page">
      <section className="register-card">
        <h1>Register for CivicPulse</h1>

        <form className="register-form" onSubmit={handleSubmit}>
          <Input
            label="Full Name"
            type="text"
            name="fullName"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter your full name"
            required
          />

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
            placeholder="Create a password"
            required
          />

          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Re-enter your password"
            required
          />

          {errorMessage && (
            <p className="register-error" role="alert">
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p className="register-success" role="status">
              {successMessage}
            </p>
          )}

          <Button type="submit">Register</Button>
        </form>

        <p className="register-footer">
          Already have an account?{' '}
          <Link to="/" className="register-link">
            Login
          </Link>
        </p>
      </section>
    </main>
  )
}

export default Register
