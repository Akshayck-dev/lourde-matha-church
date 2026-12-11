import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/services';
import { TOKEN_KEY } from '../api/client';
import {
  DEMO_EMAIL, DEMO_PASSWORD, isDemoLogin, enableDemoMode,
} from '../api/demo';
import { apiErrorMessage } from '../utils/helpers';

function extractToken(data) {
  if (typeof data === 'string' && data.trim()) return data.trim();
  if (data && typeof data === 'object') {
    for (const key of ['token', 'jwt', 'accessToken', 'authToken']) {
      if (typeof data[key] === 'string' && data[key].trim()) return data[key].trim();
    }
    if (typeof data.data === 'string' && data.data.trim()) return data.data.trim();
  }
  return null;
}

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const enterDemo = () => {
    enableDemoMode();
    navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Demo login is checked client-side BEFORE any API call: it never hits
    // the network. Any other credentials go through the real API login.
    if (isDemoLogin(email, password)) {
      enterDemo();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await login(email.trim(), password);
      const token = extractToken(res.data);
      if (!token) {
        throw new Error('Login succeeded but no token was returned. Ask the backend team to check the GenerateToken response.');
      }
      localStorage.setItem(TOKEN_KEY, token);
      navigate('/');
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="card login-card">
        <div className="login-brand">
          <div className="sidebar-brand-mark">✝</div>
          <div>
            <h1>Lourde Matha Church</h1>
            <p className="muted">CMS Admin · Thalayanad</p>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label className="field-label" htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          {error ? <div className="alert alert-error">{error}</div> : null}
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <button
          type="button"
          className="btn btn-secondary btn-block mt-12"
          onClick={enterDemo}
        >
          View demo panel
        </button>
        <div className="demo-hint">
          <strong>Demo mode</strong> — sample data, nothing is saved.
          <br />
          Email: <code>{DEMO_EMAIL}</code>
          <br />
          Password: <code>{DEMO_PASSWORD}</code>
        </div>
        <p className="muted small mt-16">
          Use the admin credentials provided by the backend team. The token is stored in
          this browser only.
        </p>
      </div>
    </div>
  );
}
