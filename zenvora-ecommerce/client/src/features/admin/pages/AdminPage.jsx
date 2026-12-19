import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  Mail,
  Store,
  LogOut,
  Eye
} from 'lucide-react';
import { Heading } from '../../../shared/components/Heading.jsx';
import { Field } from '../../../shared/components/Field.jsx';
import { formatCurrency } from '../../../shared/lib/currency.js';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { useToast } from '../../../shared/context/ToastContext.jsx';
import { api } from '../../../shared/api/client.js';
import { StatCard } from '../components/StatCard.jsx';
import { ProductTable } from '../components/ProductTable.jsx';
import { ProductEditor } from '../components/ProductEditor.jsx';
import { EmailPreviewModal } from '../components/EmailPreviewModal.jsx';

export function AdminPage() {
  const { session, login, logout, categories, refreshCatalog } = useStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState('overview');
  const [editing, setEditing] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [adminProducts, setAdminProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [emails, setEmails] = useState([]);
  const [stats, setStats] = useState(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [previewEmail, setPreviewEmail] = useState(null);

  const [newCategory, setNewCategory] = useState('');
  const [categoryTarget, setCategoryTarget] = useState('');
  const [newSubcategory, setNewSubcategory] = useState('');
  const [catError, setCatError] = useState('');

  const isAdmin = session?.role === 'admin';

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [statsRes, prodRes, orderRes, custRes, emailRes] = await Promise.all([
        api.getAdminStats(),
        api.getProducts({ includeHidden: '1' }),
        api.getAllOrders(),
        api.getAdminCustomers(),
        api.getAdminEmails()
      ]);
      setStats(statsRes.stats);
      setAdminProducts(prodRes.products || []);
      setOrders(orderRes.orders || []);
      setCustomers(custRes.customers || []);
      setEmails(emailRes.emails || []);
    } catch (err) {
      showToast(err.message || 'Could not load admin dashboard data.', 'error');
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleAdminSignIn = async (event) => {
    event.preventDefault();
    setAuthError('');
    setSigningIn(true);
    try {
      const res = await login(credentials.email.trim(), credentials.password);
      if (res.user.role !== 'admin') {
        logout();
        setAuthError('This account does not have administrator privileges.');
        return;
      }
      showToast('Signed in to Zenvora Admin Studio.', 'success');
    } catch (err) {
      setAuthError(err.message || 'Incorrect admin email or password.');
    } finally {
      setSigningIn(false);
    }
  };

  const saveProduct = async (product) => {
    setSavingProduct(true);
    try {
      if (editing?.id) {
        await api.updateProduct(editing.id, product);
        showToast('Product updated.', 'success');
      } else {
        await api.createProduct(product);
        showToast('Product added to catalogue.', 'success');
      }
      setEditing(null);
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Failed to save product.', 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Permanently delete this product from the catalogue?')) return;
    try {
      await api.deleteProduct(id);
      showToast('Product deleted.', 'info');
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Failed to delete product.', 'error');
    }
  };

  const toggleActive = async (product) => {
    try {
      await api.toggleProduct(product.id);
      await Promise.all([loadAdminData(), refreshCatalog()]);
    } catch (err) {
      showToast(err.message || 'Could not toggle visibility.', 'error');
    }
  };

  const addCategory = async (event) => {
    event.preventDefault();
    setCatError('');
    const name = newCategory.trim();
    if (!name) return;
    try {
      await api.createCategory({ name });
      setNewCategory('');
      showToast(`Category "${name}" added.`, 'success');
      await refreshCatalog();
    } catch (err) {
      setCatError(err.message || 'Could not add category.');
    }
  };

  const addSubcategory = async (event) => {
    event.preventDefault();
    setCatError('');
    if (!categoryTarget || !newSubcategory.trim()) return;
    try {
      await api.addSubcategory(categoryTarget, newSubcategory.trim());
      setNewSubcategory('');
      showToast('Subcategory added.', 'success');
      await refreshCatalog();
    } catch (err) {
      setCatError(err.message || 'Could not add subcategory.');
    }
  };

  const removeCategory = async (name) => {
    setCatError('');
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await api.deleteCategory(name);
      showToast(`Category "${name}" removed.`, 'info');
      await refreshCatalog();
    } catch (err) {
      setCatError(err.message || 'Could not delete category.');
    }
  };

  const handleOrderStatusChange = async (orderNumber, status) => {
    try {
      await api.updateOrderStatus(orderNumber, { status, notifyCustomer: true });
      showToast(`Order ${orderNumber} updated to ${status} (customer notified).`, 'success');
      await loadAdminData();
    } catch (err) {
      showToast(err.message || 'Failed to update order status.', 'error');
    }
  };

  const handleResendOrderEmail = async (orderNumber) => {
    try {
      await api.resendOrderConfirmation(orderNumber);
      showToast(`Confirmation email resent for ${orderNumber}.`, 'success');
      await loadAdminData();
    } catch (err) {
      showToast(err.message || 'Could not resend confirmation email.', 'error');
    }
  };

  if (!isAdmin) {
    return (
      <main className="adminlogin">
        <form className="form" onSubmit={handleAdminSignIn}>
          <Heading
            over="ZENVORA CONTROL PANEL"
            title="Admin sign in"
            desc="Manage products, categories, orders, customers, and confirmation emails."
          />
          <Field
            label="Admin email"
            type="email"
            value={credentials.email}
            onChange={(v) => setCredentials((old) => ({ ...old, email: v }))}
          />
          <Field
            label="Password"
            type="password"
            value={credentials.password}
            onChange={(v) => setCredentials((old) => ({ ...old, password: v }))}
          />
          <button type="submit" className="btn form-submit" disabled={signingIn}>
            {signingIn ? 'SIGNING IN...' : 'SIGN IN TO DASHBOARD'}
          </button>
          {authError && <p className="error">{authError}</p>}
          <p className="hint">
            Restricted access. Sign in with an administrator account stored in the database.
          </p>
          <Link to="/">← Back to storefront</Link>
        </form>
      </main>
    );
  }

  const filteredOrders =
    orderStatusFilter === 'All'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  const menuItems = [
    { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
    { id: 'products', label: 'Products', Icon: Package },
    { id: 'categories', label: 'Categories', Icon: Tags },
    { id: 'orders', label: 'Orders', Icon: ShoppingCart },
    { id: 'customers', label: 'Customers', Icon: Users },
    { id: 'emails', label: 'Email Logs', Icon: Mail }
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/">
          ZENVORA
          <small>ADMIN STUDIO</small>
        </Link>
        <div className="admin-menu">
          {menuItems.map(({ id, label, Icon }) => (
            <button
              type="button"
              key={id}
              className={tab === id ? 'selected' : ''}
              onClick={() => {
                setTab(id);
                setEditing(null);
                setCatError('');
              }}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div className="admin-side-bottom">
          <Link to="/">
            <Store size={16} /> <span>View storefront</span>
          </Link>
          <button type="button" onClick={logout}>
            <LogOut size={16} /> <span>Sign out</span>
          </button>
        </div>
      </aside>

      <section className="admin-main">
        <div className="admin-topbar">
          <div>
            <small>ZENVORA / CONTROL PANEL</small>
            <h1>{editing ? 'Product editor' : tab}</h1>
          </div>
          <span className="admin-user">{session.name}</span>
        </div>

        {tab === 'overview' && (
          <>
            <div className="stats">
              <StatCard
                title="Total products"
                value={stats?.totalProducts ?? adminProducts.length}
                detail={`${stats?.visibleProducts ?? 0} visible`}
              />
              <StatCard
                title="Total orders"
                value={stats?.totalOrders ?? orders.length}
                detail={`${stats?.pendingOrders ?? 0} pending`}
              />
              <StatCard
                title="Revenue"
                value={formatCurrency(stats?.revenue ?? 0)}
                detail="Excl. cancelled"
              />
              <StatCard
                title="Customers / Emails"
                value={stats?.totalCustomers ?? customers.length}
                detail={`${stats?.emailCount ?? emails.length} emails sent`}
              />
            </div>

            {stats?.lowStockProducts?.length > 0 && (
              <div className="low-stock-alert">
                <strong>Low stock alert:</strong>{' '}
                {stats.lowStockProducts.map((p) => `${p.name} (${p.stock})`).join(' · ')}
              </div>
            )}

            <div className="admin-section-head">
              <h2>Recent products</h2>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setTab('products');
                  setEditing(null);
                }}
              >
                MANAGE CATALOGUE
              </button>
            </div>
            <ProductTable
              products={adminProducts.slice(0, 6)}
              onEdit={(p) => {
                setTab('products');
                setEditing(p);
              }}
              onDelete={deleteProduct}
              onToggle={toggleActive}
            />

            <div className="admin-section-head">
              <h2>Recent orders</h2>
              <button type="button" className="text-button" onClick={() => setTab('orders')}>
                VIEW ALL
              </button>
            </div>
            <OrdersTable
              orders={orders.slice(0, 5)}
              onStatusChange={handleOrderStatusChange}
              onResendEmail={handleResendOrderEmail}
            />
          </>
        )}

        {tab === 'products' && (
          <>
            {editing ? (
              <ProductEditor
                key={editing.id || 'new'}
                product={editing.id ? editing : null}
                categories={categories}
                onCancel={() => setEditing(null)}
                onSave={saveProduct}
                saving={savingProduct}
              />
            ) : (
              <>
                <div className="admin-section-head">
                  <div>
                    <h2>Product catalogue</h2>
                    <p>{adminProducts.length} products in MongoDB</p>
                  </div>
                  <button type="button" className="btn" onClick={() => setEditing({})}>
                    + ADD PRODUCT
                  </button>
                </div>
                <ProductTable
                  products={adminProducts}
                  onEdit={setEditing}
                  onDelete={deleteProduct}
                  onToggle={toggleActive}
                />
              </>
            )}
          </>
        )}

        {tab === 'categories' && (
          <>
            <div className="admin-section-head">
              <div>
                <h2>Store categories</h2>
                <p>Categories automatically appear in storefront navigation.</p>
              </div>
            </div>
            <form className="inline-form" onSubmit={addCategory}>
              <Field
                label="New category name"
                value={newCategory}
                onChange={setNewCategory}
                placeholder="e.g. Hair Accessories"
              />
              <button type="submit" className="btn">
                ADD CATEGORY
              </button>
            </form>
            <form className="inline-form" onSubmit={addSubcategory}>
              <label className="field">
                <span>Select category</span>
                <select
                  required
                  value={categoryTarget}
                  onChange={(e) => setCategoryTarget(e.target.value)}
                >
                  <option value="">Choose category</option>
                  {categories.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <Field
                label="New subcategory"
                value={newSubcategory}
                onChange={setNewSubcategory}
                placeholder="e.g. Claw Clips"
              />
              <button type="submit" className="btn">
                ADD SUBCATEGORY
              </button>
            </form>
            {catError && <p className="error">{catError}</p>}
            <div className="admin-category-grid">
              {categories.map((c) => (
                <div className="admin-category-card" key={c.name}>
                  <div>
                    <b>{c.name}</b>
                    <small>
                      {adminProducts.filter((p) => p.category === c.name).length} products
                    </small>
                  </div>
                  <div className="subcategory-list">
                    {c.subcategories.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="danger-text"
                    onClick={() => removeCategory(c.name)}
                  >
                    Delete category
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'orders' && (
          <>
            <div className="admin-section-head">
              <div>
                <h2>Customer orders</h2>
                <p>Updating an order status notifies the customer by email automatically.</p>
              </div>
              <select
                className="status-select"
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
              >
                {['All', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                  (s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  )
                )}
              </select>
            </div>
            <OrdersTable
              orders={filteredOrders}
              onStatusChange={handleOrderStatusChange}
              onResendEmail={handleResendOrderEmail}
            />
          </>
        )}

        {tab === 'customers' && (
          <>
            <div className="admin-section-head">
              <div>
                <h2>Registered customers</h2>
                <p>{customers.length} customer accounts</p>
              </div>
            </div>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Verification</th>
                    <th>Orders</th>
                    <th>Spent</th>
                    <th>Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id || c.email}>
                      <td>{c.name}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || '—'}</td>
                      <td>
                        <span className={`status-pill ${c.isVerified ? 'active' : 'hidden'}`}>
                          {c.isVerified ? 'Confirmed' : 'Pending'}
                        </span>
                      </td>
                      <td>{c.orderCount ?? 0}</td>
                      <td>{formatCurrency(c.totalSpent ?? 0)}</td>
                      <td>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!customers.length && <p className="empty">No customer registrations yet.</p>}
            </div>
          </>
        )}

        {tab === 'emails' && (
          <>
            <div className="admin-section-head">
              <div>
                <h2>Customer email logs</h2>
                <p>Track verification, order confirmation, and status update emails.</p>
              </div>
              <button type="button" className="btn outline" onClick={loadAdminData}>
                REFRESH LOGS
              </button>
            </div>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Recipient</th>
                    <th>Type</th>
                    <th>Subject</th>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Sent At</th>
                    <th>Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {emails.map((email) => (
                    <tr key={email.id}>
                      <td>{email.to}</td>
                      <td>{email.type.replace('_', ' ')}</td>
                      <td>{email.subject}</td>
                      <td>{email.relatedOrder || '—'}</td>
                      <td>
                        <span
                          className={`status-pill ${
                            email.status === 'failed' ? 'hidden' : 'active'
                          }`}
                        >
                          {email.status}
                        </span>
                      </td>
                      <td>{new Date(email.createdAt).toLocaleString()}</td>
                      <td>
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => setPreviewEmail(email)}
                        >
                          <Eye size={13} /> View HTML
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!emails.length && <p className="empty">No emails dispatched yet.</p>}
            </div>
          </>
        )}
      </section>

      <EmailPreviewModal email={previewEmail} onClose={() => setPreviewEmail(null)} />
    </div>
  );
}

function OrdersTable({ orders, onStatusChange, onResendEmail }) {
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Delivery</th>
            <th>Items</th>
            <th>Total</th>
            <th>Email</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>{order.id}</td>
              <td>
                {order.name}
                <small>{order.email}</small>
              </td>
              <td>
                {order.city}
                <small>{order.phone}</small>
              </td>
              <td>{order.items?.reduce((sum, item) => sum + item.qty, 0) || 0}</td>
              <td>{formatCurrency(order.total)}</td>
              <td>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => onResendEmail(order.id)}
                >
                  {order.confirmationEmailSent ? 'Sent · Resend' : 'Send email'}
                </button>
              </td>
              <td>{order.date ? new Date(order.date).toLocaleDateString() : '—'}</td>
              <td>
                <select
                  className="status-select"
                  value={order.status}
                  onChange={(e) => onStatusChange(order.id, e.target.value)}
                >
                  {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(
                    (status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    )
                  )}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!orders.length && <p className="empty">No orders have been placed yet.</p>}
    </div>
  );
}
