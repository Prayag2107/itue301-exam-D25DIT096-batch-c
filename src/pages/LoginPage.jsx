import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest, unwrapApiData } from "../services/api.js";

function LoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (token) {
    return <Navigate to="/book" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      if (isRegistering) {
        await apiRequest("/api/v1/auth/register", {
          method: "POST",
          body: {
            name: name.trim(),
            email: email.trim(),
            password,
            phone: phone.trim(),
          },
        });
        setIsRegistering(false);
        setNotice("Account created. Sign in with your email and password.");
        return;
      }

      const responseBody = await apiRequest("/api/v1/auth/login", {
        method: "POST",
        body: { email: email.trim(), password },
      });
      const responseData = unwrapApiData(responseBody);
      const authenticatedUser = responseData?.customer || responseData?.user;
      const tokenValue = responseData?.token || responseData?.accessToken;
      const authenticatedRole = authenticatedUser?.role || responseData?.role;

      if (!authenticatedUser || !tokenValue || !authenticatedRole) {
        throw new Error("The server returned incomplete login details.");
      }

      login(authenticatedUser, tokenValue, authenticatedRole);
      navigate(authenticatedRole === "agent" ? "/agent" : "/book", { replace: true });
    } catch (requestError) {
      setError(
        requestError.status
          ? requestError.message
          : "Unable to reach SwiftParcel. Check that the API is running, then try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="login-layout">
      <div className="login-copy">
        <p className="eyebrow">COURIER BOOKING & TRACKING</p>
        <h1>Your delivery,<br />in good hands.</h1>
        <p className="muted-copy">
          Book a pickup and follow every parcel from hub to doorstep.
        </p>
        <div className="login-stat-row">
          <span><strong>Simple</strong><small>parcel booking</small></span>
          <span><strong>Clear</strong><small>delivery updates</small></span>
        </div>
      </div>
      <form className="panel login-panel" onSubmit={handleSubmit}>
        <div className="panel-heading">
          <p className="eyebrow">WELCOME TO SWIFTPARCEL</p>
          <h2>{isRegistering ? "Create your account" : "Sign in to continue"}</h2>
          <p className="muted-copy">
            {isRegistering ? "Create a customer account to start booking deliveries." : "Sign in to open your SwiftParcel workspace."}
          </p>
        </div>
        {isRegistering && (
          <>
            <label>
              Your name
              <input
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Asha Patel"
              />
            </label>
            <label>
              Phone number
              <input
                autoComplete="tel"
                inputMode="tel"
                required
                pattern="\+?[0-9]{10,15}"
                title="Enter 10 to 15 digits, optionally starting with +."
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="e.g. 9876543210"
              />
            </label>
          </>
        )}
        <label>
          Email address
          <input
            autoComplete="email"
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Password
          <input
            autoComplete={isRegistering ? "new-password" : "current-password"}
            required
            minLength={isRegistering ? 8 : undefined}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
          />
        </label>
        <button className="primary-button full-button" type="submit" disabled={loading}>
          {loading ? "Please wait..." : isRegistering ? "Create account" : "Sign in"}
        </button>
        {error && <p className="error-message" role="alert">{error}</p>}
        {notice && <p className="success-message" role="status">{notice}</p>}
        <p className="form-note">
          {isRegistering ? "New accounts are created with the customer role." : "Use your registered email and password."}
        </p>
        <button
          className="text-button auth-mode-toggle"
          type="button"
          onClick={() => {
            setIsRegistering((current) => !current);
            setError("");
            setNotice("");
          }}
        >
          {isRegistering ? "Already have an account? Sign in" : "New to SwiftParcel? Create an account"}
        </button>
      </form>
    </section>
  );
}

export default LoginPage;
