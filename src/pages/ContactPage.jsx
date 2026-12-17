import React from "react";
import { useState } from "react";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import PageIntro from "../components/PageIntro.jsx";
import useResource from "../hooks/useResource.js";
import { API_URL, apiRequest, isSet } from "../lib/api.js";
import { formatBranchHours } from "../lib/branchHours.js";

function ContactDetails() {
  const { data: business, loading, error } = useResource("/business");

  if (loading) {
    return (
      <p className="contact-loading" aria-live="polite">
        Loading contact details…
      </p>
    );
  }

  if (error) {
    return (
      <p className="error-message" aria-live="polite">
        Couldn't load contact details. Check that the backend API is running at{" "}
        {API_URL} and try refreshing.
      </p>
    );
  }

  const address = business.branches?.length
    ? business.branches
        .map((branch) => `${branch.name}: ${branch.address} · ${formatBranchHours(branch)}`)
        .join(" | ")
    : business.address;
  const details = [
    { icon: Phone, label: "Phone", value: business.phone, href: `tel:${business.phone}` },
    {
      icon: Phone,
      label: "WhatsApp",
      value: business.whatsapp,
      href: `https://wa.me/${business.whatsapp?.replace(/\D/g, "")}`,
    },
    { icon: Mail, label: "Email", value: business.email, href: `mailto:${business.email}` },
    { icon: MapPin, label: "Address", value: address, href: "" },
  ];

  return (
    <div className="contact-info-list">
      {details.map(({ icon: Icon, label, value, href }) => (
        <div className="contact-info-item" key={label}>
          <span className="contact-info-icon">
            <Icon size={17} />
          </span>
          <div>
            <span className="contact-info-label">{label}</span>
            {href && isSet(value) ? (
              <a className="contact-info-value" href={href}>
                {value}
              </a>
            ) : (
              <span className="contact-info-value">
                {isSet(value) ? value : "Add your details to the business settings"}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ContactPage() {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ type: "", message: "" });
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());

    try {
      setSubmitting(true);
      await apiRequest("/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          createdAt: new Date().toISOString(),
        }),
      });
      setStatus({
        type: "success",
        message:
          "Thank you for reaching out. Your message has been received—we'll be in touch.",
      });
      form.reset();
    } catch (error) {
      setStatus({
        type: "error",
        message: `${error.message} Please check your connection and try again.`,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageIntro
        copy="A question, a thought, a hello—we'd be glad to hear from you."
        eyebrow="LET'S TALK"
        title={
          <>
            Something
            <br />
            <em>on your mind?</em>
          </>
        }
      />
      <section className="contact-section cream-section">
        <div className="contact-copy">
          <span className="eyebrow">GET IN TOUCH</span>
          <h2>We’re listening.</h2>
          <p>
            Want to know more about a collection or plan a visit? Send us a
            note or reach out directly. We’ll be happy to help.
          </p>
          <ContactDetails />
        </div>
        {user ? (
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-heading">
              <span className="eyebrow">SEND US A NOTE</span>
              <p>We’ll get back to you as soon as we can.</p>
            </div>
            <label>
              Your name <span aria-hidden="true">*</span>
              <input
                autoComplete="name"
                defaultValue={user.name}
                maxLength={100}
                name="name"
                required
              />
            </label>
            <label>
              Email address <span aria-hidden="true">*</span>
              <input
                autoComplete="email"
                defaultValue={user.email}
                maxLength={254}
                name="email"
                required
                type="email"
              />
            </label>
            <label>
              Phone number <span className="optional">(optional)</span>
              <input autoComplete="tel" maxLength={30} name="phone" type="tel" />
            </label>
            <label>
              How can we help? <span aria-hidden="true">*</span>
              <textarea maxLength={2000} name="message" required rows={4} />
            </label>
            <p className="form-privacy">
              By submitting, you agree that we may use your details to respond to
              this enquiry.
            </p>
            {status.message && (
              <p
                aria-live="polite"
                className={
                  status.type === "success" ? "success-message" : "error-message"
                }
                role="status"
              >
                {status.message}
              </p>
            )}
            <button
              className="button button-dark form-submit"
              disabled={submitting}
              type="submit"
            >
              {submitting ? "Sending your note…" : "Send your note"}
              {!submitting && <ArrowRight size={16} />}
            </button>
          </form>
        ) : (
          <div className="contact-form auth-required">
            <div className="form-heading">
              <span className="eyebrow">KEEP TRACK OF YOUR MESSAGE</span>
              <p>Log in or create an account to send an enquiry and see the VASL team’s replies in your account.</p>
            </div>
            <Link
              className="button button-dark"
              state={{ from: { pathname: "/contact" } }}
              to="/login"
            >
              Log in to continue
            </Link>
            <Link className="text-button" to="/signup">Create an account</Link>
          </div>
        )}
      </section>
      <div className="contact-map-placeholder">
        <MapPin size={22} strokeWidth={1.4} />
        <p>
          {status.type === "success"
            ? "Thank you for your enquiry."
            : "More than a good fit. Come find us in person."}
        </p>
        <Link className="text-link" to="/address">
          Find our address <ArrowRight size={15} />
        </Link>
      </div>
    </>
  );
}
