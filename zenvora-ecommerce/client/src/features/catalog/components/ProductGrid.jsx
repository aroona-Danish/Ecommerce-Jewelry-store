import React from 'react';
import { ProductCard } from './ProductCard.jsx';

export function ProductGrid({ products, emptyText = 'No products found.', loading = false }) {
  if (loading) {
    return (
      <div className="grid" aria-busy="true">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="card-skeleton">
            <div className="skeleton-photo" />
            <div className="skeleton-line short" />
            <div className="skeleton-line" />
          </div>
        ))}
      </div>
    );
  }

  return products.length ? (
    <div className="grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  ) : (
    <p className="empty">{emptyText}</p>
  );
}
