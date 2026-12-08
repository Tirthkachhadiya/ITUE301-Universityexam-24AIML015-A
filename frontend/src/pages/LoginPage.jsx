import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, token, customer, role } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    const displayName = email.split('@')[0] || 'User';
    login({
      customer: {
        name: displayName,
        email: email.trim(),
        role: selectedRole,
      },
      token: `demo-jwt-${selectedRole}-${Date.now()}`,
      role: selectedRole,
    });

    navigate(selectedRole === 'agent' ? '/agent' : '/my-parcels');
  };

  const handleQuickDemo = (demoRole) => {
    const demoUser = {
      customer: {
        name:
          demoRole === 'agent'
            ? 'Rohan (Agent)'
            : demoRole === 'admin'
            ? 'Priya (Admin)'
            : 'Aarav (Customer)',
        email: `${demoRole}@swiftparcel.in`,
        role: demoRole,
      },
      token: `demo-jwt-${demoRole}`,
      role: demoRole,
    };
    login(demoUser);
    navigate(demoRole === 'agent' ? '/agent' : '/my-parcels');
  };

  return (
    <section className="page-card auth-card">
      <h1>SwiftParcel Login</h1>
      <p className="subtitle">
        Book parcels, track live delivery status, and manage hub dispatches.
      </p>

      {token && (
        <div className="info-banner">
          Signed in as <strong>{customer?.name}</strong> ({role}). You can
          switch accounts below or use the navigation bar.
        </div>
      )}

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-group">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-role">Role</label>
          <select
            id="login-role"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
          >
            <option value="customer">Customer</option>
            <option value="agent">Delivery Agent</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <button type="submit" className="btn btn-primary">
          Sign In
        </button>
      </form>

      <div className="demo-login-box">
        <span className="demo-label">Quick Demo Access:</span>
        <div className="demo-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleQuickDemo('customer')}
          >
            Demo Customer
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleQuickDemo('agent')}
          >
            Demo Agent
          </button>
        </div>
      </div>
    </section>
  );
}
