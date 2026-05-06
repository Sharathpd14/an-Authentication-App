import { useEffect, useState } from 'react'
import './App.css'

const API_BASE_URL = 'https://api.freeapi.app/api/v1/users'

function App() {
  const [activeScreen, setActiveScreen] = useState('login')
  const [registerForm, setRegisterForm] = useState({
    email: '',
    password: '',
    role: 'USER',
    username: '',
  })
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
  })
  const [currentUser, setCurrentUser] = useState(null)
  const [loadingState, setLoadingState] = useState({
    register: false,
    login: false,
    user: false,
    logout: false,
  })
  const [message, setMessage] = useState({
    type: '',
    text: '',
  })

  const setLoading = (key, value) => {
    setLoadingState((prev) => ({
      ...prev,
      [key]: value,
    }))
  }

  const showMessage = (type, text) => {
    setMessage({ type, text })
  }

  const parseResponse = async (response) => {
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data?.message || 'Request failed')
    }

    return data
  }

  const fetchCurrentUser = async (silent = false) => {
    if (!silent) {
      setLoading('user', true)
    }

    try {
      const response = await fetch(`${API_BASE_URL}/current-user`, {
        method: 'GET',
        headers: {
          accept: 'application/json',
        },
        credentials: 'include',
      })

      const data = await parseResponse(response)
      setCurrentUser(data?.data || null)

      if (!silent) {
        showMessage('success', 'Current user loaded successfully.')
      }
    } catch (error) {
      setCurrentUser(null)
      if (!silent) {
        showMessage('error', error.message || 'Unable to fetch current user.')
      }
    } finally {
      if (!silent) {
        setLoading('user', false)
      }
    }
  }

  useEffect(() => {
    fetchCurrentUser(true)
  }, [])

  useEffect(() => {
    if (currentUser) {
      setActiveScreen('profile')
    }
  }, [currentUser])

  const handleRegisterChange = (event) => {
    const { name, value } = event.target
    setRegisterForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleLoginChange = (event) => {
    const { name, value } = event.target
    setLoginForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setLoading('register', true)
    showMessage('', '')

    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(registerForm),
      })

      const data = await parseResponse(response)
      showMessage('success', data?.message || 'Registration successful.')
      setRegisterForm({
        email: '',
        password: '',
        role: 'USER',
        username: '',
      })
      setActiveScreen('login')
    } catch (error) {
      showMessage('error', error.message || 'Registration failed.')
    } finally {
      setLoading('register', false)
    }
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    setLoading('login', true)
    showMessage('', '')

    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(loginForm),
      })

      const data = await parseResponse(response)
      setCurrentUser(data?.data?.user || null)
      showMessage('success', data?.message || 'Login successful.')
      setLoginForm({
        username: '',
        password: '',
      })
    } catch (error) {
      showMessage('error', error.message || 'Login failed.')
    } finally {
      setLoading('login', false)
    }
  }

  const handleLogout = async () => {
    setLoading('logout', true)
    showMessage('', '')

    try {
      const response = await fetch(`${API_BASE_URL}/logout`, {
        method: 'POST',
        headers: {
          accept: 'application/json',
        },
        credentials: 'include',
      })

      const data = await parseResponse(response)
      setCurrentUser(null)
      showMessage('success', data?.message || 'Logout successful.')
      setActiveScreen('login')
    } catch (error) {
      showMessage('error', error.message || 'Logout failed.')
    } finally {
      setLoading('logout', false)
    }
  }

  return (
    <main className="app-container">
      <h1>Authentication Demo</h1>
      <p className="subtitle">FreeAPI auth flow with session cookies</p>
      <div className="screen-nav">
        <button
          type="button"
          className={activeScreen === 'register' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveScreen('register')}
        >
          Register
        </button>
        <button
          type="button"
          className={activeScreen === 'login' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveScreen('login')}
        >
          Login
        </button>
        <button
          type="button"
          className={activeScreen === 'profile' ? 'tab-btn active' : 'tab-btn'}
          onClick={() => setActiveScreen('profile')}
        >
          Profile
        </button>
      </div>

      {activeScreen === 'register' ? (
        <section className="card">
          <h2>Register</h2>
          <form onSubmit={handleRegister} className="form-grid">
            <label>
              Email
              <input
                type="email"
                name="email"
                value={registerForm.email}
                onChange={handleRegisterChange}
                required
              />
            </label>
            <label>
              Username
              <input
                type="text"
                name="username"
                value={registerForm.username}
                onChange={handleRegisterChange}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                value={registerForm.password}
                onChange={handleRegisterChange}
                required
              />
            </label>
            <label>
              Role
              <select
                name="role"
                value={registerForm.role}
                onChange={handleRegisterChange}
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </label>
            <button type="submit" disabled={loadingState.register}>
              {loadingState.register ? 'Registering...' : 'Register'}
            </button>
          </form>
        </section>
      ) : null}

      {activeScreen === 'login' ? (
        <section className="card">
          <h2>Login</h2>
          <form onSubmit={handleLogin} className="form-grid">
            <label>
              Username
              <input
                type="text"
                name="username"
                value={loginForm.username}
                onChange={handleLoginChange}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                required
              />
            </label>
            <button type="submit" disabled={loadingState.login}>
              {loadingState.login ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </section>
      ) : null}

      {activeScreen === 'profile' ? (
        <section className="card">
          <div className="card-header">
            <h2>Current User</h2>
            <button
              type="button"
              onClick={() => fetchCurrentUser(false)}
              disabled={loadingState.user}
            >
              {loadingState.user ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          {currentUser ? (
            <div className="user-details">
              <p>
                <strong>Username:</strong> {currentUser.username}
              </p>
              <p>
                <strong>Email:</strong> {currentUser.email}
              </p>
              <p>
                <strong>Role:</strong> {currentUser.role}
              </p>
              <p>
                <strong>Email Verified:</strong>{' '}
                {currentUser.isEmailVerified ? 'Yes' : 'No'}
              </p>
            </div>
          ) : (
            <p className="muted">No authenticated user found.</p>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loadingState.logout || !currentUser}
            className="danger-btn"
          >
            {loadingState.logout ? 'Logging out...' : 'Logout'}
          </button>
        </section>
      ) : null}

      {message.text ? (
        <div
          className={`status-message ${
            message.type === 'error' ? 'error' : 'success'
          }`}
        >
          {message.text}
        </div>
      ) : null}
    </main>
  )
}

export default App
