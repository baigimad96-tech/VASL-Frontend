import React from "react";
import PageIntro from "../components/PageIntro.jsx";
import ContactBanner from "../components/ContactBanner.jsx";

export default function AboutPage() {
  return (
    <>
      <PageIntro
        copy="We believe what you wear should make you feel more like yourself—not less."
        eyebrow="A LITTLE ABOUT US"
        image="/images/vasl/slides/slide-4.jpg"
        imageAlt="Tailored bandhgala and bespoke men's designer wear at VASL Designer Lounge Bhopal"
        title={
          <>
            Made for the way
            <br />
            <em>you show up.</em>
          </>
        }
      />
      <section className="story-section cream-section">
        <div className="story-marker">
          <span className="eyebrow">THE VASL STORY</span>
          <span className="story-ornament">V.</span>
        </div>
        <div className="story-copy">
          <h2>First comes how it feels.</h2>
          <p>
            VASL Designer Lounge was created around a simple idea: getting
            dressed can be one of the best parts of your day. Not because of
            labels or passing trends, but because you found something that just
            feels right.
          </p>
          <p>
            We are a Bhopal destination for men who enjoy getting dressed their
            own way—from bespoke suits, Jodhpuri suits, and bandhgalas to
            tuxedos and custom wedding sherwanis, with the space and care to
            find your fit.
          </p>
          <p>
            This is menswear with room for individuality: a considered edit, a
            warm welcome, and a look that belongs to you.
          </p>
        </div>
      </section>
      <section className="purpose-section dark-section">
        <div className="section-heading section-heading-light">
          <span className="eyebrow">WHAT WE BELIEVE</span>
          <h2>Good style should feel like yours.</h2>
        </div>
        <div className="purpose-grid">
          <article>
            <span className="purpose-number">01</span>
            <h3>Our vision</h3>
            <p>
              To make thoughtful, expressive menswear part of everyday life,
              and give every man the confidence to wear it his way.
            </p>
          </article>
          <article>
            <span className="purpose-number">02</span>
            <h3>Our mission</h3>
            <p>
              To bring together distinctive clothing, genuine service, and a
              welcoming place to find a style that feels completely your own.
            </p>
          </article>
          <article>
            <span className="purpose-number">03</span>
            <h3>Our promise</h3>
            <p>
              No pressure to be anyone else. Just considered pieces, a little
              inspiration, and room to make a look your own.
            </p>
          </article>
        </div>
      </section>
      <section className="about-image-break">
        <img
          src="/images/vasl/slides/slide-3.jpg"
          alt="Custom embroidered wedding sherwani collection at VASL Designer Lounge Bhopal"
          loading="lazy"
        />
        <p>
          “The best look in the room is the one you feel like yourself in.”
        </p>
      </section>
      <ContactBanner />
    </>
  );
}
