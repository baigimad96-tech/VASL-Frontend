import React from "react";
import { useMemo, useState } from "react";
import PageIntro from "../components/PageIntro.jsx";
import ProductCard from "../components/ProductCard.jsx";
import ContactBanner from "../components/ContactBanner.jsx";
import categories from "../data/categories.js";
import useResource from "../hooks/useResource.js";

export default function OutletsPage() {
  const { data: products, loading, error } = useResource("/products");
  const { data: categoryData } = useResource("/categories");
  const [activeCategory, setActiveCategory] = useState("All");
  const categoryNames = Array.isArray(categoryData)
    ? categoryData.map(({ name }) => name)
    : categories.map(({ name }) => name);
  const visibleProducts = useMemo(
    () =>
      products?.filter(
        (product) =>
          activeCategory === "All" || product.category === activeCategory,
      ) || [],
    [products, activeCategory],
  );

  return (
    <>
      <PageIntro
        copy="A considered edit of men's clothing, from everyday essentials to occasion-ready looks."
        eyebrow="WHAT YOU'LL FIND AT VASL"
        image="/images/vasl/slides/slide-2.jpg"
        imageAlt="VASL menswear collection"
        title={
          <>
            Find your
            <br />
            <em>kind of fit.</em>
          </>
        }
      />
      <section className="outlets-section cream-section">
        <div className="section-heading">
          <span className="eyebrow">THE VASL COLLECTION</span>
          <h2>What we offer.</h2>
          <p>
            Browse the clothing categories available at our outlets. The images
            and product descriptions below are examples; in-store selections
            may vary.
          </p>
        </div>
        <div aria-label="Filter products by category" className="category-filters">
          {["All", ...categoryNames].map((category) => (
            <button
              aria-pressed={activeCategory === category}
              className={`category-filter${activeCategory === category ? " is-active" : ""}`}
              key={category}
              onClick={() => setActiveCategory(category)}
              type="button"
            >
              {category}
            </button>
          ))}
        </div>
        {loading && (
          <p aria-live="polite" className="status-message">
            Loading products from our collection…
          </p>
        )}
        {error && (
          <p aria-live="polite" className="error-message">
            Couldn't load products. Check that the backend API is running and try refreshing.
          </p>
        )}
        {!loading && !error && visibleProducts.length > 0 && (
          <div className="product-grid">
            {visibleProducts.map((product, index) => (
              <ProductCard index={index} key={product.id} product={product} />
            ))}
          </div>
        )}
        {!loading && !error && visibleProducts.length === 0 && (
          <p className="empty-state">No product examples are listed yet.</p>
        )}
      </section>
      <ContactBanner />
    </>
  );
}
