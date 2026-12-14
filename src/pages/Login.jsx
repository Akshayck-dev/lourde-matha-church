import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/services';
import { TOKEN_KEY } from '../api/client';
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

function BrandMark() {
  return (
    <svg className="login-brand-mark" viewBox="0 0 176 82" fill="none" aria-hidden="true">
      <path d="M88 4v24M78 14h20" />
      <path d="M88 25 38 64M88 25l50 39" />
      <path d="M88 39 55 66M88 39l33 27" />
      <path d="M22 70 58 39M154 70 118 39" />
      <path d="M35 76h106" />
    </svg>
  );
}

function FieldIcon({ name }) {
  const paths = {
    email: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" />
      </>
    ),
    eye: (
      <>
        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    eyeOff: (
      <>
        <path d="m3 3 18 18" />
        <path d="M10.6 6.2A10.8 10.8 0 0 1 12 6c6 0 9.5 6 9.5 6a17.6 17.6 0 0 1-3.2 3.7M6.6 6.9C3.8 8.7 2.5 12 2.5 12S6 18 12 18c1.5 0 2.9-.4 4.1-1" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      </>
    ),
    signIn: (
      <>
        <path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />
        <path d="m15 8 4 4-4 4M19 12H9" />
      </>
    ),
  };

  return (
    <svg
      className="login-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function LeafCluster({ className }) {
  const leaves = [
    [18, 8, -38, 1.05, '#5d9b45'],
    [58, 2, -12, 1.18, '#79b657'],
    [104, 8, 18, 1.02, '#4f8f3d'],
    [148, 18, 42, 1.12, '#6cab4e'],
    [188, 42, 66, 1, '#87bd63'],
    [36, 48, -62, 0.92, '#6fae52'],
    [82, 42, -28, 1.08, '#8ac16a'],
    [128, 54, 8, 0.96, '#5f9d49'],
    [172, 82, 48, 0.9, '#76b457'],
    [64, 84, -46, 0.82, '#7db75d'],
    [116, 94, -8, 0.86, '#679f4b'],
    [158, 118, 34, 0.78, '#8abd68'],
  ];

  return (
    <svg className={className} viewBox="0 0 230 170" aria-hidden="true">
      {leaves.map(([x, y, rotate, scale, fill], index) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
          <path
            d="M0 0C20-24 48-30 72-18 66 10 42 30 8 30 2 20-1 10 0 0Z"
            fill={fill}
          />
          <path d="M4 22C24 8 44-4 68-15" fill="none" stroke="#3f7431" strokeWidth="2" opacity="0.45" />
        </g>
      ))}
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      <div className="login-visual" aria-hidden="true">
        <img src="/login-our-lady.jpg" alt="" />
      </div>

      <main className="login-content">
        <img className="login-church-bg" src="/login-church.jpg" alt="" aria-hidden="true" />
        <LeafCluster className="login-leaves login-leaves-top" />
        <LeafCluster className="login-leaves login-leaves-bottom" />

        <div className="login-inner">
          <header className="login-heading">
            <BrandMark />
            <h1>Lourde Matha Church</h1>
            <p className="login-subtitle">
              <span>CMS Admin · Thalayanad</span>
            </p>
          </header>

          <section className="login-card" aria-label="Admin sign in">
            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label className="login-label" htmlFor="login-email">
                  <FieldIcon name="email" />
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  className="login-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="login-field">
                <label className="login-label" htmlFor="login-password">
                  <FieldIcon name="lock" />
                  Password
                </label>
                <div className="login-password-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="login-input login-password-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="login-eye"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    <FieldIcon name={showPassword ? 'eyeOff' : 'eye'} />
                  </button>
                </div>
              </div>

              {error ? (
                <div className="alert alert-error login-error" role="alert">
                  {error}
                </div>
              ) : null}

              <button type="submit" className="login-submit" disabled={busy}>
                <FieldIcon name="signIn" />
                {busy ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          </section>

          <p className="login-note">
            <span>
              Use the admin credentials provided by the backend team.
              <br />
              The token is stored in this browser only.
            </span>
          </p>
        </div>
      </main>
    </div>
  );
}
