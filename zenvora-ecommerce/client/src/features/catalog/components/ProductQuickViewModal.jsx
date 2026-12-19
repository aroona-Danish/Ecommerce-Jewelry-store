import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { formatCurrency } from '../../../shared/lib/currency.js';

export function ProductQuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, toggleWishlist, wishlist } =
    useStore();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [quickViewProduct]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && quickViewProduct) setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct, setQuickViewProduct]);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const saved = wishlist.includes(product.id);
  const maxQty = Math.max(1, Number(product.stock || 1));

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={() => setQuickViewProduct(null)}
    >
      <div className="quickview-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="quickview-close"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
        >
          <X size={18} />
        </button>

        <div className="quickview-media">
          <img
            src={product.image}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = 'https://placehold.co/700x800/f1eee9/6d6253?text=Zenvora';
            }}
          />
        </div>

        <div className="quickview-info">
          <small>
            {product.category} · {product.material}
          </small>
          <h2>{product.name}</h2>
          <div className="detail-price">
            <b>{formatCurrency(product.price)}</b>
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
              <span>Stock</span>
              <b className={product.stock > 0 ? 'in-stock' : 'out-stock'}>
                {product.stock > 0 ? `${product.stock} left` : 'Out of stock'}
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
              onClick={() => {
                setQuickViewProduct(null);
                addToCart(product, qty);
              }}
            >
              <ShoppingBag size={15} /> {product.stock < 1 ? 'OUT OF STOCK' : 'ADD TO BAG'}
            </button>
            <button
              type="button"
              className="btn outline"
              onClick={() => toggleWishlist(product.id)}
            >
              <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="text-button quickview-link"
            onClick={() => setQuickViewProduct(null)}
          >
            View full product details →
          </Link>
        </div>
      </div>
    </div>
  );
}
