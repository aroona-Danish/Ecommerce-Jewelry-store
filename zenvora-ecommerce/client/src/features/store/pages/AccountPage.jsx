import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Mail, PackageCheck, RefreshCw } from 'lucide-react';
import { Heading } from '../../../shared/components/Heading.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { api } from '../../../shared/api/client.js';
import { formatCurrency } from '../../../shared/lib/currency.js';

export function AccountPage() {
  const { session, setSession, login, register, logout, refreshSession } = useStore();
  const { showToast } = useToast();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const initialMode = params.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', address: '', city: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const next = params.get('next') || '/';
  const change = (key, value) => setForm((old) => ({ ...old, [key]: value }));

  useEffect(() => {
    const requestedMode = params.get('mode');
    if (requestedMode === 'login' || requestedMode === 'register') {
      setMode(requestedMode);
      setError('');
    }
  }, [params]);

  useEffect(() => {
    if (!session) return;
    setProfileForm({
      name: session.name || '',
      phone: session.phone || '',
      address: session.defaultAddress?.address || '',
      city: session.defaultAddress?.city || ''
    });

    setLoadingOrders(true);
    api
      .getMyOrders()
      .then((res) => setOrders(res.orders || []))
      .catch(() => {})
      .finally(() => setLoadingOrders(false));
  }, [session]);

  const submitAuth = async (event) => {
    event.preventDefault();
    setError('');

    if (mode === 'register') {
      if (form.password.length < 8) {
        return setError('Password must contain at least 8 characters.');
      }
      if (form.password !== form.confirm) {
        return setError('Passwords do not match.');
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        const res = await register({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password
        });
        showToast(
          res.emailDelivery?.sent
            ? `Account created! Confirmation email sent to ${res.user.email}.`
            : 'Account created successfully.',
          'success'
        );
      } else {
        const res = await login(form.email.trim(), form.password);
        showToast(
          res.user.role === 'admin'
            ? 'Signed in as Zenvora Administrator.'
            : 'Welcome back to Zenvora.',
          'success'
        );
        if (res.user.role === 'admin' && next === '/') {
          navigate('/admin', { replace: true });
          return;
        }
      }
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyCode = async (event) => {
    event.preventDefault();
    if (!code.trim()) return;
    setVerifying(true);
    try {
      const res = await api.verifyEmail({ email: session.email, code: code.trim() });
      setSession(res.user);
      setCode('');
      showToast('Your email has been confirmed!', 'success');
    } catch (err) {
      showToast(err.message || 'Invalid verification code.', 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleResendCode = async () => {
    setResending(true);
    try {
      await api.resendVerification();
      showToast(`A new confirmation email has been sent to ${session.email}.`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not resend verification email.', 'error');
    } finally {
      setResending(false);
    }
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.updateMe({
        name: profileForm.name,
        phone: profileForm.phone,
        defaultAddress: {
          address: profileForm.address,
          city: profileForm.city,
          country: 'Pakistan'
        }
      });
      setSession(res.user);
      await refreshSession();
      showToast('Profile details updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResendOrderEmail = async (orderNumber) => {
    try {
      await api.resendOrderConfirmation(orderNumber);
      showToast(`Order confirmation email resent for ${orderNumber}.`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not resend order email.', 'error');
    }
  };

  if (session) {
    return (
      <main className="wrap">
        <Heading over="YOUR ZENVORA ACCOUNT" title={`Welcome, ${session.name}`} />

        <div className="account-grid">
          <section className="account-panel">
            <div className="account-panel-head">
              <div>
                <h3>Profile & Security</h3>
                <p className="hint">{session.email}</p>
              </div>
              <span className={`verify-pill ${session.isVerified ? 'verified' : 'pending'}`}>
                <CheckCircle2 size={14} />
                {session.isVerified ? 'Email Confirmed' : 'Verification Pending'}
              </span>
            </div>

            {!session.isVerified && session.role !== 'admin' && (
              <form className="verify-box" onSubmit={handleVerifyCode}>
                <p>
                  Enter the 6-digit confirmation code sent to <strong>{session.email}</strong> (or
                  click the confirmation link in your email).
                </p>
                <div className="verify-row">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="6-digit code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn" disabled={verifying}>
                    {verifying ? 'CONFIRMING...' : 'CONFIRM EMAIL'}
                  </button>
                  <button
                    type="button"
                    className="btn outline"
                    onClick={handleResendCode}
                    disabled={resending}
                  >
                    {resending ? 'SENDING...' : 'RESEND'}
                  </button>
                </div>
              </form>
            )}

            <form className="profile-form" onSubmit={handleSaveProfile}>
              <Field
                label="Full name"
                value={profileForm.name}
                onChange={(v) => setProfileForm((p) => ({ ...p, name: v }))}
              />
              <Field
                label="Phone number"
                type="tel"
                required={false}
                value={profileForm.phone}
                onChange={(v) => setProfileForm((p) => ({ ...p, phone: v }))}
              />
              <Field
                label="Default delivery address"
                required={false}
                value={profileForm.address}
                onChange={(v) => setProfileForm((p) => ({ ...p, address: v }))}
              />
              <Field
                label="City"
                required={false}
                value={profileForm.city}
                onChange={(v) => setProfileForm((p) => ({ ...p, city: v }))}
              />
              <div className="account-actions">
                <button type="submit" className="btn" disabled={savingProfile}>
                  {savingProfile ? 'SAVING...' : 'SAVE PROFILE'}
                </button>
                <Link className="btn outline" to="/shop">
                  CONTINUE SHOPPING
                </Link>
                <button type="button" className="btn outline" onClick={logout}>
                  SIGN OUT
                </button>
              </div>
            </form>
          </section>

          <section className="account-panel">
            <div className="account-panel-head">
              <div>
                <h3>My Orders</h3>
                <p className="hint">{orders.length} order(s) placed</p>
              </div>
              <PackageCheck size={20} color="#b89a68" />
            </div>

            {loadingOrders ? (
              <p className="hint">Loading your orders...</p>
            ) : orders.length === 0 ? (
              <div className="empty">
                You haven&apos;t placed an order yet. <Link to="/shop">Explore pieces →</Link>
              </div>
            ) : (
              <div className="order-history-list">
                {orders.map((order) => (
                  <article key={order.id} className="order-history-card">
                    <div className="order-history-top">
                      <div>
                        <b>{order.id}</b>
                        <small>{new Date(order.date).toLocaleDateString()}</small>
                      </div>
                      <span className={`order-status status-${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </div>
                    <ul className="order-items-mini">
                      {order.items.map((item) => (
                        <li key={item.productSku}>
                          <span>
                            {item.name} × {item.qty}
                          </span>
                          <span>{formatCurrency(item.price * item.qty)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="order-history-foot">
                      <div>
                        <strong>Total: {formatCurrency(order.total)}</strong>
                        {order.confirmationEmailSent && (
                          <span className="email-sent-note">
                            <Mail size={12} /> Confirmation emailed
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => handleResendOrderEmail(order.id)}
                      >
                        <RefreshCw size={11} /> Resend confirmation
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="wrap narrow">
      <Heading
        over="WELCOME TO ZENVORA"
        title={mode === 'login' ? 'Sign in to your account' : 'Create your account'}
        desc="Sign in or register before adding products to your bag and placing an order."
      />
      <div className="auth-switch">
        <button
          type="button"
          className={mode === 'login' ? 'active' : ''}
          onClick={() => {
            setMode('login');
            setError('');
          }}
        >
          LOGIN
        </button>
        <button
          type="button"
          className={mode === 'register' ? 'active' : ''}
          onClick={() => {
            setMode('register');
            setError('');
          }}
        >
          CREATE ACCOUNT
        </button>
      </div>
      <form className="form" onSubmit={submitAuth}>
        {mode === 'register' && (
          <>
            <Field
              label="Full name"
              value={form.name}
              onChange={(v) => change('name', v)}
              autoComplete="name"
            />
            <Field
              label="Phone number"
              value={form.phone}
              onChange={(v) => change('phone', v)}
              type="tel"
              autoComplete="tel"
            />
          </>
        )}
        <Field
          label="Email address"
          value={form.email}
          onChange={(v) => change('email', v)}
          type="email"
          autoComplete="email"
        />
        <Field
          label="Password"
          value={form.password}
          onChange={(v) => change('password', v)}
          type="password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        />
        {mode === 'register' && (
          <Field
            label="Confirm password"
            value={form.confirm}
            onChange={(v) => change('confirm', v)}
            type="password"
            autoComplete="new-password"
          />
        )}
        <button type="submit" className="btn form-submit" disabled={submitting}>
          {submitting
            ? 'PLEASE WAIT...'
            : mode === 'login'
            ? 'SIGN IN'
            : 'CREATE ACCOUNT'}
        </button>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </form>
      <p className="hint">
        After registering, Zenvora sends a confirmation email to verify your address and deliver
        order updates.
      </p>
    </main>
  );
}
