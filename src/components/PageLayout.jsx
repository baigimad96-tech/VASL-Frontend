import React from "react";
import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";
import { useAuth } from "../auth/AuthContext.jsx";
import useResource from "../hooks/useResource.js";
import { applyRouteSeo } from "../lib/seo.js";

export default function PageLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { pushToast, dismissPushToast } = useAuth();
  const { data: business } = useResource("/business");
  const { data: reviews } = useResource("/reviews");

  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
      setShowTop(window.scrollY > 700);
      if (window.scrollY < 1200) {
        document.documentElement.style.setProperty("--sy", String(window.scrollY));
      }
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // fade-in sections as they enter the viewport
    const targets = document.querySelectorAll(
      ".story-copy, .purpose-grid > *, .contact-info-item, .review-card, .outlet-card, .stat, .footer-column, .about-image-break",
    );
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.12 },
    );
    targets.forEach((el) => {
      el.classList.add("fx-reveal");
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    // 3D tilt on cards (mouse devices only)
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const sel = ".product-card, .outlet-card, .promise-card, .review-card";
    function move(event) {
      const card = event.target.closest?.(sel);
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - 0.5;
      const y = (event.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--ry", `${x * 8}deg`);
      card.style.setProperty("--rx", `${-y * 8}deg`);
      card.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
      card.style.setProperty("--my", `${(y + 0.5) * 100}%`);
    }
    function leave(event) {
      const card = event.target.closest?.(sel);
      if (!card) return;
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--rx", "0deg");
    }
    document.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseout", leave, { passive: true });
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseout", leave);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  useEffect(() => {
    applyRouteSeo(location.pathname, { business, reviews });
  }, [location.pathname, business, reviews]);

  return (
    <>
      <div aria-hidden="true" className="scroll-progress" style={{ transform: `scaleX(${progress})` }} />
      <Header />
      {pushToast && (
        <aside aria-live="polite" className="push-live-toast" role="status">
          <button
            className="push-live-toast-content"
            onClick={() => navigate(pushToast.url)}
            type="button"
          >
            <strong>{pushToast.title}</strong>
            <span>{pushToast.body}</span>
          </button>
          <button
            aria-label="Dismiss notification"
            className="push-live-toast-dismiss"
            onClick={dismissPushToast}
            type="button"
          >
            Dismiss
          </button>
        </aside>
      )}
      <main className="page-transition" key={location.pathname}>
        <Outlet />
      </main>
      <Footer />
      <a
        aria-label="Chat on WhatsApp"
        className="whatsapp-fab"
        href="https://wa.me/918085103128"
        rel="noreferrer"
        target="_blank"
      >
        <svg fill="currentColor" height="26" viewBox="0 0 24 24" width="26">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.2c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.4.1.1.1.6-.1 1.1Z" />
        </svg>
      </a>
      <button
        aria-label="Back to top"
        className={`back-to-top${showTop ? " is-visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        type="button"
      >
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18">
          <path d="m18 15-6-6-6 6" />
        </svg>
      </button>
    </>
  );
}
