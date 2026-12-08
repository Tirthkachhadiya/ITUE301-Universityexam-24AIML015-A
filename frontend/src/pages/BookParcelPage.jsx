import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadHubs() {
      setHubsLoading(true);
      try {
        const data = await apiRequest('/api/v1/hubs', { token });
        if (ignore) return;
        const list = Array.isArray(data)
          ? data
          : data?.hubs || data?.data || [];
        const operational = list.filter((hub) => hub.isOperational !== false);
        setHubs(operational);
        if (operational.length > 0) {
          setOriginHubId((prev) => prev || operational[0]._id);
        }
      } catch (err) {
        if (ignore) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load operational hubs. Please try again.');
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  // Derived during render (not stored in separate state)
  const parsedWeight = Number(weightKg);
  const hasValidWeight =
    weightKg !== '' && !Number.isNaN(parsedWeight) && parsedWeight > 0;
  const estimatedCharge = hasValidWeight
    ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');

    if (!originHubId) {
      setError('Please select an operational origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Please enter a destination city.');
      return;
    }
    if (!hasValidWeight) {
      setError('Weight must be greater than 0 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/api/v1/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        },
      });
      const created = data?.parcel || data?.data || data;
      const trackingId = created?.trackingId || data?.trackingId;
      setBookedTrackingId(trackingId || 'Booked');
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Failed to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-card">
      <h1>Book a Parcel</h1>
      <p className="subtitle">
        Schedule a pickup from an operational SwiftParcel hub.
      </p>

      {error && <div className="error-banner">{error}</div>}
      {bookedTrackingId && (
        <div className="success-banner">
          Parcel booked! Tracking ID: <strong>{bookedTrackingId}</strong>.{' '}
          <button
            type="button"
            className="inline-link-btn"
            onClick={() => navigate('/my-parcels')}
          >
            View in My Parcels
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-group">
          <label htmlFor="origin-hub">Origin Hub</label>
          <select
            id="origin-hub"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            disabled={hubsLoading || hubs.length === 0}
            required
          >
            {hubsLoading ? (
              <option value="">Loading hubs...</option>
            ) : hubs.length === 0 ? (
              <option value="">No operational hubs available</option>
            ) : (
              hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} — {hub.city} ({hub.pincode})
                </option>
              ))
            )}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="destination-city">Destination City</label>
          <input
            id="destination-city"
            type="text"
            placeholder="e.g. Mumbai"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="weight-kg">Weight (kg)</label>
          <input
            id="weight-kg"
            type="number"
            step="0.1"
            min="0.1"
            placeholder="e.g. 2"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="service-type">Service Type</label>
          <select
            id="service-type"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            <option value="standard">Standard</option>
            <option value="express">Express (1.5x faster &amp; priority)</option>
          </select>
        </div>

        <div className="estimate-box" aria-live="polite">
          Estimated charge: <strong>₹{estimatedCharge}</strong>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || hubsLoading}
        >
          {submitting ? 'Booking…' : 'Confirm Booking'}
        </button>
      </form>
    </section>
  );
}
