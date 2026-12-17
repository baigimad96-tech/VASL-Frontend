import React from "react";

export default function ProductGridSkeleton({ count = 4, className = "" }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading products"
      className={`product-grid product-grid-skeleton ${className}`.trim()}
      role="status"
    >
      {Array.from({ length: count }, (_, index) => (
        <div aria-hidden="true" className="product-skeleton" key={index}>
          <div className="product-skeleton-image" />
          <div className="product-skeleton-copy">
            <span className="product-skeleton-line product-skeleton-category" />
            <span className="product-skeleton-line product-skeleton-title" />
            <span className="product-skeleton-line product-skeleton-description" />
            <span className="product-skeleton-line product-skeleton-description short" />
          </div>
        </div>
      ))}
    </div>
  );
}
