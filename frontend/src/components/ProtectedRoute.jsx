import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return (
      <section className="page-card access-denied">
        <h2>Access Denied</h2>
        <p>
          You need the <strong>{requiredRole}</strong> role to view this page.
          Your current role is <strong>{role || 'guest'}</strong>.
        </p>
        <Link to="/my-parcels" className="btn btn-primary">
          Go to My Parcels
        </Link>
      </section>
    );
  }

  return children;
}
