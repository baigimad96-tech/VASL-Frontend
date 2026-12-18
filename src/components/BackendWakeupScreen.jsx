import React, { useEffect, useState } from "react";
import { API_URL } from "../lib/api.js";
import "./BackendWakeupScreen.css";

const RETRY_INTERVAL_MS = 5000;
const REQUEST_TIMEOUT_MS = 4500;

export default function BackendWakeupScreen() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let retryTimer = null;

    async function checkBackend() {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      try {
        const response = await fetch(`${API_URL}/`, {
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
      <div className="vasl-wakeup-card">
        <h1 className="vasl-wakeup-brand">VASL</h1>
        <p className="vasl-wakeup-subtitle">Designer Lounge</p>
        <div aria-hidden="true" className="vasl-wakeup-spinner" />
        <p className="vasl-wakeup-status">Waking up the lounge…</p>
        <p className="vasl-wakeup-hint">
         We're getting things ready for you. Your VASL experience will be available shortly.
        </p>
      </div>
    </div>
  );
}
