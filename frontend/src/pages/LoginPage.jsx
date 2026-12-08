import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, token, customer, role } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/api/v1/auth/login', {
        method: 'POST',
        body: {
          email: email.trim(),
          password,
        },
      });

      const loggedInCustomer = data?.customer || data?.user || null;
      const loggedInRole =
        data?.role || loggedInCustomer?.role || 'customer';

      login({
        customer: loggedInCustomer,
        token: data?.token,
        role: loggedInRole,
      });

      navigate(loggedInRole === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-card auth-card">
      <h1>SwiftParcel Login</h1>
      <p className="subtitle">
        Book parcels, track live delivery status, and manage hub dispatches.
      </p>

      {token && (
        <div className="info-banner">
          Signed in as <strong>{customer?.name || customer?.email}</strong> (
          {role}).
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

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Signing In…' : 'Sign In'}
        </button>
      </form>
    </section>
  );
}
