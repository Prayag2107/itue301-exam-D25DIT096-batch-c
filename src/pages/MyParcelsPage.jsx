import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest, unwrapApiData } from "../services/api.js";

const statuses = ["booked", "in-transit", "out-for-delivery", "delivered", "cancelled"];

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const controller = new AbortController();

    async function loadParcels() {
      setLoading(true);
      setError("");
      try {
        const responseBody = await apiRequest("/api/v1/parcels/my", {
          token,
          signal: controller.signal,
        });
        const responseData = unwrapApiData(responseBody);
        const receivedParcels = Array.isArray(responseData)
          ? responseData
          : responseData?.parcels;

        if (!Array.isArray(receivedParcels)) {
          throw new Error("The server returned an invalid parcel list.");
        }
        setParcels(receivedParcels);
      } catch (requestError) {
        if (requestError.name === "AbortError") {
          return;
        }
        if (requestError.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setError("Unable to load your parcels. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadParcels();
    return () => controller.abort();
  }, [token, logout, navigate]);

  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    const parcelId = parcel?._id || parcel?.id;
    if (!parcelId) {
      setError("Unable to load your parcels. Please try again.");
      return;
    }

    setError("");
    try {
      const responseBody = await apiRequest(`/api/v1/parcels/${encodeURIComponent(parcelId)}/cancel`, {
        token,
        method: "PATCH",
      });
      const responseData = unwrapApiData(responseBody);
      const updatedParcel = responseData?.parcel || responseData;
      if (!updatedParcel || typeof updatedParcel !== "object" || !updatedParcel.trackingId) {
        throw new Error("The server returned an invalid parcel update.");
      }
      setParcels((current) =>
        current.map((item) =>
          item.trackingId === trackingId ? updatedParcel : item,
        ),
      );
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError("Unable to load your parcels. Please try again.");
    }
  }

  const filteredParcels = statusFilter === "All"
    ? parcels
    : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="content-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR SHIPMENTS</p>
          <h1>My parcels</h1>
          <p className="muted-copy">Keep an eye on every delivery you’ve booked.</p>
        </div>
        <span className="count-chip">{parcels.length} {parcels.length === 1 ? "parcel" : "parcels"}</span>
      </div>

      <div className="parcel-toolbar">
        <label className="status-filter">
          Filter by status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>All</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}
      {loading ? (
        <div className="panel empty-state" role="status">Loading your parcels...</div>
      ) : !error && parcels.length === 0 ? (
        <div className="panel empty-state">
          <span className="empty-icon">↗</span>
          <h2>No parcels yet</h2>
          <p className="muted-copy">Once you book a delivery, it’ll show up here.</p>
        </div>
      ) : parcels.length > 0 && filteredParcels.length === 0 ? (
        <div className="panel empty-state">
          <h2>No matching parcels</h2>
          <p className="muted-copy">Try selecting a different status.</p>
        </div>
      ) : filteredParcels.length > 0 ? (
        <div className="parcel-list">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              {...parcel}
              onCancel={cancelParcel}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default MyParcelsPage;
