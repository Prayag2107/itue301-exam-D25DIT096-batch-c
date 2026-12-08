const statusColors = {
  booked: "blue",
  "in-transit": "orange",
  "out-for-delivery": "purple",
  delivered: "green",
  cancelled: "grey",
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-heading">
        <div>
          <p className="eyebrow">TRACKING ID</p>
          <h3>{trackingId}</h3>
        </div>
        <span className={`status-pill status-${statusColors[status] || "grey"}`}>
          {status}
        </span>
      </div>
      <div className="parcel-details">
        <div>
          <span className="detail-label">Destination</span>
          <strong>{destinationCity}</strong>
        </div>
        <div>
          <span className="detail-label">Weight</span>
          <strong>{weightKg} kg</strong>
        </div>
        <div>
          <span className="detail-label">Service</span>
          <strong>{serviceType}</strong>
          {serviceType === "express" && <span className="express-tag">EXPRESS</span>}
        </div>
        <div>
          <span className="detail-label">Charge</span>
          <strong>₹{charge}</strong>
        </div>
      </div>
      {status === "booked" && (
        <button className="text-button cancel-button" type="button" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}

export default ParcelCard;
