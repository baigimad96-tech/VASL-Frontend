const SITE_URL = "https://vasldesigner.vercel.app";
const DEFAULT_IMAGE = `${SITE_URL}/images/vasl/slides/slide-1.jpg`;
const LOGO_URL = `${SITE_URL}/assets/vasl-logo.png`;

const BASE_KEYWORDS = [
  "VASL Designer Lounge Bhopal",
  "Men's Designer Wear Bhopal",
  "Bespoke Suits Bhopal",
  "Jodhpuri Suits Bhopal",
  "Bandhgala Bhopal",
  "Tuxedo Bhopal",
  "Custom Sherwani Bhopal",
].join(", ");

const SCHEMA_DAYS = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

const ROUTE_SEO = {
  "/": {
    title: "VASL Designer Lounge Bhopal | Premium Men's Designer Wear",
    description:
      "Explore VASL Designer Lounge in Bhopal for premium men's designer wear—bespoke suits, Jodhpuri suits, bandhgalas, tuxedos, and custom sherwanis at Moti Masjid & Trilanga.",
    keywords: BASE_KEYWORDS,
    image: `${SITE_URL}/images/vasl/slides/slide-1.jpg`,
    imageAlt: "VASL Designer Lounge Bhopal — Premium Men's Designer Wear",
    robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  "/outlets": {
    title: "Collections & Outlets | Bespoke Suits, Jodhpuri, Sherwani & Tuxedos in Bhopal | VASL",
    description:
      "Browse VASL Designer Lounge collections in Bhopal—bespoke suits, Jodhpuri suits, bandhgalas, tuxedos, kurta jacket sets, and custom wedding sherwanis.",
    keywords: `${BASE_KEYWORDS}, Men's Wedding Wear Bhopal`,
    image: `${SITE_URL}/images/vasl/slides/slide-2.jpg`,
    imageAlt: "Tuxedos, Jodhpuri suits, and sherwanis at VASL Designer Lounge Bhopal",
    breadcrumb: "Outlets & Collections",
    robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  "/about": {
    title: "About VASL Designer Lounge Bhopal | Premium Men's Designer Wear",
    description:
      "Discover the story behind VASL Designer Lounge Bhopal—thoughtful men's designer wear, bespoke suits, bandhgalas, and custom sherwanis crafted for memorable occasions.",
    keywords: BASE_KEYWORDS,
    image: `${SITE_URL}/images/vasl/slides/slide-4.jpg`,
    imageAlt: "Tailored bandhgala and bespoke menswear at VASL Designer Lounge Bhopal",
    breadcrumb: "About Us",
    robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  "/address": {
    title: "Store Locations & Timings in Bhopal | Moti Masjid & Trilanga | VASL",
    description:
      "Visit VASL Designer Lounge in Bhopal at our Moti Masjid Chowk and Trilanga branches. View store directions, opening hours, and closed days.",
    keywords: `${BASE_KEYWORDS}, VASL Moti Masjid Bhopal, VASL Trilanga Bhopal`,
    image: `${SITE_URL}/images/vasl/slides/slide-5.jpg`,
    imageAlt: "VASL Designer Lounge Bhopal store locations and menswear showcase",
    breadcrumb: "Store Locations",
    robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  "/contact": {
    title: "Contact VASL Designer Lounge Bhopal | Men's Designer Wear Enquiry",
    description:
      "Get in touch with VASL Designer Lounge Bhopal for bespoke suits, Jodhpuri suits, bandhgalas, tuxedos, custom sherwanis, or store visit enquiries.",
    keywords: BASE_KEYWORDS,
    image: `${SITE_URL}/images/vasl/slides/slide-1.jpg`,
    imageAlt: "Contact VASL Designer Lounge Bhopal",
    breadcrumb: "Contact Us",
    robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  "/reviews": {
    title: "Customer Reviews | VASL Designer Lounge Bhopal",
    description:
      "Read verified guest reviews for VASL Designer Lounge in Bhopal—rated for bespoke suits, Jodhpuri suits, tuxedos, custom sherwanis, and attentive service.",
    keywords: `${BASE_KEYWORDS}, VASL Designer Lounge Reviews`,
    image: `${SITE_URL}/images/vasl/slides/slide-3.jpg`,
    imageAlt: "Customer reviews for VASL Designer Lounge Bhopal",
    breadcrumb: "Reviews",
    robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  "/instagram": {
    title: "Instagram Lookbook | VASL Designer Lounge Bhopal",
    description:
      "Explore recent bespoke suits, bandhgalas, tuxedos, and custom sherwani looks from VASL Designer Lounge Bhopal on Instagram.",
    keywords: `${BASE_KEYWORDS}, @vasldesignerlounge`,
    image: `${SITE_URL}/images/vasl/slides/slide-2.jpg`,
    imageAlt: "VASL Designer Lounge Bhopal Instagram lookbook",
    breadcrumb: "Instagram",
    robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  },
  "/login": {
    title: "Log In | VASL Designer Lounge",
    description: "Sign in to your VASL Designer Lounge account.",
    robots: "noindex, nofollow",
    noindex: true,
  },
  "/signup": {
    title: "Create Account | VASL Designer Lounge",
    description: "Create a VASL Designer Lounge account.",
    robots: "noindex, nofollow",
    noindex: true,
  },
  "/enquiries": {
    title: "My Enquiries | VASL Designer Lounge",
    description: "View and reply to your VASL Designer Lounge enquiries.",
    robots: "noindex, nofollow",
    noindex: true,
  },
  "/dashboard": {
    title: "Admin Dashboard | VASL Designer Lounge",
    description: "Manage VASL Designer Lounge content.",
    robots: "noindex, nofollow",
    noindex: true,
  },
};

function upsertMeta(selector, attrName, attrValue, content) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attrName, attrValue);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function toSchemaTime(value) {
  const match = /^(\d{1,2}):(\d{2})/.exec(value || "");
  if (!match) return undefined;
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

function toOpeningHoursSpecification(branch) {
  const opens = toSchemaTime(branch?.openingTime);
  const closes = toSchemaTime(branch?.closingTime);
  if (!opens || !closes) return undefined;
  const closed = new Set(
    (Array.isArray(branch?.closedDays) ? branch.closedDays : []).map((d) =>
      String(d).toLowerCase(),
    ),
  );
  const openDays = Object.entries(SCHEMA_DAYS)
    .filter(([key]) => !closed.has(key))
    .map(([, schemaDay]) => `https://schema.org/${schemaDay}`);
  if (!openDays.length) return undefined;
  return {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: openDays,
    opens,
    closes,
  };
}

function buildStructuredData(pathname, meta, business, reviews) {
  const sameAs = [
    business?.instagram || "https://www.instagram.com/vasldesignerlounge/",
    business?.facebook ||
      "https://www.facebook.com/p/VASL-Designer-Lounge-100083498259214/",
  ].filter(Boolean);

  const branches = Array.isArray(business?.branches) ? business.branches : [];
  const primaryAddress =
    branches[0]?.address ||
    business?.address ||
    "Moti Masjid Chowk, Bhopal, Madhya Pradesh";

  const localBusiness = {
    "@type": ["ClothingStore", "LocalBusiness"],
    "@id": `${SITE_URL}/#localbusiness`,
    name: business?.name || "VASL Designer Lounge",
    description:
      "Premium men's designer wear boutique in Bhopal featuring bespoke suits, Jodhpuri suits, bandhgalas, tuxedos, and custom sherwanis.",
    url: `${SITE_URL}/`,
    image: DEFAULT_IMAGE,
    logo: LOGO_URL,
    telephone: business?.phone || "+91 80851 03128",
    hasMap: business?.mapsUrl || "https://share.google/IeDCSWaLa4T9Slfan",
    address: {
      "@type": "PostalAddress",
      streetAddress: primaryAddress,
      addressLocality: "Bhopal",
      addressRegion: "Madhya Pradesh",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: Number(business?.latitude) || 23.2556754,
      longitude: Number(business?.longitude) || 77.4010995,
    },
    areaServed: {
      "@type": "City",
      name: "Bhopal",
    },
    sameAs,
  };

  if (business?.email) {
    localBusiness.email = business.email;
  }

  if (branches.length) {
    localBusiness.department = branches.map((branch) => {
      const hours = toOpeningHoursSpecification(branch);
      return {
        "@type": "ClothingStore",
        name: branch.name,
        ...(branch.mapsUrl ? { hasMap: branch.mapsUrl } : {}),
        address: {
          "@type": "PostalAddress",
          streetAddress: branch.address,
          addressLocality: "Bhopal",
          addressRegion: "Madhya Pradesh",
          addressCountry: "IN",
        },
        ...(hours ? { openingHoursSpecification: [hours] } : {}),
      };
    });
    const primaryHours = toOpeningHoursSpecification(branches[0]);
    if (primaryHours) {
      localBusiness.openingHoursSpecification = [primaryHours];
    }
  }

  const approvedReviews = Array.isArray(reviews)
    ? reviews.filter((review) => review.status === "approved")
    : [];
  if (approvedReviews.length) {
    const avg = (
      approvedReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
      approvedReviews.length
    ).toFixed(1);
    localBusiness.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avg,
      reviewCount: approvedReviews.length,
    };
  }

  const graph = [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: business?.name || "VASL Designer Lounge",
      url: `${SITE_URL}/`,
      logo: LOGO_URL,
      sameAs,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: business?.name || "VASL Designer Lounge",
      url: `${SITE_URL}/`,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    localBusiness,
  ];

  if (meta.breadcrumb && pathname !== "/") {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SITE_URL}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: meta.breadcrumb,
          item: `${SITE_URL}${pathname}`,
        },
      ],
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function applyRouteSeo(pathname, { business, reviews } = {}) {
  const normalizedPath = pathname === "/collections" ? "/outlets" : pathname;
  const meta = ROUTE_SEO[normalizedPath] || {
    title: "Page Not Found | VASL Designer Lounge Bhopal",
    description: "The requested page could not be found on VASL Designer Lounge.",
    robots: "noindex, nofollow",
    noindex: true,
  };

  const canonicalUrl = `${SITE_URL}${normalizedPath === "/" ? "/" : normalizedPath}`;
  const ogImage = meta.image || DEFAULT_IMAGE;
  const ogImageAlt =
    meta.imageAlt || "VASL Designer Lounge Bhopal — Premium Men's Designer Wear";

  document.title = meta.title;
  upsertMeta('meta[name="description"]', "name", "description", meta.description);
  upsertMeta(
    'meta[name="keywords"]',
    "name",
    "keywords",
    meta.keywords || BASE_KEYWORDS,
  );
  upsertMeta('meta[name="robots"]', "name", "robots", meta.robots);
  upsertCanonical(canonicalUrl);

  upsertMeta('meta[property="og:type"]', "property", "og:type", "website");
  upsertMeta(
    'meta[property="og:site_name"]',
    "property",
    "og:site_name",
    "VASL Designer Lounge",
  );
  upsertMeta('meta[property="og:locale"]', "property", "og:locale", "en_IN");
  upsertMeta('meta[property="og:title"]', "property", "og:title", meta.title);
  upsertMeta(
    'meta[property="og:description"]',
    "property",
    "og:description",
    meta.description,
  );
  upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
  upsertMeta('meta[property="og:image"]', "property", "og:image", ogImage);
  upsertMeta(
    'meta[property="og:image:alt"]',
    "property",
    "og:image:alt",
    ogImageAlt,
  );

  upsertMeta(
    'meta[name="twitter:card"]',
    "name",
    "twitter:card",
    "summary_large_image",
  );
  upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", meta.title);
  upsertMeta(
    'meta[name="twitter:description"]',
    "name",
    "twitter:description",
    meta.description,
  );
  upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", ogImage);
  upsertMeta(
    'meta[name="twitter:image:alt"]',
    "name",
    "twitter:image:alt",
    ogImageAlt,
  );

  let script = document.head.querySelector("#vasl-structured-data");
  if (!script) {
    script = document.createElement("script");
    script.id = "vasl-structured-data";
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(
    buildStructuredData(normalizedPath, meta, business, reviews),
  );
}
