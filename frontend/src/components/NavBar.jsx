import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          SwiftParcel
        </Link>

        <nav className="navbar-links" aria-label="Primary navigation">
          <Link to="/" className="nav-link">
            Login
          </Link>
          {token && (
            <>
              <Link to="/book" className="nav-link">
                Book Parcel
              </Link>
              <Link to="/my-parcels" className="nav-link">
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className="nav-link">
                  Agent Panel
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="navbar-user">
          {token ? (
            <>
              <span className="user-pill">
                {customer?.name || 'User'} ({role})
              </span>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <span className="user-guest">Not signed in</span>
          )}
        </div>
      </div>
    </header>
  );
}
