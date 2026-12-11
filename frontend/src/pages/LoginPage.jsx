import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth'
import AuthForm from '../components/AuthForm'

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password' },
]

export default function LoginPage() {
  const { token, login } = useAuth()
  if (token) return <Navigate to="/" replace />

  return (
    <AuthForm
      title="Log in"
      fields={FIELDS}
      submitLabel="Log in"
      onSubmit={({ email, password }) => login(email, password)}
    >
      <Link to="/register" className="block text-sm text-indigo-700">
        Create an account
      </Link>
    </AuthForm>
  )
}
