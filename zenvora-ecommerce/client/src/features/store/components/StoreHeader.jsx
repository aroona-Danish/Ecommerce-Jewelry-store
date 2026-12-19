import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  ShieldCheck,
  Menu,
  X,
  Search,
  User,
  LogOut
} from 'lucide-react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { formatCurrency } from '../../../shared/lib/currency.js';

export function StoreHeader() {
  const { cart, wishlist, session, logout, products, setCartDrawerOpen } = useStore();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const quantity = cart.reduce((sum, item) => sum + item.qty, 0);
  const closeMenu = () => setMenuOpen(false);

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.active &&
          `${p.name} ${p.category} ${p.material} ${p.id}`.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <>
      <div className="flex flex- announcement-bar">
        <marquee behavior="" direction="right">
        COMPLIMENTARY SHIPPING ON ORDERS OVER RS. 5,000 · MODERN HANDCRAFTED JEWELRY
        </marquee>
      </div>

      <header className="site-header">
        <div className="header-left">
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link className="logo" to="/" onClick={closeMenu}>
            ZENVORA
            <small>MODERN · DISTINCTIVE · PREMIUM</small>
          </Link>
        </div>

        <nav className={menuOpen ? 'is-open' : ''}>
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/shop" onClick={closeMenu}>
            Shop
          </NavLink>
          <NavLink to="/shop?best=1" onClick={closeMenu}>
            Best Sellers
          </NavLink>
          <NavLink to="/about" onClick={closeMenu}>
            Our Story
          </NavLink>
          {menuOpen && !session && (
            <div className="mobile-auth-actions">
              <Link className="btn outline" to="/account?mode=login" onClick={closeMenu}>
                LOGIN
              </Link>
              <Link className="btn" to="/account?mode=register" onClick={closeMenu}>
                REGISTER
              </Link>
            </div>
          )}
        </nav>

        <div className="navright">
          <button
            type="button"
            className="icon-btn"
            aria-label="Search products"
            onClick={() => setSearchOpen((o) => !o)}
          >
            <Search size={17} strokeWidth={1.8} />
          </button>

          <Link
            className="icon-btn badge-anchor"
            to="/wishlist"
            aria-label={`Wishlist, ${wishlist.length} items`}
            onClick={closeMenu}
          >
            <Heart size={17} strokeWidth={1.8} />
            {wishlist.length > 0 && <span className="nav-badge">{wishlist.length}</span>}
          </Link>

          <button
            type="button"
            className="icon-btn badge-anchor"
            aria-label={`Shopping bag, ${quantity} items`}
            onClick={() => {
              closeMenu();
              setCartDrawerOpen(true);
            }}
          >
            <ShoppingBag size={17} strokeWidth={1.8} />
            {quantity > 0 && <span className="nav-badge">{quantity}</span>}
          </button>

          {session ? (
            <div className="header-auth-group">
              <Link className="btn-nav-account" to="/account" onClick={closeMenu}>
                <User size={14} strokeWidth={1.8} />
                <span>{session.name.split(' ')[0]}</span>
              </Link>
              {session.role === 'admin' && (
                <Link
                  className="btn-nav-admin"
                  to="/admin"
                  aria-label="Admin Studio"
                  onClick={closeMenu}
                >
                  <ShieldCheck size={14} strokeWidth={1.8} />
                  <span>Admin Studio</span>
                </Link>
              )}
              <button
                type="button"
                className="icon-btn"
                aria-label="Sign out"
                title="Sign out"
                onClick={() => {
                  logout();
                  closeMenu();
                }}
              >
                <LogOut size={16} strokeWidth={1.8} />
              </button>
            </div>
          ) : (
            <div className="header-auth-buttons">
              <Link className="btn-header-login" to="/account?mode=login" onClick={closeMenu}>
                Login
              </Link>
              <Link className="btn-header-register" to="/account?mode=register" onClick={closeMenu}>
                Register
              </Link>
            </div>
          )}
        </div>
      </header>

      {searchOpen && (
        <div className="search-popover-backdrop" onClick={() => setSearchOpen(false)}>
          <div className="search-popover" onClick={(e) => e.stopPropagation()}>
            <form className="search-popover-form" onSubmit={submitSearch}>
              <Search size={17} color="#85817a" />
              <input
                autoFocus
                type="search"
                placeholder="Search earrings, bridal sets, stainless steel, SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn">
                SEARCH
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close search"
                onClick={() => setSearchOpen(false)}
              >
                <X size={18} />
              </button>
            </form>

            {quickResults.length > 0 && (
              <div className="search-quick-results">
                {quickResults.map((item) => (
                  <Link
                    key={item.id}
                    to={`/product/${item.id}`}
                    className="search-result-row"
                    onClick={() => setSearchOpen(false)}
                  >
                    <img src={item.image} alt={item.name} />
                    <div>
                      <b>{item.name}</b>
                      <small>
                        {item.category} · {item.material}
                      </small>
                    </div>
                    <span>{formatCurrency(item.price)}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
