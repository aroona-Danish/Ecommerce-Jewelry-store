import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { formatCurrency } from '../../../shared/lib/currency.js';

export function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist, setQuickViewProduct } = useStore();
  const saved = wishlist.includes(product.id);
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <article className="card">
      <div className="photo">
        <Link to={`/product/${product.id}`}>
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = 'https://placehold.co/700x800/f1eee9/6d6253?text=Zenvora';
            }}
          />
        </Link>
        {product.bestseller && <span className="product-badge">BEST SELLER</span>}
        {!product.bestseller && lowStock && (
          <span className="product-badge low">ONLY {product.stock} LEFT</span>
        )}
        <div className="card-float-actions">
          <button
            type="button"
            className={`heart ${saved ? 'is-saved' : ''}`}
            aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={() => toggleWishlist(product.id)}
          >
            <Heart size={16} strokeWidth={1.8} fill={saved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className="quick-eye"
            aria-label={`Quick view ${product.name}`}
            onClick={() => setQuickViewProduct(product)}
          >
            <Eye size={16} strokeWidth={1.8} />
          </button>
        </div>
        <button
          type="button"
          className="add"
          disabled={product.stock < 1}
          onClick={() => addToCart(product)}
        >
          {product.stock < 1 ? (
            'OUT OF STOCK'
          ) : (
            <>
              <ShoppingBag size={15} strokeWidth={1.8} /> ADD TO BAG
            </>
          )}
        </button>
      </div>
      <small>
        {product.category} · {product.material}
      </small>
      <Link className="pname" to={`/product/${product.id}`}>
        {product.name}
      </Link>
      <div className="price-row">
        <b>{formatCurrency(product.price)}</b>
        {product.compareAtPrice > product.price && (
          <s className="compare-price">{formatCurrency(product.compareAtPrice)}</s>
        )}
      </div>
    </article>
  );
}
