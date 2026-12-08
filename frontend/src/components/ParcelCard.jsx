const STATUS_COLOUR_MAP = {
  booked: {
    label: 'Booked',
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#93c5fd',
  },
  'in-transit': {
    label: 'In Transit',
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fdba74',
  },
  'out-for-delivery': {
    label: 'Out for Delivery',
    backgroundColor: '#f3e8ff',
    color: '#7e22ce',
    borderColor: '#d8b4fe',
  },
  delivered: {
    label: 'Delivered',
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#86efac',
  },
  cancelled: {
    label: 'Cancelled',
    backgroundColor: '#f3f4f6',
    color: '#4b5563',
    borderColor: '#d1d5db',
  },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOUR_MAP[status] || STATUS_COLOUR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3 className="parcel-tracking-id">{trackingId}</h3>
        </div>
        <div className="parcel-badges">
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span
            className="status-pill"
            style={{
              backgroundColor: badgeStyle.backgroundColor,
              color: badgeStyle.color,
              borderColor: badgeStyle.borderColor,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <dl className="parcel-details">
        <div>
          <dt>Destination City</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service Type</dt>
          <dd className="capitalize">{serviceType}</dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd>₹{charge}</dd>
        </div>
      </dl>

      {status === 'booked' && (
        <div className="parcel-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel?.(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
