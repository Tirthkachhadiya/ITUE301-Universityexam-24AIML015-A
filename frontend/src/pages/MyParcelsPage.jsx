import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';
import { loadParcels, saveParcels } from '../data/mockData';

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(() => loadParcels());

  const handleCancel = (trackingId) => {
    setParcels((prev) => {
      const updated = prev.map((parcel) =>
        parcel.trackingId === trackingId && parcel.status === 'booked'
          ? { ...parcel, status: 'cancelled' }
          : parcel
      );
      saveParcels(updated);
      return updated;
    });
  };

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>My Parcels</h1>
        <span className="count-pill">{parcels.length} shipments</span>
      </div>

      {parcels.length === 0 ? (
        <p className="empty-state">No parcels booked yet.</p>
      ) : (
        <div className="parcel-grid">
          {parcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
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
