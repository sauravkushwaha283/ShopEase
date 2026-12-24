
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {

  const { signUp, signIn, user } = useAuth()
  const navigate = useNavigate()

  const [isSignup, setIsSignup] = useState(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {

    e.preventDefault()

    setError('')
    setMessage('')
    setLoading(true)

    try {

      if (isSignup) {

        const data = await signUp(email, password)

        if (data.session) {
          setMessage('Account created successfully!')
          navigate('/')
        } else {
          setMessage(
            'Account created! Please check your email to confirm your account.'
          )
        }

      } else {

        await signIn(email, password)

        setMessage('Login successful!')

        navigate('/')
      }

    } catch (err) {

      setError(err.message)

    } finally {

      setLoading(false)

    }
  }

  if (user) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">

        <h1 className="text-2xl font-bold">
          You are already logged in!
        </h1>

        <p className="text-gray-500 mt-3">
          {user.email}
        </p>

        <Link
          to="/"
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg mt-6"
        >
          Go to Home
        </Link>

      </div>
    )
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">

      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">

        <h1 className="text-3xl font-bold text-center text-gray-900">
          {isSignup ? 'Create Account' : 'Welcome Back'}
        </h1>

        <p className="text-center text-gray-500 mt-2">
          {isSignup
            ? 'Join ShopEase and start shopping'
            : 'Login to your ShopEase account'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">

          <div>

            <label className="block text-sm font-medium mb-2">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>

          <div>

            <label className="block text-sm font-medium mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              minLength={6}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>

          {error && (
            <p className="text-red-600 text-sm">
              {error}
            </p>
          )}

          {message && (
            <p className="text-green-600 text-sm">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading
              ? 'Please wait...'
              : isSignup
                ? 'Create Account'
                : 'Login'}
          </button>

        </form>

        <div className="text-center mt-6">

          <p className="text-gray-600 text-sm">
            {isSignup
              ? 'Already have an account?'
              : "Don't have an account?"}
          </p>

          <button
            onClick={() => {
              setIsSignup(!isSignup)
              setError('')
              setMessage('')
            }}
            className="text-blue-600 font-semibold mt-2 hover:underline"
          >
            {isSignup ? 'Login here' : 'Create an account'}
          </button>

        </div>

      </div>

    </div>
  )
}

export default Login
