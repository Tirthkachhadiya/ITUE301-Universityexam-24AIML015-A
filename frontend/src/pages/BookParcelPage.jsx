import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INITIAL_HUBS, loadParcels, saveParcels } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { customer } = useAuth();
  const navigate = useNavigate();

  const operationalHubs = INITIAL_HUBS.filter((hub) => hub.isOperational);

  const [originHubId, setOriginHubId] = useState(
    operationalHubs[0]?._id || ''
  );
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  // Derived during render (not stored in separate state)
  const parsedWeight = Number(weightKg);
  const hasValidWeight =
    weightKg !== '' && !Number.isNaN(parsedWeight) && parsedWeight > 0;
  const estimatedCharge = hasValidWeight
    ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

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

    const trackingId = `SP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newParcel = {
      trackingId,
      customerName: customer?.name || 'Customer',
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg: parsedWeight,
      serviceType,
      charge: estimatedCharge,
      status: 'booked',
    };

    const existing = loadParcels();
    saveParcels([newParcel, ...existing]);
    setBookedTrackingId(trackingId);
    setDestinationCity('');
    setWeightKg('');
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
            required
          >
            {operationalHubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} — {hub.city} ({hub.pincode})
              </option>
            ))}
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

        <button type="submit" className="btn btn-primary">
          Confirm Booking
        </button>
      </form>
    </section>
  );
}
