import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from "lucide-react";
import { Link } from "react-router-dom";
import ContactBanner from "../components/ContactBanner.jsx";
import ProductCard from "../components/ProductCard.jsx";
import ProductGridSkeleton from "../components/ProductGridSkeleton.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import useResource from "../hooks/useResource.js";
import { formatBranchHours } from "../lib/branchHours.js";

/*
  PHOTOS: put VASL's own photos in  public/images/vasl/
  (exact file names are listed in images-needed.txt)
*/
const IMG = "/images/vasl";

/* Categories shown in "A first look" (must match the product category names). */
const featureCategories = [
  "Tuxedos",
  "Suits",
  "Jodhpuri & Bandhgala",
  "Sherwanis",
  "Designer Jackets",
  "Kurta Jacket Sets",
];

const AUTOPLAY_MS = 5000;

/* Used only if the slides endpoint is empty or the API is unavailable. */
const fallbackSlides = [
  {
    id: "s1",
    image: `${IMG}/slides/slide-1.jpg`,
    alt: "VASL Designer Lounge Bhopal — men's boutique and bespoke menswear collection",
    eyebrow: "VASL DESIGNER LOUNGE · BHOPAL",
    titleLine1: "Dress like",
    titleLine2: "you mean it.",
    copy: "Good clothes do more than fit. They feel like you, only a little more certain.",
    ctaLabel: "Discover what we offer",
    ctaTo: "/outlets",
  },
  {
    id: "s2",
    image: `${IMG}/slides/slide-2.jpg`,
    alt: "Bespoke menswear, Jodhpuri suits, and bandhgalas at VASL Designer Lounge Bhopal",
    eyebrow: "SUITS · BLAZERS · BANDHGALAS",
    titleLine1: "Tailored for",
    titleLine2: "your big moments.",
    copy: "Clean cuts and a polished finish for every celebration.",
    ctaLabel: "See the collection",
    ctaTo: "/outlets",
  },
  {
    id: "s3",
    image: `${IMG}/slides/slide-3.jpg`,
    alt: "Designer sherwani and occasion wear at VASL Designer Lounge Bhopal",
    eyebrow: "VISIT THE LOUNGE",
    titleLine1: "Better",
    titleLine2: "in person.",
    copy: "Come in, take your time, and find the piece that feels unmistakably you.",
    ctaLabel: "Find our address",
    ctaTo: "/address",
  },
];

/* Hide a broken image so the dark brand background shows instead */
const hideBroken = (e) => {
  e.currentTarget.style.display = "none";
};

/* Counts a number up when it scrolls into view */
function CountUp({ value }) {
  const ref = useRef(null);
  const text = String(value);
  const match = text.match(/^(\d+(?:\.\d+)?)(.*)$/);
  const target = match ? parseFloat(match[1]) : null;
  const decimals = match && match[1].includes(".") ? match[1].split(".")[1].length : 0;
  const suffix = match ? match[2] : "";
  const [shown, setShown] = useState(target === null ? text : `${(0).toFixed(decimals)}${suffix}`);

  useEffect(() => {
    if (target === null) {
      setShown(text);
      return undefined;
    }
    const node = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!node || reduce || !("IntersectionObserver" in window)) {
      setShown(`${target.toFixed(decimals)}${suffix}`);
      return undefined;
    }
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const duration = 1600;
      const tick = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        setShown(`${(target * eased).toFixed(decimals)}${suffix}`);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target, decimals, suffix, text]);

  return <span ref={ref}>{shown}</span>;
}

const promises = [
  {
    title: "Tailored details",
    copy: "Considered cuts and finishing that sit right on you.",
    path: '<path d="M6 3 4 8l3 1v12h10V9l3-1-2-5-3 1a3 3 0 0 1-6 0Z"/>',
  },
  {
    title: "Designer finishes",
    copy: "Handwork, embroidery and fabrics that stand out.",
    path: '<path d="m12 3 2.4 5 5.6.8-4 4 1 5.6-5-2.7-5 2.7 1-5.6-4-4 5.6-.8Z"/>',
  },
  {
    title: "Occasion ready",
    copy: "From weddings to evenings, look sorted for the moment.",
    path: '<path d="M3 10h18M5 10l1 10h12l1-10M9 10V6a3 3 0 0 1 6 0v4"/>',
  },
  {
    title: "Warm welcome",
    copy: "A relaxed lounge where finding your look feels easy.",
    path: '<path d="M12 21s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9Z"/>',
  },
];

/* Fades a block in when it scrolls into view */
function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export default function HomePage() {
  const { data: products, loading, error } = useResource("/products");
  const { data: slidesData } = useResource("/slides");
  const { data: categories } = useResource("/categories");
  const { data: business } = useResource("/business");
  const { data: reviewData } = useResource("/reviews");
  const branches = Array.isArray(business?.branches) ? business.branches : [];
  const [branchIndex, setBranchIndex] = useState(0);

  useEffect(() => {
    setBranchIndex(0);
    if (branches.length < 2) return undefined;
    const timer = setInterval(() => {
      setBranchIndex((current) => (current + 1) % branches.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [branches.length]);

  const activeBranch = branches[branchIndex % (branches.length || 1)] || null;

  const featuredProducts = products
    ? featureCategories
        .map((category) => products.find((product) => product.category === category))
        .filter(Boolean)
    : [];

  /* ---------- Carousel ---------- */
  const slides =
    Array.isArray(slidesData) && slidesData.length ? slidesData : fallbackSlides;
  const total = slides.length;
  const [active, setActive] = useState(0);
  const touchStartX = useRef(null);

  const next = useCallback(() => setActive((i) => (i + 1) % total), [total]);
  const prev = useCallback(
    () => setActive((i) => (i - 1 + total) % total),
    [total],
  );

  /* Let touch users swipe through slides without the carousel moving on its own. */
  useEffect(() => {
    const touchDevice = window.matchMedia(
      "(max-width: 760px), (hover: none), (pointer: coarse)",
    ).matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (total < 2 || touchDevice || reducedMotion) return undefined;
    const timer = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [active, next, total]);

  useEffect(() => {
    if (active >= total) setActive(0);
  }, [active, total]);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 50) (diff < 0 ? next : prev)();
    touchStartX.current = null;
  };
  const pad = (n) => String(n).padStart(2, "0");

  /* ---------- Other data ---------- */
  const categoryList = Array.isArray(categories) ? categories : [];
  const visibleReviews = Array.isArray(reviewData) ? reviewData : [];
  const reviewRating = visibleReviews.length
    ? Number(
        (
          visibleReviews.reduce((sum, review) => sum + review.rating, 0) /
          visibleReviews.length
        ).toFixed(1),
      )
    : business?.rating ?? 4.9;
  const reviewCount = visibleReviews.length || business?.reviewCount || 36;
  const marqueeWords = [
    ...categoryList.map((c) => c.name),
    "Designer Menswear",
    "Peer Gate, Bhopal",
  ];
  const marqueeLoop = [...marqueeWords, ...marqueeWords];

  const stats = [
    { value: reviewRating, label: "Star rating from customers" },
    { value: `${reviewCount}+`, label: "Customer ratings" },
    { value: branches.length, label: "Branch locations" },
    { value: categoryList.length || 8, label: "Categories to explore" },
  ];

  const phone = business?.phone || "+91 80851 03128";
  const phoneDigits = phone.replace(/[^\d+]/g, "");
  const whatsapp = business?.whatsapp || "918085103128";
  const mapsUrl =
    business?.mapsUrl ||
    "https://www.google.com/maps/search/?api=1&query=VASL+Designer+Lounge+Bhopal";

  return (
    <>
      {/* ============ HERO CAROUSEL ============ */}
      <section
        aria-label="Featured looks"
        aria-roledescription="carousel"
        className="hs"
        onTouchEnd={onTouchEnd}
        onTouchStart={onTouchStart}
      >
        {slides.map((slide, i) => (
          <div
            aria-hidden={i !== active}
            className={`hs-slide ${i === active ? "is-active" : ""}`}
            key={slide.id ?? slide.image}
          >
            <img
              alt={slide.alt}
              className="hs-image"
              decoding="async"
              fetchpriority={i === 0 ? "high" : "auto"}
              loading={i === 0 ? "eager" : "lazy"}
              onError={hideBroken}
              src={slide.image}
            />
            <div className="hs-overlay" />
            <div className="hs-content">
              <span className="eyebrow eyebrow-light hs-in hs-d1">{slide.eyebrow}</span>
              {i === active ? (
                <h1 className="hs-in hs-d2">
                  {slide.titleLine1}
                  <br />
                  <span>{slide.titleLine2}</span>
                </h1>
              ) : (
                <h2 className="hs-in hs-d2">
                  {slide.titleLine1}
                  <br />
                  <span>{slide.titleLine2}</span>
                </h2>
              )}
              <i className="hs-rule hs-in hs-d3" />
              <p className="hs-in hs-d3">{slide.copy}</p>
              <div className="hs-actions hs-in hs-d4">
                <Link className="button button-cream" to={slide.ctaTo || "/outlets"}>
                  {slide.ctaLabel || "Discover what we offer"} <ArrowRight size={16} />
                </Link>
                <Link className="text-link text-link-light" to="/about">
                  Our story <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        ))}

        <div aria-live="polite" className="hs-chip">
          <span className="hs-chip-dot" />
          <span
            className="hs-chip-text"
            key={activeBranch?.id || activeBranch?.name || "empty"}
          >
            {activeBranch
              ? `${activeBranch.name} · ${formatBranchHours(activeBranch)}`
              : "Branch hours not set"}
          </span>
          {branches.length > 0 && (
            <em>{branches.length} {branches.length === 1 ? "location" : "locations"} · Bhopal</em>
          )}
        </div>

        <button
          aria-label="Previous slide"
          className="hs-arrow hs-arrow-prev"
          onClick={prev}
          type="button"
        >
          <ArrowLeft size={22} />
        </button>
        <button
          aria-label="Next slide"
          className="hs-arrow hs-arrow-next"
          onClick={next}
          type="button"
        >
          <ArrowRight size={22} />
        </button>

        <div className="hs-bar">
          <div className="hs-counter">
            <strong>{pad(active + 1)}</strong>
            <span className="hs-counter-line" />
            <span>{pad(total)}</span>
          </div>

          <div className="hs-dots" role="tablist">
            {slides.map((slide, i) => (
              <button
                aria-label={`Go to slide ${i + 1}`}
                aria-selected={i === active}
                className="hs-dot"
                key={slide.id ?? slide.image}
                onClick={() => setActive(i)}
                role="tab"
                type="button"
              >
                {i === active && (
                  <span
                    className="hs-dot-fill"
                    key={active}
                    style={{ animationDuration: `${AUTOPLAY_MS}ms` }}
                  />
                )}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* ============ MARQUEE ============ */}
      <div aria-hidden="true" className="marquee">
        <div className="marquee-track">
          {marqueeLoop.map((word, i) => (
            <span key={`${word}-${i}`}>{word}</span>
          ))}
        </div>
      </div>

      {/* ============ INTRO ============ */}
      <section className="intro-section cream-section" id="introduction">
        <Reveal className="intro-image-wrap">
          <img
            alt="Designer sherwani and bespoke menswear collection at VASL Designer Lounge Bhopal"
            className="intro-image"
            loading="lazy"
            onError={hideBroken}
            src={`${IMG}/slides/slide-3.jpg`}
          />
          <div className="intro-badge">
            <strong>{reviewRating}★</strong>
            <span>Loved by customers in Bhopal</span>
          </div>
          <div className="image-caption">
            <span>THE VASL POINT OF VIEW</span>
            <span>01 / 03</span>
          </div>
        </Reveal>
        <Reveal className="intro-copy" delay={150}>
          <span className="eyebrow">MEN'S BOUTIQUE IN BHOPAL</span>
          <h2>
            Style is how you
            <br />
            <em>show up.</em>
          </h2>
          <p>
            At VASL Designer Lounge Bhopal, a good outfit is never just an
            outfit. As a dedicated men's boutique in Bhopal, we focus on the
            ease in your stride, tailored details, and confidence that stays
            long after you leave the room.
          </p>
          <p>
            Explore bespoke menswear in Bhopal—from designer sherwanis and
            Jodhpuri suits to structured bandhgalas and tuxedos—crafted for
            weddings, receptions, and memorable evenings.
          </p>
          <Link className="text-link" to="/about">
            Get to know us <ArrowRight size={15} />
          </Link>
        </Reveal>
      </section>

      {/* ============ SHOP BY CATEGORY ============ */}
      {categoryList.length > 0 && (
        <section className="home-categories dark-section">
          <Reveal>
            <SectionHeading
              copy="Men's designer wear in Bhopal—from bespoke Jodhpuri suits to designer sherwanis."
              eyebrow="SHOP BY STYLE"
              light
              title="Every occasion, covered."
            />
          </Reveal>
          <div className="category-grid home-category-grid">
            {categoryList.slice(0, 8).map((category, index) => (
              <Reveal delay={(index % 4) * 90} key={category.id}>
                <Link className="category-card" to="/outlets">
                  <div className="category-circle">
                    <img
                      alt={`${category.name} — Men's Designer Wear at VASL Designer Lounge Bhopal`}
                      loading="lazy"
                      onError={hideBroken}
                      src={category.image}
                    />
                    <span className="category-num">{pad(index + 1)}</span>
                    <div className="category-shade" />
                  </div>
                  <div className="category-copy">
                    <span>{category.name}</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ============ FIRST LOOK (products) ============ */}
      <section className="collections-section cream-section first-look">
        <Reveal>
          <div className="section-topline">
            <SectionHeading
              copy="A little of everything, for every version of you."
              eyebrow="A FIRST LOOK"
              title="Find your kind of fit."
            />
            <Link className="text-link desktop-link" to="/outlets">
              See what we offer <ArrowRight size={15} />
            </Link>
          </div>
        </Reveal>
        {loading && (
          <ProductGridSkeleton
            className="product-grid-featured first-look-grid"
            count={6}
          />
        )}
        {error && (
          <p className="error-message">
            Couldn't load the collection. Check that the backend API is running.
          </p>
        )}
        {!loading && products && (
          <div className="product-grid product-grid-featured first-look-grid">
            {featuredProducts.map((product, index) => (
              <Reveal delay={index * 110} key={product.id}>
                <ProductCard index={index} product={product} />
              </Reveal>
            ))}
          </div>
        )}
        <Link className="button button-dark mobile-collection-link" to="/outlets">
          Browse all categories <ArrowRight size={15} />
        </Link>
      </section>

      {/* ============ THE VASL PROMISE ============ */}
      <section className="promise-section dark-section">
        <Reveal>
          <SectionHeading
            copy="Four things you can expect every time you walk in."
            eyebrow="THE VASL PROMISE"
            light
            title="Made to be remembered."
          />
        </Reveal>
        <div className="promise-grid">
          {promises.map((item, i) => (
            <Reveal delay={i * 110} key={item.title}>
              <article className="promise-card">
                <span className="promise-icon">
                  <svg
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: item.path }}
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.6"
                    viewBox="0 0 24 24"
                  />
                </span>
                <span className="promise-num">{pad(i + 1)}</span>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ STATS ============ */}
      <section className="stats-band dark-section">
        {stats.map((item, i) => (
          <Reveal className="stat" delay={i * 100} key={item.label}>
            <strong><CountUp value={item.value} /></strong>
            <span>{item.label}</span>
          </Reveal>
        ))}
      </section>

      {/* ============ VISIT THE LOUNGE ============ */}
      <section className="visit-section">
        <img
          alt=""
          className="visit-image"
          loading="lazy"
          onError={hideBroken}
          src={`${IMG}/slides/slide-5.jpg`}
        />
        <div className="visit-shade" />
        <Reveal className="visit-card">
          <span className="eyebrow eyebrow-light">THE EXPERIENCE IS YOURS</span>
          <h2>
            Some things are
            <br />
            better <em>in person.</em>
          </h2>
          <ul className="visit-list">
            <li>
              <MapPin size={16} />
              <div className="visit-list-lines">
                {branches.length ? (
                  branches.map((branch) => (
                    <span key={branch.id || branch.name}>
                      <strong>{branch.name}:</strong> {branch.address}
                    </span>
                  ))
                ) : (
                  <span>
                    {business?.address || "Visit our VASL Designer Lounge in Bhopal"}
                  </span>
                )}
              </div>
            </li>
            <li>
              <Clock size={16} />
              <div className="visit-list-lines">
                {branches.length ? (
                  branches.map((branch) => (
                    <span key={branch.id || branch.name}>
                      <strong>{branch.name}:</strong> {formatBranchHours(branch)}
                    </span>
                  ))
                ) : (
                  <span>Branch hours not set</span>
                )}
              </div>
            </li>
            <li className="visit-list-single">
              <Phone size={16} />
              <a href={`tel:${phoneDigits}`}>{phone}</a>
            </li>
          </ul>
          <div className="visit-actions">
            <a className="button button-cream" href={mapsUrl} rel="noreferrer" target="_blank">
              <Navigation size={15} /> Get directions
            </a>
            <a
              className="button button-outline"
              href={`https://wa.me/${whatsapp}`}
              rel="noreferrer"
              target="_blank"
            >
              <MessageCircle size={15} /> WhatsApp us
            </a>
            <a className="button button-outline" href={`tel:${phoneDigits}`}>
              <Phone size={15} /> Call now
            </a>
          </div>
        </Reveal>
      </section>

      <ContactBanner />
    </>
  );
}