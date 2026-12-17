import React from "react";

export default function ProductCard({ product, index = 0 }) {
  return (
    <article
      className="product-card"
      style={{ "--card-index": index }}
    >
      <div className="product-image-wrap">
        <img
          src={product.image}
          alt={`${product.name}${product.category ? ` — ${product.category}` : ""} at VASL Designer Lounge Bhopal`}
          loading="lazy"
        />
        <span aria-hidden="true" className="product-index">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <div className="product-card-copy">
        <div>
          <span className="product-category">{product.category}</span>
          <h3>{product.name}</h3>
          <p>{product.description}</p>
        </div>
      </div>
    </article>
  );
}
