import React from 'react';
import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        {/* Brand & Contact */}
        <div className="footer-col">
          <div className="footer-brand">
            <span className="brand-icon">🍽️</span>
            <h3>Friends Cafe</h3>
          </div>
          <p className="footer-desc">
            An artisanal Indian dining sanctuary blending regional heritage recipes, clay tandoor grilling,
            fragrant dum biryanis, and crafted refreshments in the heart of the city.
          </p>
          <div className="footer-meta">
            <p>📍 452 Heritage Boulevard, Park Street Area</p>
            <p>📞 +91 83890 66734 • ✉️ reservations@friendscafe.com</p>
          </div>
        </div>

        {/* Service Hours */}
        <div className="footer-col">
          <h4>Hours of Service</h4>
          <ul className="footer-hours">
            <li>
              <span>Monday – Thursday</span>
              <strong>5:00 PM – 10:00 PM</strong>
            </li>
            <li>
              <span>Friday</span>
              <strong>5:00 PM – 11:00 PM</strong>
            </li>
            <li>
              <span>Saturday (Brunch & Dinner)</span>
              <strong>11:30 AM – 11:00 PM</strong>
            </li>
            <li>
              <span>Sunday (Brunch & Dinner)</span>
              <strong>11:30 AM – 9:30 PM</strong>
            </li>
          </ul>
        </div>

        {/* Quick Navigation */}
        <div className="footer-col">
          <h4>Quick Navigation</h4>
          <ul className="footer-links">
            <li><Link to="/">Home Overview</Link></li>
            <li><Link to="/menu">Royal Indian Menu</Link></li>
            <li><Link to="/reserve">Book a Table</Link></li>
            <li><Link to="/my-reservations">Customer Reservations</Link></li>
            <li><Link to="/profile">Guest Profile</Link></li>
            <li><Link to="/staff/login">Staff Management Portal</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {CURRENT_YEAR} Friends Cafe. Fine Indian Dining & Artisanal Refreshments. All rights reserved.</p>
      </div>
    </footer>
  );
}
