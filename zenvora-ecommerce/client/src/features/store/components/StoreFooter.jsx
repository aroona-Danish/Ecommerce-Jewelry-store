import React from 'react';
import { Link } from 'react-router-dom';

export function StoreFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <b className="footer-brand">ZENVORA</b>
          <p className="footer-tagline">Modern · Distinctive · Premium</p>
          <p className="footer-desc">
            Elevated everyday jewelry crafted to mark your moments and express your confidence.
          </p>
        </div>
        <div>
          <h4>Collections</h4>
          <div className="footer-links">
            <Link to="/shop">All Pieces</Link>
            <Link to="/shop?best=1">Best Sellers</Link>
            <Link to="/category/Earrings">Earrings</Link>
            <Link to="/category/Bridal%20Collection">Bridal Collection</Link>
          </div>
        </div>
        <div>
          <h4>Customer Care</h4>
          <div className="footer-links">
            <Link to="/account">My Account & Orders</Link>
            <Link to="/cart">Shopping Bag</Link>
            <Link to="/wishlist">Saved Wishlist</Link>
            <Link to="/about">Our Story</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <small>© {new Date().getFullYear()} Zenvora Jewelry. Wear Your Confidence. All rights reserved.</small>
      </div>
    </footer>
  );
}
