import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck, CheckCircle2 } from 'lucide-react';
import { WhatsAppIcon, WHATSAPP_NUMBER } from '../../../shared/components/WhatsAppContact.jsx';
import { Heading } from '../../../shared/components/Heading.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { api } from '../../../shared/api/client.js';
import {
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE
} from '../../../shared/lib/currency.js';

export function CheckoutPage() {
  const { cart, setCart, session, refreshCatalog } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: session?.name || '',
    // Default test recipient; customers can edit this field before placing an order.
    email: 'aroonadanish52@gmail.com',
    phone: session?.phone || '',
    address: session?.defaultAddress?.address || '',
    city: session?.defaultAddress?.city || '',
    postalCode: session?.defaultAddress?.postalCode || '',
    notes: '',
    paymentMethod: 'Cash on Delivery'
  });

  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [emailInfo, setEmailInfo] = useState(null);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shippingFee;

  const change = (key, value) => setForm((old) => ({ ...old, [key]: value }));

  if (!session) {
    return (
      <main className="wrap narrow">
        <Heading
          title="Sign in required"
          desc="Please login or create an account before checkout."
        />
        <Link className="btn" to="/account?next=%2Fcheckout">
          LOGIN / REGISTER
        </Link>
      </main>
    );
  }

  if (placedOrder) {
    return (
      <main className="wrap narrow order-success">
        <CheckCircle2 size={42} color="#47754e" />
        <Heading
          over="ORDER CONFIRMED"
          title="Thank you for shopping with Zenvora"
          desc={`Order ${placedOrder.id} has been placed and reserved for you.`}
        />
        <div className="email-confirmation-box">
          <MailCheck size={20} />
          <div>
            <strong>
              {emailInfo?.sent
                ? 'Confirmation email sent'
                : emailInfo?.mode === 'preview'
                  ? 'Order saved — email preview mode'
                  : 'Order placed — email could not be sent'}
            </strong>
            <p>
              {emailInfo?.sent
                ? <>Your itemized receipt and order summary were sent to <b>{emailInfo.recipient || placedOrder.email}</b>.</>
                : emailInfo?.mode === 'preview'
                  ? <>The order is saved. No external email was delivered because SMTP is not configured. Configure SMTP to receive this message in your inbox.</>
                  : <>Your order is saved, but the confirmation email could not be delivered. Please check the SMTP settings or contact the store.</>}
            </p>
          </div>
        </div>
        <div className="order-success-actions">
          <Link className="btn" to="/account">
            VIEW MY ORDERS
          </Link>
          <a
            className="btn whatsapp-order-btn"
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              `Hello Zenvora! My order ${placedOrder.id} has been placed successfully. Please confirm my order.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon size={19} /> WHATSAPP ORDER CONFIRMATION
          </a>
          <Link className="btn outline" to="/shop">
            CONTINUE SHOPPING
          </Link>
        </div>
      </main>
    );
  }

  if (!cart.length) {
    return (
      <main className="wrap narrow">
        <Heading title="Your bag is empty" />
        <Link className="btn" to="/shop">
          Explore the collection
        </Link>
      </main>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.createOrder({
        ...form,
        items: cart.map(({ id, qty }) => ({ id, qty }))
      });
      setPlacedOrder(res.order);
      setEmailInfo(res.emailDelivery);
      setCart([]);
      await refreshCatalog();
      showToast(res.emailDelivery?.sent ? `Order ${res.order.id} placed. Confirmation email sent.` : `Order ${res.order.id} placed successfully. Email delivery is not active.`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not place order. Please review your bag.', 'error');
      if (err.status === 409) {
        await refreshCatalog();
        navigate('/cart');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="wrap">
      <Heading over="SECURE CHECKOUT" title="Delivery & Confirmation" />

      <div className="checkout-layout">
        <form className="form" onSubmit={handleSubmit}>
          <Field label="Full name" value={form.name} onChange={(v) => change('name', v)} />
          <Field
            label="Confirmation email"
            type="email"
            value={form.email}
            onChange={(v) => change('email', v)}
          />
          <Field
            label="Phone number"
            type="tel"
            value={form.phone}
            onChange={(v) => change('phone', v)}
          />
          <Field
            label="Delivery address"
            value={form.address}
            onChange={(v) => change('address', v)}
          />
          <div className="checkout-row">
            <Field label="City" value={form.city} onChange={(v) => change('city', v)} />
            <Field
              label="Postal code (optional)"
              required={false}
              value={form.postalCode}
              onChange={(v) => change('postalCode', v)}
            />
          </div>

          <label className="field">
            <span>Payment method</span>
            <select
              value={form.paymentMethod}
              onChange={(e) => change('paymentMethod', e.target.value)}
            >
              <option value="Cash on Delivery">Cash on Delivery</option>
              <option value="Card Demo">Card (Preview / Pay on Dispatch)</option>
            </select>
          </label>

          <label className="field">
            <span>Delivery notes (optional)</span>
            <textarea
              rows="2"
              placeholder="Gift message or delivery instructions..."
              value={form.notes}
              onChange={(e) => change('notes', e.target.value)}
            />
          </label>

          <button type="submit" className="btn form-submit" disabled={submitting}>
            {submitting ? 'PLACING ORDER & SENDING CONFIRMATION...' : 'CONFIRM ORDER'}
          </button>
        </form>

        <aside className="checkout-summary-card">
          <h3>Order Summary</h3>
          <div className="checkout-items">
            {cart.map((item) => (
              <div key={item.id} className="checkout-item-row">
                <img src={item.image} alt={item.name} />
                <div>
                  <b>{item.name}</b>
                  <small>Qty: {item.qty}</small>
                </div>
                <span>{formatCurrency(item.price * item.qty)}</span>
              </div>
            ))}
          </div>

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

          <div className="checkout-total">
            <span>Order total</span>
            <b>{formatCurrency(total)}</b>
          </div>

          <p className="hint">
            An itemized order confirmation email will be sent to <b>{form.email || session.email}</b>{' '}
            immediately after checkout.
          </p>
        </aside>
      </div>
    </main>
  );
}
