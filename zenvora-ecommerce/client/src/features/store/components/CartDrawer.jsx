import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import {
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE
} from '../../../shared/lib/currency.js';

export function CartDrawer() {
  const { cart, setCart, cartDrawerOpen, setCartDrawerOpen, session } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && cartDrawerOpen) setCartDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartDrawerOpen, setCartDrawerOpen]);

  if (!cartDrawerOpen) return null;

  const subtotal = cart.reduce((sum, p) => sum + p.price * p.qty, 0);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shippingFee;

  const updateQty = (id, qty) => {
    setCart((items) =>
      items
        .map((item) =>
          item.id === id ? { ...item, qty: Math.min(Number(item.stock || 99), qty) } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const close = () => setCartDrawerOpen(false);

  return (
    <div className="drawer-backdrop" onClick={close} role="dialog" aria-modal="true" aria-label="Shopping bag">
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <div className="drawer-title">
            <ShoppingBag size={18} />
            <span>Your Shopping Bag ({cart.reduce((s, i) => s + i.qty, 0)})</span>
          </div>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close bag">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-shipping">
          {subtotal === 0 ? (
            <span>Complimentary shipping on orders over {formatCurrency(FREE_SHIPPING_THRESHOLD)}.</span>
          ) : remaining > 0 ? (
            <span>
              Add <strong>{formatCurrency(remaining)}</strong> more for <strong>complimentary shipping</strong>.
            </span>
          ) : (
            <span>You unlocked complimentary shipping on this order!</span>
          )}
          <div className="shipping-bar">
            <div
              style={{
                width: `${Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100))}%`
              }}
            />
          </div>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="drawer-empty">
              <p>Your bag is currently empty.</p>
              <Link className="btn" to="/shop" onClick={close}>
                EXPLORE COLLECTION
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="drawer-item">
                <img src={item.image} alt={item.name} />
                <div className="drawer-item-info">
                  <Link to={`/product/${item.id}`} onClick={close}>
                    <b>{item.name}</b>
                  </Link>
                  <small>{formatCurrency(item.price)}</small>
                  <div className="drawer-item-controls">
                    <div className="quantity">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQty(item.id, item.qty - 1)}
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQty(item.id, item.qty + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => updateQty(item.id, 0)}
                    >
                      <Trash2 size={14} color="#a34b4b" />
                    </button>
                  </div>
                </div>
                <b className="drawer-line-total">{formatCurrency(item.price * item.qty)}</b>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-foot">
            <div className="summary-lines">
              <div>
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div>
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'Complimentary' : formatCurrency(shippingFee)}</span>
              </div>
            </div>
            <div className="drawer-total-row">
              <span>Estimated Total</span>
              <b>{formatCurrency(total)}</b>
            </div>
            <div className="drawer-foot-actions">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  close();
                  navigate(session ? '/checkout' : '/account?mode=login&next=%2Fcheckout');
                }}
              >
                {session ? 'PROCEED TO CHECKOUT' : 'LOGIN TO CHECKOUT'}
              </button>
              <Link className="btn outline" to="/cart" onClick={close}>
                VIEW FULL BAG
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
