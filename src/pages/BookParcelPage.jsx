import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest, unwrapApiData } from "../services/api.js";

function calculateCharge(weightKg, serviceType) {
  const weight = Number(weightKg) || 0;
  const baseCharge = 50 + 20 * weight;
  return Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge);
}

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [originHub, setOriginHub] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [trackingId, setTrackingId] = useState("");
  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [hubError, setHubError] = useState("");
  const estimate = calculateCharge(weightKg, serviceType);
  const operationalHubs = hubs.filter((hub) => hub.isOperational);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHubs() {
      setLoadingHubs(true);
      setHubError("");
      try {
        const responseBody = await apiRequest("/api/v1/hubs", {
          token,
          signal: controller.signal,
        });
        const responseData = unwrapApiData(responseBody);
        if (!Array.isArray(responseData?.hubs)) {
          throw new Error("The server returned an invalid hub list.");
        }
        setHubs(responseData.hubs);
      } catch (requestError) {
        if (requestError.name === "AbortError") {
          return;
        }
        if (requestError.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setHubError("Unable to load pickup hubs. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoadingHubs(false);
        }
      }
    }

    loadHubs();
    return () => controller.abort();
  }, [token, logout, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setTrackingId("");
    try {
      const responseBody = await apiRequest("/api/v1/parcels", {
        token,
        method: "POST",
        body: {
          originHubId: originHub,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        },
      });
      const responseData = unwrapApiData(responseBody);
      const createdParcel = responseData?.parcel || responseData;
      if (!createdParcel?.trackingId) {
        throw new Error("The server did not return a tracking ID.");
      }
      setTrackingId(createdParcel.trackingId);
      setOriginHub("");
      setDestinationCity("");
      setWeightKg("");
      setServiceType("standard");
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError("Unable to book your parcel. Please check the details and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">NEW SHIPMENT</p>
          <h1>Book a parcel</h1>
          <p className="muted-copy">Add the delivery details and we’ll take it from here.</p>
        </div>
        <span className="step-indicator"><span>01</span> Parcel details</span>
      </div>
      <form className="panel booking-panel" onSubmit={handleSubmit}>
        <div className="form-section-title">
          <span className="section-icon">01</span>
          <div><h2>Where is it going?</h2><p>Choose your pickup hub and destination.</p></div>
        </div>
        <div className="form-grid">
          <label>
            Origin hub
            <select required value={originHub} onChange={(event) => setOriginHub(event.target.value)} disabled={loadingHubs || operationalHubs.length === 0}>
              <option value="" disabled>
                {loadingHubs ? "Loading hubs..." : operationalHubs.length > 0 ? "Select a pickup hub" : "No operational hubs"}
              </option>
              {operationalHubs.map((hub) => (
                <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>
              ))}
            </select>
          </label>
          <label>
            Destination city
            <input
              required
              value={destinationCity}
              onChange={(event) => setDestinationCity(event.target.value)}
              placeholder="e.g. Ahmedabad"
            />
          </label>
        </div>
        {hubError && <p className="error-message" role="alert">{hubError}</p>}
        <div className="form-section-title second-section">
          <span className="section-icon">02</span>
          <div><h2>Parcel & service</h2><p>Tell us what you’re sending.</p></div>
        </div>
        <div className="form-grid">
          <label>
            Weight (kg)
            <input
              required
              type="number"
              min="0.1"
              max="30"
              step="0.1"
              value={weightKg}
              onChange={(event) => setWeightKg(event.target.value)}
              placeholder="e.g. 2"
            />
          </label>
          <label>
            Service type
            <select value={serviceType} onChange={(event) => setServiceType(event.target.value)}>
              <option value="standard">Standard delivery</option>
              <option value="express">Express delivery</option>
            </select>
          </label>
        </div>
        <div className="estimate-bar">
          <div><span className="detail-label">Estimated charge</span><strong>₹{estimate}</strong></div>
          <p>{serviceType === "express" ? "Express delivery · priority handling" : "Standard delivery"}</p>
        </div>
        <div className="form-actions">
          <span className="form-note">Final charge is confirmed when your parcel is accepted.</span>
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Booking..." : "Book parcel"} <span aria-hidden="true">→</span>
          </button>
        </div>
        {error && <p className="error-message" role="alert">{error}</p>}
        {trackingId && (
          <p className="success-message" role="status">
            Parcel booked successfully. Tracking ID: <strong>{trackingId}</strong>
          </p>
        )}
      </form>
    </section>
  );
}

export default BookParcelPage;
