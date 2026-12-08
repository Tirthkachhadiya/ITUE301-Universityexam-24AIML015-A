import { useState } from 'react';
import { loadParcels, saveParcels } from '../data/mockData';

const AGENT_STATUSES = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function AgentPanel() {
  const [parcels, setParcels] = useState(() => loadParcels());

  const handleStatusChange = (trackingId, nextStatus) => {
    setParcels((prev) => {
      const updated = prev.map((parcel) =>
        parcel.trackingId === trackingId
          ? { ...parcel, status: nextStatus }
          : parcel
      );
      saveParcels(updated);
      return updated;
    });
  };

  return (
    <section className="page-section">
      <div className="section-header">
        <h1>Agent Delivery Panel</h1>
        <span className="count-pill">{parcels.length} active records</span>
      </div>

      <div className="table-wrapper">
        <table className="agent-table">
          <thead>
            <tr>
              <th>Tracking ID</th>
              <th>Destination</th>
              <th>Weight</th>
              <th>Service</th>
              <th>Charge</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {parcels.map((parcel) => (
              <tr key={parcel.trackingId}>
                <td>
                  <strong>{parcel.trackingId}</strong>
                </td>
                <td>{parcel.destinationCity}</td>
                <td>{parcel.weightKg} kg</td>
                <td className="capitalize">{parcel.serviceType}</td>
                <td>₹{parcel.charge}</td>
                <td>
                  <select
                    aria-label={`Status for ${parcel.trackingId}`}
                    value={parcel.status}
                    onChange={(e) =>
                      handleStatusChange(parcel.trackingId, e.target.value)
                    }
                  >
                    {AGENT_STATUSES.map((statusOption) => (
                      <option key={statusOption} value={statusOption}>
                        {statusOption}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
