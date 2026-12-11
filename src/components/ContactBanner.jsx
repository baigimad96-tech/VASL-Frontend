import React from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function ContactBanner() {
  return (
    <section className="contact-banner cream-section">
      <div>
        <span className="eyebrow">WE’D LOVE TO SEE YOU</span>
        <h2>Make a day of it.</h2>
        <p>Good conversation. Better clothes. Your own kind of style.</p>
      </div>
      <Link className="button button-dark" to="/contact">
        Say hello <ArrowRight size={16} />
      </Link>
    </section>
  );
}
