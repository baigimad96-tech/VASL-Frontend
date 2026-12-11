import React from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="not-found dark-section">
      <span className="eyebrow eyebrow-light">NOT THE RIGHT FIT?</span>
      <h1>Let’s find your way.</h1>
      <Link className="button button-cream" to="/">
        Back to home <ArrowRight size={16} />
      </Link>
    </section>
  );
}
