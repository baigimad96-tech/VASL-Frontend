import React from "react";
import { Clock3, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import ContactBanner from "../components/ContactBanner.jsx";
import PageIntro from "../components/PageIntro.jsx";
import useResource from "../hooks/useResource.js";
import { API_URL, isSet } from "../lib/api.js";

export default function AddressPage() {
  const { data: business, loading, error } = useResource("/business");
  return (
    <>
      <PageIntro
        copy="Good style is better in person. Find us, come by, and take your time."
        eyebrow="COME FIND US"
        image="/images/vasl/slides/slide-5.jpg"
        imageAlt="VASL designer menswear collection"
        title={
          <>
            We'd love
            <br />
            <em>to see you.</em>
          </>
        }
      />
      <section className="address-section cream-section">
        <div className="address-copy">
          <span className="eyebrow">THE VASL DESIGNER LOUNGE</span>
          <h2>A place to find your fit.</h2>
          <p>
            Step inside, explore our collection, and find a look that feels
            like you. We look forward to welcoming you.
          </p>
          {loading && (
            <p aria-live="polite" className="contact-loading">
              Loading our address…
            </p>
          )}
          {error && (
            <p aria-live="polite" className="error-message">
              Couldn't load our address. Check that the backend API is running at{" "}
              {API_URL} and try refreshing.
            </p>
          )}
          {!loading && (!error || business) && (
            <div className="address-details">
              <div className="address-detail">
                <span className="contact-info-icon">
                  <MapPin size={18} />
                </span>
                <div>
                  <span className="contact-info-label">Our branches</span>
                  <div className="branch-list">
                    {(business?.branches?.length ? business.branches : [{ name: "Moti Masjid Branch", address: business?.address, mapsUrl: business?.mapsUrl }, { name: "Trilanga Branch", address: business?.altAddress, mapsUrl: "https://share.google/f87Cg4S40WC0LYguz" }]).map((branch) => (
                      <div className="branch-item" key={branch.id || branch.name}>
                        <div>
                          <strong>{branch.name}</strong>
                          <p className="contact-info-value">{branch.address}</p>
                        </div>
                        {branch.mapsUrl && (
                          <a href={branch.mapsUrl} rel="noreferrer" target="_blank">Get directions <MapPin size={14} /></a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="address-detail">
                <span className="contact-info-icon">
                  <Clock3 size={18} />
                </span>
                <div>
                  <span className="contact-info-label">Opening hours</span>
                  <p className="contact-info-value">
                    {isSet(business?.openingHours)
                      ? business.openingHours
                      : "Add your opening hours to the business details"}
                  </p>
                </div>
              </div>

            </div>
          )}
        </div>
        <div className="address-image">
          <img
            src="/images/vasl/slides/slide-1.jpg"
            alt="VASL designer tuxedo collection"
            loading="lazy"
          />
          <span className="address-image-label">THE VASL COLLECTION</span>
        </div>
      </section>
      <section className="address-collection dark-section">
        <span className="eyebrow eyebrow-light">WHILE YOU’RE HERE</span>
        <h2>Take a look around first.</h2>
        <p>Explore the categories you'll find at our outlets.</p>
        <Link className="button button-cream" to="/outlets">
          Browse our outlets <MapPin size={16} />
        </Link>
      </section>
      <ContactBanner />
    </>
  );
}
