import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShoppingBag, Heart } from 'lucide-react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { formatCurrency } from '../../../shared/lib/currency.js';
import { ProductGrid } from '../../catalog/components/ProductGrid.jsx';
import { Heading } from '../../../shared/components/Heading.jsx';

export function ProductPage() {
  const { id } = useParams();
  const { products, addToCart, toggleWishlist, wishlist, catalogLoading } = useStore();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('craft');

  const product = products.find((p) => p.id === id && p.active);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.active && p.id !== product.id && p.category === product.category)
      .slice(0, 4);
  }, [products, product]);

  if (catalogLoading) {
    return (
      <main className="wrap">
        <p className="empty">Loading piece details...</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="wrap">
        <div className="empty">
          <h2>Product not found</h2>
          <Link className="btn" to="/shop">
            Back to shop
          </Link>
        </div>
      </main>
    );
  }

  const saved = wishlist.includes(product.id);
  const maxQty = Math.max(1, Number(product.stock || 1));

  return (
    <main className="wrap">
      <div className="breadcrumbs">
        <Link to="/">Home</Link> /{' '}
        <Link to={`/category/${encodeURIComponent(product.category)}`}>{product.category}</Link> /{' '}
        <span>{product.name}</span>
      </div>

      <section className="detail">
        <img
          src={product.image}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = 'https://placehold.co/700x800/f1eee9/6d6253?text=Zenvora';
          }}
        />
        <div>
          <small>
            {product.category}
            {product.subcategory ? ` · ${product.subcategory}` : ''} · {product.material}
          </small>
          <h1>{product.name}</h1>
          <div className="detail-price">
            <h3>{formatCurrency(product.price)}</h3>
            {product.compareAtPrice > product.price && (
              <s className="compare-price">{formatCurrency(product.compareAtPrice)}</s>
            )}
          </div>
          <p>{product.description}</p>

          <div className="detail-specs">
            <div>
              <span>SKU</span>
              <b>{product.id}</b>
            </div>
            <div>
              <span>Finish</span>
              <b>{product.color || 'Classic'}</b>
            </div>
            <div>
              <span>Availability</span>
              <b className={product.stock > 0 ? 'in-stock' : 'out-stock'}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </b>
            </div>
          </div>

          <div className="detail-actions">
            {product.stock > 0 && (
              <div className="quantity">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                >
                  +
                </button>
              </div>
            )}
            <button
              type="button"
              className="btn"
              disabled={product.stock < 1}
              onClick={() => addToCart(product, qty)}
            >
              <ShoppingBag size={15} /> {product.stock < 1 ? 'OUT OF STOCK' : 'ADD TO BAG'}
            </button>
            <button
              type="button"
              className="btn outline"
              onClick={() => toggleWishlist(product.id)}
            >
              <Heart size={15} fill={saved ? 'currentColor' : 'none'} />{' '}
              {saved ? 'SAVED' : 'WISHLIST'}
            </button>
          </div>

          <div className="detail-tabs">
            <div className="detail-tab-buttons">
              <button
                type="button"
                className={activeTab === 'craft' ? 'active' : ''}
                onClick={() => setActiveTab('craft')}
              >
                CRAFT & MATERIAL
              </button>
              <button
                type="button"
                className={activeTab === 'care' ? 'active' : ''}
                onClick={() => setActiveTab('care')}
              >
                JEWELRY CARE
              </button>
              <button
                type="button"
                className={activeTab === 'shipping' ? 'active' : ''}
                onClick={() => setActiveTab('shipping')}
              >
                SHIPPING
              </button>
            </div>
            <div className="detail-tab-panel">
              {activeTab === 'craft' && (
                <p>
                  Finished in {product.material.toLowerCase()} ({product.color || 'signature'} tone)
                  for effortless daily elegance and balanced weight.
                </p>
              )}
              {activeTab === 'care' && (
                <p>
                  Keep your piece away from water, perfumes, and lotions. Wipe gently with a soft
                  dry cloth and store inside its pouch after wear.
                </p>
              )}
              {activeTab === 'shipping' && (
                <p>
                  Complimentary nationwide shipping on orders over Rs. 5,000. Instant order
                  confirmation email sent upon checkout.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="related-section">
          <Heading over="COMPLETE THE LOOK" title="You may also like" />
          <ProductGrid products={related} />
        </section>
      )}
    </main>
  );
}
