import React, { useEffect, useState } from "react";
import { API_URL } from "../lib/api.js";
import "./BackendWakeupScreen.css";

const RETRY_INTERVAL_MS = 5000;
const REQUEST_TIMEOUT_MS = 8000;
const CAROUSEL_INTERVAL_MS = 3500;

const CAROUSEL_SLIDES = [
  {
    src: "/images/vasl/products/vasl-look-01.jpg",
    alt: "VASL Designer Lounge signature menswear look 1",
    caption: "Bespoke Tailoring",
  },
  {
    src: "/images/vasl/products/vasl-look-02.jpg",
    alt: "VASL Designer Lounge signature menswear look 2",
    caption: "Heritage Sherwanis",
  },
  {
    src: "/images/vasl/products/vasl-look-03.jpg",
    alt: "VASL Designer Lounge signature menswear look 3",
    caption: "Modern Bandhgalas",
  },
  {
    src: "/images/vasl/products/vasl-look-04.jpg",
    alt: "VASL Designer Lounge signature menswear look 4",
    caption: "Evening Tuxedos",
  },
  {
    src: "/images/vasl/products/vasl-look-05.jpg",
    alt: "VASL Designer Lounge signature menswear look 5",
    caption: "Artisanal Craft",
  },
];

export default function BackendWakeupScreen() {
  const [isReady, setIsReady] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const slideTimer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, CAROUSEL_INTERVAL_MS);

    return () => window.clearInterval(slideTimer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let retryTimer = null;
    const baseUrl = API_URL.replace(/\/+$/, "");

    async function checkBackend() {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const response = await fetch(`${baseUrl}/`, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!cancelled && response.status < 500) {
          setIsReady(true);
          return;
        }
      } catch {
        // Backend is still sleeping or unreachable; retry in 5 seconds.
      } finally {
        window.clearTimeout(timeoutId);
      }

      if (!cancelled) {
        retryTimer = window.setTimeout(checkBackend, RETRY_INTERVAL_MS);
      }
    }

    checkBackend();

    return () => {
      cancelled = true;
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
      }
    };
  }, []);

  if (isReady) {
    return null;
  }

  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="vasl-wakeup-overlay"
      role="status"
    >
      <div className="vasl-wakeup-carousel" aria-hidden="true">
        {CAROUSEL_SLIDES.map((slide, index) => (
          <div
            key={slide.src}
            className={`vasl-wakeup-slide${index === activeSlide ? " is-active" : ""}`}
          >
            <img
              src={slide.src}
              alt={slide.alt}
              className="vasl-wakeup-slide-img"
              loading="eager"
            />
          </div>
        ))}
        <div className="vasl-wakeup-scrim" />
      </div>

      <div className="vasl-wakeup-card">
        <h1 className="vasl-wakeup-brand">VASL</h1>
        <p className="vasl-wakeup-subtitle">Designer Lounge</p>
        <p className="vasl-wakeup-caption">
          {CAROUSEL_SLIDES[activeSlide].caption}
        </p>
        <div className="vasl-wakeup-loader-row">
          <span aria-hidden="true" className="vasl-wakeup-spinner" />
          <p className="vasl-wakeup-status">Preparing your experience...</p>
        </div>
        <div className="vasl-wakeup-dots" aria-hidden="true">
          {CAROUSEL_SLIDES.map((slide, index) => (
            <span
              key={slide.src}
              className={`vasl-wakeup-dot${index === activeSlide ? " is-active" : ""}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
