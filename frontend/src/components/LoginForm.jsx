import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_CREDENTIALS = {
  Employee: { email: 'employee@deskflow.com', password: 'password123' },
  Admin: { email: 'admin@deskflow.com', password: 'password123' },
};

export default function LoginForm() {
  const { login, error, loading } = useAuth();
  const [role, setRole] = useState('Employee');
  const [email, setEmail] = useState(DEMO_CREDENTIALS.Employee.email);
  const [password, setPassword] = useState(DEMO_CREDENTIALS.Employee.password);

  const handleRoleToggle = (nextRole) => {
    setRole(nextRole);
    setEmail(DEMO_CREDENTIALS[nextRole].email);
    setPassword(DEMO_CREDENTIALS[nextRole].password);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    login(email, password);
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-card__mark">DF</div>
        <h1>Sign in to DeskFlow</h1>
        <p className="subtitle">Internal IT service request portal</p>

        <div className="role-toggle" role="tablist" aria-label="Choose role to test">
          <button
            type="button"
            className={role === 'Employee' ? 'active' : ''}
            onClick={() => handleRoleToggle('Employee')}
          >
            Log in as Employee
          </button>
          <button
            type="button"
            className={role === 'Admin' ? 'active' : ''}
            onClick={() => handleRoleToggle('Admin')}
          >
            Log in as Admin
          </button>
        </div>

        {error && <div className="banner-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="hint-row">demo seeded users — password123 for both</div>
        <div className="hint-row">
          New here? <Link to="/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
}
