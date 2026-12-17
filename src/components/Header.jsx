import React from "react";
import { useEffect, useState } from "react";
import { ArrowUpRight, Bell, Menu, User, X } from "lucide-react";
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
    notificationError,
    signOut,
    unreadCount,
  } = useAuth();
  const userDisplayName = user
    ? user.name ||
      [user.first_name, user.last_name].filter(Boolean).join(" ") ||
      user.email ||
      "Account"
    : "";

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  async function handleSignOut() {
    setLogoutError("");
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      setLogoutError(error.message || "Signed out locally; server-side cleanup failed.");
      setMenuOpen(true);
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
        <div className="header-controls">
          {user ? (
            <>
              <span className="nav-user-chip" title={userDisplayName}>
                <User aria-hidden="true" size={13} />
                <span>{userDisplayName}</span>
              </span>
              <NavLink
                aria-label={user.is_staff ? "Enquiries" : "My enquiries"}
                className="nav-enquiries-quick"
                onClick={() => setMenuOpen(false)}
                title={notificationError || (user.is_staff ? "Enquiries" : "My enquiries")}
                to="/enquiries"
              >
                <Bell aria-hidden="true" size={18} />
                {unreadCount > 0 && (
                  <span aria-label={`${unreadCount} unread`} className="nav-notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </NavLink>
              <button
                className="nav-auth-quick"
                onClick={handleSignOut}
                type="button"
              >
                Log out
              </button>
            </>
          ) : (
            <NavLink
              className="nav-auth-quick"
              onClick={() => setMenuOpen(false)}
              to="/login"
            >
              Log in
            </NavLink>
          )}
          <button
            aria-expanded={menuOpen}
            aria-controls="site-navigation"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            type="button"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        {menuOpen && (
          <button
            aria-label="Close navigation menu"
            className="nav-scrim"
            onClick={() => setMenuOpen(false)}
            type="button"
          />
        )}
        <nav
          className={`main-nav${menuOpen ? " is-open" : ""}`}
          id="site-navigation"
        >
          <div className="nav-drawer-header">
            <NavLink
              className="nav-drawer-brand"
              onClick={() => setMenuOpen(false)}
              to="/"
            >
              <img
                alt="VASL Designer Lounge"
                className="nav-drawer-logo"
                src="/assets/vasl-logo.png"
              />
              <span className="nav-drawer-brand-name">
                VASL <span>DESIGNER LOUNGE</span>
              </span>
            </NavLink>
            {user && (
              <div className="nav-drawer-user">
                <User aria-hidden="true" size={14} />
                <div className="nav-drawer-user-copy">
                  <strong>{userDisplayName}</strong>
                  {user.email && user.email !== userDisplayName && <span>{user.email}</span>}
                </div>
              </div>
            )}
          </div>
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
          {!user && (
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
            <>
              <span className="nav-user-desktop" title={userDisplayName}>
                <User aria-hidden="true" size={14} />
                <span>{userDisplayName}</span>
              </span>
              <button className="nav-auth-button" onClick={handleSignOut} type="button">
                Log out
              </button>
            </>
          )}
          <NavLink
            className="nav-cta"
            onClick={() => setMenuOpen(false)}
            to="/address"
          >
            Visit us <ArrowUpRight size={14} />
          </NavLink>
          {logoutError && <span className="nav-auth-error">{logoutError}</span>}
        </nav>
      </div>
    </header>
  );
}
