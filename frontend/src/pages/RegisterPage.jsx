import { Link, Navigate } from 'react-router-dom'
import { request } from '../api'
import { useAuth } from '../auth'
import AuthForm from '../components/AuthForm'

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password', minLength: 8, maxLength: 128 },
]

export default function RegisterPage() {
  const { token, login } = useAuth()
  if (token) return <Navigate to="/" replace />

  async function register(values) {
    await request('/api/auth/register', { method: 'POST', body: values })
    await login(values.email, values.password)
  }

  return (
    <AuthForm title="Register" fields={FIELDS} submitLabel="Create account" onSubmit={register}>
      <Link to="/login" className="block text-sm text-indigo-700">
        I already have an account
      </Link>
    </AuthForm>
  )
}
