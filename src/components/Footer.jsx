import React from "react";
import { ArrowUpRight, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { NavLink } from "react-router-dom";
import useResource from "../hooks/useResource.js";
import { formatBranchHours } from "../lib/branchHours.js";
import { isSet } from "../lib/api.js";

export default function Footer() {
  const { data: business, loading, error } = useResource("/business");

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <img src="/assets/vasl-logo.png" alt="VASL Designer Lounge" />
          <p>Find your fit. Find your own way.</p>
        </div>
        <div className="footer-column">
          <span className="footer-label">Explore</span>
          <NavLink to="/about">About us</NavLink>
          <NavLink to="/outlets">Our outlets</NavLink>
          <NavLink to="/address">Our address</NavLink>
          <NavLink to="/reviews">Customer reviews</NavLink>
          <NavLink to="/contact">Contact us</NavLink>
        </div>
        <div className="footer-column">
          <span className="footer-label">Get in touch</span>
          {loading && (
            <span aria-live="polite" className="footer-muted footer-loading" role="status">
              Loading details…
            </span>
          )}
          {error && (
            <span className="footer-muted">
              Start the backend API to load contact details.
            </span>
          )}
          {!loading && !error && !business?.phone && !business?.email && (
            <span className="footer-muted">
              Add your contact details to the business settings.
            </span>
          )}
          {isSet(business?.phone) && (
            <a href={`tel:${business.phone}`}>
              <Phone size={14} /> {business.phone}
            </a>
          )}
          {isSet(business?.whatsapp) && (
            <a
              href={`https://wa.me/${business.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp <ArrowUpRight size={13} />
            </a>
          )}
          {isSet(business?.email) && (
            <a href={`mailto:${business.email}`}>
              <Mail size={14} /> {business.email}
            </a>
          )}
          {business?.branches?.length ? business.branches.map((branch) => (
            <div className="footer-branch" key={branch.id}>
              <a className="footer-muted" href={branch.mapsUrl} rel="noreferrer" target="_blank">
                <MapPin size={14} /> {branch.name}: {branch.address}
              </a>
              <span className="footer-muted">{formatBranchHours(branch)}</span>
            </div>
          )) : isSet(business?.address) && (
            <span className="footer-muted"><MapPin size={14} /> {business.address}</span>
          )}
        </div>
        <div className="footer-column">
          <span className="footer-label">Follow along</span>
          <NavLink to="/instagram">
            <Instagram size={15} /> Our Instagram
          </NavLink>
          <a href="https://www.instagram.com/vasldesignerlounge/" target="_blank" rel="noreferrer">
            Open Instagram <ArrowUpRight size={13} />
          </a>
          {isSet(business?.facebook) && (
            <a href={business.facebook} target="_blank" rel="noreferrer">
              Facebook <ArrowUpRight size={13} />
            </a>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} VASL Designer Lounge</span>
        <span>
          Developed by{" "}
          <a
            href="https://portfolio-imad-roan.vercel.app/"
            target="_blank"
            rel="noreferrer"
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--gold, #e0d3bd)";
              e.currentTarget.style.color = "var(--dark, #141412)";
              e.currentTarget.style.borderColor = "var(--gold, #e0d3bd)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(224, 211, 189, 0.12)";
              e.currentTarget.style.color = "var(--gold, #e0d3bd)";
              e.currentTarget.style.borderColor = "rgba(224, 211, 189, 0.35)";
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "2px 10px",
              borderRadius: "999px",
              background: "rgba(224, 211, 189, 0.12)",
              border: "1px solid rgba(224, 211, 189, 0.35)",
              color: "var(--gold, #e0d3bd)",
              fontWeight: 600,
              textDecoration: "none",
              transition: "all 0.2s ease",
            }}
          >
            Imad Baig <ArrowUpRight size={12} />
          </a>
        </span>
        <span>Wear your presence.</span>
      </div>
    </footer>
  );
}
