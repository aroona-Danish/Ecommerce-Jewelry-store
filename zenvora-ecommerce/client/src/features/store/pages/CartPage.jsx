import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heading } from '../../../shared/components/Heading.jsx';
import {
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE
} from '../../../shared/lib/currency.js';
import { useStore } from '../../../shared/context/StoreContext.jsx';

export function CartPage() {
  const { cart, setCart, session } = useStore();
  const navigate = useNavigate();

  const subtotal = cart.reduce((sum, p) => sum + p.price * p.qty, 0);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shippingFee;

  const update = (id, qty) =>
    setCart((items) =>
      items
        .map((item) =>
          item.id === id ? { ...item, qty: Math.min(Number(item.stock || 99), qty) } : item
        )
        .filter((item) => item.qty > 0)
    );

  return (
    <main className="wrap">
      <Heading over="YOUR SELECTION" title="Shopping bag" />
      {!cart.length ? (
        <div className="empty">
          Your bag is empty. <Link to="/shop">Continue shopping →</Link>
        </div>
      ) : (
        <>
          <div className="shipping-progress">
            {freeShippingRemaining > 0 ? (
              <span>
                Add <strong>{formatCurrency(freeShippingRemaining)}</strong> more to unlock{' '}
                <strong>complimentary shipping</strong>.
              </span>
            ) : (
              <span>You have unlocked complimentary shipping on this order!</span>
            )}
            <div className="shipping-bar">
              <div
                style={{
                  width: `${Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100))}%`
                }}
              />
            </div>
          </div>

          <div className="cart-list">
            {cart.map((p) => (
              <div className="cartrow" key={p.id}>
                <img src={p.image} alt={p.name} />
                <div className="cart-product">
                  <Link to={`/product/${p.id}`}>
                    <b>{p.name}</b>
                  </Link>
                  <p>
                    {formatCurrency(p.price)} · SKU {p.id}
                  </p>
                  <button type="button" className="text-button" onClick={() => update(p.id, 0)}>
                    Remove
                  </button>
                </div>
                <div className="quantity">
                  <button
                    type="button"
                    onClick={() => update(p.id, p.qty - 1)}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span>{p.qty}</span>
                  <button
                    type="button"
                    onClick={() => update(p.id, p.qty + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <b>{formatCurrency(p.price * p.qty)}</b>
              </div>
            ))}
          </div>

          <div className="cart-summary">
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
            <h2>Total: {formatCurrency(total)}</h2>
            <button
              type="button"
              className="btn"
              onClick={() => navigate(session ? '/checkout' : '/account?next=%2Fcheckout')}
            >
              {session ? 'PROCEED TO CHECKOUT' : 'LOGIN TO CHECKOUT'}
            </button>
          </div>
        </>
      )}
    </main>
  );
}
