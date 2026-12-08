import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function NavBar() {
  const { customer, role, token, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="topbar">
      <Link className="brand" to="/">
        <span className="brand-mark">S</span>
        <span>SwiftParcel</span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        {token ? (
          <>
            <NavLink to="/book">Book a parcel</NavLink>
            <NavLink to="/my-parcels">My parcels</NavLink>
            {role === "agent" && <NavLink to="/agent">Agent panel</NavLink>}
            <span className="nav-greeting">Hi, {customer?.name || "there"}</span>
            <button className="nav-logout" type="button" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/">Log in</NavLink>
        )}
      </nav>
    </header>
  );
}

export default NavBar;
