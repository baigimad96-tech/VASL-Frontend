import React from "react";
import { useEffect, useState } from "react";
import { ArrowUpRight, Bell, Menu, X } from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

const links = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Outlets", to: "/outlets" },
  { label: "Reviews", to: "/reviews" },
  { label: "Contact", to: "/contact" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    loading,
    notificationError,
    signOut,
    unreadCount,
  } = useAuth();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  async function handleSignOut() {
    setLogoutError("");
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      setLogoutError(error.message || "Signed out locally; server-side cleanup failed.");
    }
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <NavLink className="brand-lockup" to="/" aria-label="VASL home">
          <img
            className="brand-logo"
            src="/assets/vasl-logo.png"
            alt="VASL Designer Lounge"
          />
          <span className="brand-name">
            VASL <span>DESIGNER LOUNGE</span>
          </span>
        </NavLink>
        <button
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          type="button"
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav${menuOpen ? " is-open" : ""}`}>
          {links.map((link) => (
            <NavLink
              end={link.to === "/"}
              key={link.to}
              onClick={() => setMenuOpen(false)}
              to={link.to}
            >
              {link.label}
            </NavLink>
          ))}
          {user?.is_staff && (
            <NavLink onClick={() => setMenuOpen(false)} to="/dashboard">
              Dashboard
            </NavLink>
          )}
          {user && (
            <NavLink
              className="nav-notification-link"
              onClick={() => setMenuOpen(false)}
              title={notificationError || "Open your enquiries"}
              to="/enquiries"
            >
              <Bell aria-hidden="true" size={15} />
              {user.is_staff ? "Enquiries" : "My enquiries"}
              {unreadCount > 0 && (
                <span aria-label={`${unreadCount} unread`} className="nav-notification-badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </NavLink>
          )}
          {!loading && !user && (
            <>
              <NavLink onClick={() => setMenuOpen(false)} to="/login">
                Log in
              </NavLink>
              <NavLink onClick={() => setMenuOpen(false)} to="/signup">
                Sign up
              </NavLink>
            </>
          )}
          {user && (
            <button className="nav-auth-button" onClick={handleSignOut} type="button">
              Log out
            </button>
          )}
          <NavLink className="nav-cta" to="/address">
            Visit us <ArrowUpRight size={14} />
          </NavLink>
          {logoutError && <span className="nav-auth-error">{logoutError}</span>}
        </nav>
      </div>
    </header>
  );
}
