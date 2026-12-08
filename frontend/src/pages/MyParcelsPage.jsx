import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

const STATUS_FILTER_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function fetchParcels() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/api/v1/parcels/my', { token });
        if (!ignore) {
          const list = Array.isArray(data)
            ? data
            : data?.parcels || data?.data || [];
          setParcels(list);
        }
      } catch (err) {
        if (ignore) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchParcels();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setCancelError('');
    const target = parcels.find(
      (p) => p.trackingId === trackingId || p._id === trackingId
    );
    const parcelId = target?._id || trackingId;

    try {
      const data = await apiRequest(`/api/v1/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        token,
      });
      const updatedParcel = data?.parcel || data?.data || data;

      setParcels((prev) =>
        prev.map((parcel) =>
          parcel._id === updatedParcel._id ||
          parcel.trackingId === updatedParcel.trackingId ||
          parcel.trackingId === trackingId
            ? updatedParcel
            : parcel
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setCancelError(err.message || 'Failed to cancel parcel.');
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>My Parcels</h1>
        <div className="filter-bar">
          <label htmlFor="status-filter" className="filter-label">
            Status:
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            {STATUS_FILTER_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <span className="count-pill">
            {filteredParcels.length} shipments
          </span>
        </div>
      </div>

      {cancelError && <div className="error-banner">{cancelError}</div>}

      {loading ? (
        <div className="loading-state" role="status">
          Loading your parcels…
        </div>
      ) : error ? (
        <div className="error-banner" role="alert">
          {error}
        </div>
      ) : filteredParcels.length === 0 ? (
        <p className="empty-state">No parcels found for this filter.</p>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
