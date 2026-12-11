import React from "react";

export default function PageIntro({ eyebrow, title, copy, image, imageAlt }) {
  return (
    <section className="page-intro dark-section">
      <div className="page-intro-copy">
        <span className="eyebrow eyebrow-light">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{copy}</p>
      </div>
      {image && (
        <div className="page-intro-image">
          <img src={image} alt={imageAlt || ""} />
        </div>
      )}
    </section>
  );
}
