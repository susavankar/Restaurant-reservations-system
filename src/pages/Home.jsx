import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getRelativeDate } from '../utils/constants';

export default function Home() {
  const navigate = useNavigate();
  const [quickDate, setQuickDate] = useState(getRelativeDate(0));
  const [quickGuests, setQuickGuests] = useState('2');
  const [quickTime, setQuickTime] = useState('19:00');

  const handleQuickSearch = (e) => {
    e.preventDefault();
    navigate(`/reserve?date=${quickDate}&guests=${quickGuests}&time=${quickTime}`);
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <div className="hero-badge">✨ An Extraordinary Indian Culinary Journey</div>
          <h1 className="hero-title">Friends Cafe</h1>
          <p className="hero-subtitle">
            Where authentic royal Indian tandoor, fragrant dum biryanis, and artisanal refreshments meet warm Indian hospitality.
            Reserve your table in seconds and savor an unforgettable dining experience.
          </p>

          <div className="hero-actions">
            <Link to="/reserve" className="btn btn-primary btn-large">
              🍽️ Make a Reservation
            </Link>
            <Link to="/menu" className="btn btn-outline btn-large">
              📜 Explore Indian Menu
            </Link>
            <Link to="/my-reservations" className="btn btn-outline btn-large">
              View My Bookings
            </Link>
          </div>

          {/* Quick Booking Bar */}
          <div className="quick-booking-card">
            <h3 className="quick-booking-title">Quick Table Availability</h3>
            <form onSubmit={handleQuickSearch} className="quick-booking-form">
              <div className="quick-field">
                <label>Date</label>
                <input
                  type="date"
                  value={quickDate}
                  min={getRelativeDate(0)}
                  onChange={(e) => setQuickDate(e.target.value)}
                  required
                />
              </div>

              <div className="quick-field">
                <label>Time</label>
                <select value={quickTime} onChange={(e) => setQuickTime(e.target.value)}>
                  <option value="12:30">12:30 PM (Lunch)</option>
                  <option value="13:30">01:30 PM (Lunch)</option>
                  <option value="18:00">06:00 PM (Early Dinner)</option>
                  <option value="19:00">07:00 PM (Dinner)</option>
                  <option value="20:00">08:00 PM (Dinner)</option>
                  <option value="21:00">09:00 PM (Late Dinner)</option>
                </select>
              </div>

              <div className="quick-field">
                <label>Guests</label>
                <select value={quickGuests} onChange={(e) => setQuickGuests(e.target.value)}>
                  <option value="1">1 Person</option>
                  <option value="2">2 Guests</option>
                  <option value="3">3 Guests</option>
                  <option value="4">4 Guests</option>
                  <option value="5">5 Guests</option>
                  <option value="6">6+ Guests (Large Party)</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary quick-submit-btn">
                Find Table →
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="features-section">
        <div className="section-header">
          <span className="section-tag">Why Friends Cafe</span>
          <h2>A Dining Atmosphere Crafted For Every Occasion</h2>
          <p>Every detail from our open kitchen to bespoke pairings is thoughtfully orchestrated.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🔥</div>
            <h3>Clay Oven Tandoor</h3>
            <p>Charcoal-smoked paneer tikka, tender succulent kebabs, and warm artisanal butter naans.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🍛</div>
            <h3>Heritage Flavours</h3>
            <p>Overnight slow-cooked Dal Makhani, Old Delhi Butter Chicken, and hand-ground royal spices.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🌿</div>
            <h3>Starlit Garden Terrace</h3>
            <p>Comfortable open-air seating for family gatherings, celebrations, and festive dining.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Instant Confirmation</h3>
            <p>Zero wait times with instant online booking, easy modifications, and live waitlists.</p>
          </div>
        </div>
      </section>

      {/* Seating Showcase */}
      <section className="ambiance-section">
        <div className="ambiance-container">
          <div className="ambiance-text">
            <span className="section-tag">Seating Options</span>
            <h2>Select Your Ideal Atmosphere</h2>
            <p>
              Whether you are planning an intimate anniversary, a lively business luncheon,
              or sunset cocktails, our reservation system allows you to pick your preferred seating arrangement.
            </p>
            <ul className="seating-list">
              <li><strong>Window View:</strong> Serene streetscape and golden-hour sunset vistas.</li>
              <li><strong>Patio & Terrace:</strong> Fresh open air under heated pergolas.</li>
              <li><strong>Main Dining Booth:</strong> Velvet-cushioned comfort for immersive conversation.</li>
              <li><strong>Bar & High Top:</strong> Front-row action to cocktail mixology and craft small bites.</li>
            </ul>
            <Link to="/reserve" className="btn btn-primary">
              Reserve Your Table Now
            </Link>
          </div>

          <div className="ambiance-card-box">
            <div className="ambiance-stat-card">
              <span className="stat-number">4.9 ★</span>
              <span className="stat-desc">Over 2,400+ 5-Star Guest Reviews</span>
            </div>
            <div className="ambiance-quote-card">
              <p>"The finest Dal Makhani, Awadhi Biryani, and most attentive service in town. Booking a table online took less than 30 seconds."</p>
              <span className="quote-author">— Metropolis Dining Gazette</span>
            </div>
          </div>
        </div>
      </section>

      {/* Ready to Join Us CTA */}
      <section className="cta-banner">
        <h2>Join Us Tonight at Friends Cafe</h2>
        <p>Tables fill up quickly for weekend evening services. Reserve in advance to ensure your preferred time.</p>
        <Link to="/reserve" className="btn btn-primary btn-large">
          ✦ Book Your Table Now
        </Link>
      </section>
    </div>
  );
}
