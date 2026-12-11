import React, { useEffect } from "react";
import { ArrowUpRight, Instagram } from "lucide-react";

const INSTAGRAM_URL = "https://www.instagram.com/vasldesignerlounge/";

export default function InstagramPage() {
  useEffect(() => {
    const processEmbeds = () => window.instgrm?.Embeds?.process?.();
    const existingScript = document.querySelector(
      'script[src="https://www.instagram.com/embed.js"]',
    );

    if (existingScript) {
      processEmbeds();
      return undefined;
    }

    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    script.onload = processEmbeds;
    document.body.appendChild(script);

    return undefined;
  }, []);

  return (
    <section className="instagram-page">
      <div className="instagram-page-heading">
        <span className="eyebrow">FOLLOW THE VASL WORLD</span>
        <h1>Our <em>Instagram.</em></h1>
        <p>
          Discover VASL looks, details and moments. Explore our official
          Instagram profile below.
        </p>
        <a
          className="button button-dark instagram-profile-link"
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
        >
          <Instagram size={16} /> @vasldesignerlounge <ArrowUpRight size={15} />
        </a>
      </div>

      <div className="instagram-embed-shell">
        <blockquote
          className="instagram-media"
          data-instgrm-permalink={INSTAGRAM_URL}
          data-instgrm-version="14"
          style={{
            background: "#fff",
            border: 0,
            borderRadius: 0,
            boxShadow: "none",
            margin: "0 auto",
            maxWidth: "100%",
            minWidth: "280px",
            padding: 0,
            width: "100%",
          }}
        >
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
            View this profile on Instagram
          </a>
        </blockquote>
      </div>

      <p className="instagram-note">
        Instagram controls which profile preview and posts are available to
        display here. If the preview does not load, use the button above to
        open the full profile directly.
      </p>
    </section>
  );
}
