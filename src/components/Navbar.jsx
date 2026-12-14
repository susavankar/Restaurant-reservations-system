import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReservation } from '../context/ReservationContext';

export default function Navbar() {
  const { currentCustomer, currentStaff, logoutCustomer, logoutStaff } = useReservation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const closeMenu = () => setMobileMenuOpen(false);

  const handleCustomerLogout = () => {
    logoutCustomer();
    closeMenu();
    navigate('/login');
  };

  const handleStaffLogout = () => {
    logoutStaff();
    closeMenu();
    navigate('/staff/login');
  };

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        {/* Brand / Logo */}
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon">🍽️</span>
          <div className="brand-text">
            <span className="brand-title">Friends Cafe</span>
            <span className="brand-subtitle">Fine Dining & Cocktails</span>
          </div>
        </Link>

        {/* Mobile Toggle Button */}
        <button
          className="mobile-toggle-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>

        {/* Navigation Links */}
        <nav className={`navbar-nav ${mobileMenuOpen ? 'nav-open' : ''}`}>
          {/* Customer Links */}
          <div className="nav-section">
            <Link
              to="/"
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Home
            </Link>
            <Link
              to="/menu"
              className={`nav-link ${location.pathname === '/menu' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              Indian Menu
            </Link>
            <Link
              to="/reserve"
              className={`nav-link reserve-cta ${location.pathname === '/reserve' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              ✦ Make Reservation
            </Link>
            <Link
              to="/my-reservations"
              className={`nav-link ${location.pathname === '/my-reservations' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              My Bookings
            </Link>
          </div>

          {/* Divider */}
          <div className="nav-divider"></div>

          {/* Staff Links */}
          <div className="nav-section staff-links">
            {currentStaff ? (
              <>
                <Link
                  to="/staff/dashboard"
                  className={`nav-link staff-link ${location.pathname === '/staff/dashboard' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Dashboard
                </Link>
                <Link
                  to="/staff/floor-plan"
                  className={`nav-link staff-link ${location.pathname === '/staff/floor-plan' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  🪑 Floor Plan
                </Link>
                <Link
                  to="/staff/waitlist"
                  className={`nav-link staff-link ${location.pathname === '/staff/waitlist' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Waitlist
                </Link>
              </>
            ) : (
              <Link
                to="/staff/login"
                className={`nav-link staff-link-ghost ${location.pathname === '/staff/login' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Staff Portal
              </Link>
            )}
          </div>

          {/* Auth State & Actions */}
          <div className="nav-auth">
            {currentCustomer ? (
              <div className="user-dropdown">
                <Link
                  to="/profile"
                  className={`user-pill ${location.pathname === '/profile' ? 'active' : ''}`}
                  onClick={closeMenu}
                  title="View Profile"
                >
                  <span className="user-avatar">{currentCustomer.name.charAt(0)}</span>
                  <span className="user-name">{currentCustomer.name.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={handleCustomerLogout}
                  className="btn-logout"
                  title="Sign out of customer account"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn-login" onClick={closeMenu}>
                Customer Login
              </Link>
            )}

            {currentStaff && (
              <div className="staff-indicator">
                <span className="staff-tag">Staff: {currentStaff.name.split(' ')[0]}</span>
                <button onClick={handleStaffLogout} className="btn-staff-exit" title="Sign out staff">
                  ✕
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
