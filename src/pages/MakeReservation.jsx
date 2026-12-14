import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useReservation } from '../context/ReservationContext';
import { getRelativeDate, SEATING_OPTIONS, TIME_SLOTS } from '../utils/constants';

export default function MakeReservation() {
  const { currentCustomer, addReservation, checkAvailability } = useReservation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  // URL parameters if coming from home quick search
  const defaultDate = searchParams.get('date') || getRelativeDate(0);
  const defaultGuests = searchParams.get('guests') || '2';
  const defaultTime = searchParams.get('time') || '19:00';

  // Format time if passed in 24h into nearest slot
  const formatDefaultTimeSlot = (time) => {
    if (time.includes('PM') || time.includes('AM')) return time;
    if (time === '19:00') return '07:00 PM';
    if (time === '18:00') return '06:00 PM';
    if (time === '20:00') return '08:00 PM';
    if (time === '21:00') return '09:00 PM';
    if (time === '12:30') return '12:30 PM';
    if (time === '13:30') return '01:30 PM';
    return '07:00 PM';
  };

  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState(formatDefaultTimeSlot(defaultTime));
  const [guests, setGuests] = useState(Number(defaultGuests) || 2);
  const [seatingPreference, setSeatingPreference] = useState(SEATING_OPTIONS[0]);
  const [specialRequests, setSpecialRequests] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availability, setAvailability] = useState(null);

  // Customer contact info
  const [customerName, setCustomerName] = useState(currentCustomer ? currentCustomer.name : '');
  const [customerEmail, setCustomerEmail] = useState(currentCustomer ? currentCustomer.email : '');
  const [customerPhone, setCustomerPhone] = useState(currentCustomer ? currentCustomer.phone : '');

  const [error, setError] = useState('');

  // Check live availability on date, time, guests, preference changes
  useEffect(() => {
    let isCurrent = true;
    async function check() {
      if (checkAvailability && date && time) {
        try {
          const res = await checkAvailability({ date, time, guests, seatingPreference });
          if (isCurrent && res && res.success) {
            setAvailability(res);
          }
        } catch {
          // ignore
        }
      }
    }
    check();
    return () => { isCurrent = false; };
  }, [date, time, guests, seatingPreference, checkAvailability]);

  // Prefill dish if coming from menu
  useEffect(() => {
    if (location.state?.specialNote) {
      setSpecialRequests((prev) =>
        prev ? `${prev}\n${location.state.specialNote}` : location.state.specialNote
      );
    }
  }, [location.state]);

  useEffect(() => {
    if (currentCustomer) {
      setCustomerName(currentCustomer.name);
      setCustomerEmail(currentCustomer.email);
      setCustomerPhone(currentCustomer.phone);
    }
  }, [currentCustomer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!date) {
      setError('Please select a reservation date.');
      return;
    }
    if (!time) {
      setError('Please select a dining time slot.');
      return;
    }
    if (!guests || guests < 1) {
      setError('Number of guests must be at least 1.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('Please provide your name and phone number for table confirmation.');
      return;
    }

    setIsSubmitting(true);
    try {
      const newBooking = await addReservation({
        customerName,
        customerEmail,
        customerPhone,
        date,
        time,
        guests,
        seatingPreference,
        specialRequests
      });

      if (newBooking && newBooking.id) {
        navigate(`/confirmation/${newBooking.id}`);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit reservation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="reservation-page">
      <div className="page-header">
        <span className="page-badge">Table Booking</span>
        <h1>Reserve Your Dining Table</h1>
        <p>Select your preferred dining date, seating atmosphere, and guest details below.</p>
      </div>

      <div className="reservation-layout">
        {/* Booking Form */}
        <div className="reservation-form-container">
          <form onSubmit={handleSubmit} className="reservation-form">
            {error && <div className="alert alert-error">{error}</div>}

            {/* Step 1: Dining Details */}
            <div className="form-section">
              <div className="section-title-wrap">
                <span className="step-num">1</span>
                <h3>Date, Time & Party Size</h3>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label htmlFor="res-date">Reservation Date *</label>
                  <input
                    id="res-date"
                    type="date"
                    min={getRelativeDate(0)}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="res-time">Dining Time *</label>
                  <select
                    id="res-time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="res-guests">Number of Guests *</label>
                  <div className="guest-counter">
                    <button
                      type="button"
                      className="counter-btn"
                      onClick={() => setGuests(Math.max(1, guests - 1))}
                    >
                      -
                    </button>
                    <span className="counter-val">{guests} {guests === 1 ? 'Guest' : 'Guests'}</span>
                    <button
                      type="button"
                      className="counter-btn"
                      onClick={() => setGuests(Math.min(16, guests + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Seating Preference */}
            <div className="form-section">
              <div className="section-title-wrap">
                <span className="step-num">2</span>
                <h3>Select Seating Preference</h3>
              </div>

              <div className="seating-options-grid">
                {SEATING_OPTIONS.map((opt) => (
                  <label
                    key={opt}
                    className={`seating-card ${seatingPreference === opt ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="seatingPreference"
                      value={opt}
                      checked={seatingPreference === opt}
                      onChange={() => setSeatingPreference(opt)}
                    />
                    <div className="seating-info">
                      <span className="seating-name">{opt}</span>
                      <span className="seating-sub">
                        {opt.includes('Window') && 'City streetscape view'}
                        {opt.includes('Patio') && 'Outdoor heated garden terrace'}
                        {opt.includes('Booth') && 'Cozy plush velvet booth'}
                        {opt.includes('Indoor') && 'Central dining hall atmosphere'}
                        {opt.includes('Bar') && 'Front row cocktail lounge'}
                        {opt.includes('Private') && 'Dedicated banquet room'}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Step 3: Contact & Special Requests */}
            <div className="form-section">
              <div className="section-title-wrap">
                <span className="step-num">3</span>
                <h3>Guest Contact Information</h3>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="res-name">Full Name *</label>
                  <input
                    id="res-name"
                    type="text"
                    required
                    placeholder="e.g. Eleanor Vance"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="res-phone">Phone Number *</label>
                  <input
                    id="res-phone"
                    type="tel"
                    required
                    placeholder="+1 (555) 000-0000"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="res-email">Email Address</label>
                <input
                  id="res-email"
                  type="email"
                  placeholder="name@example.com (for booking receipt)"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="res-notes">Special Requests / Dietary Notes (Optional)</label>
                <textarea
                  id="res-notes"
                  rows="3"
                  placeholder="e.g. Birthday celebration, celebrating anniversary, gluten sensitivity, quiet corner..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                ></textarea>
              </div>
            </div>

            <div className="form-submit-row">
              <button
                type="submit"
                className="btn btn-primary btn-large btn-book-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Securing Your Table...' : '✓ Book Reservation'}
              </button>
              <p className="guarantee-note">
                🔒 Instant reservation confirmation. No advance deposit or card required.
              </p>
            </div>
          </form>
        </div>

        {/* Live Reservation Summary Sidebar */}
        <aside className="reservation-summary-sidebar">
          <div className="summary-card">
            <h3>Reservation Summary</h3>
            <div className="summary-restaurant">
              <h4>Friends Cafe</h4>
              <p>📍 452 Culinary Boulevard</p>
            </div>

            <div className="summary-details-list">
              <div className="summary-item">
                <span className="summary-label">📅 Date</span>
                <span className="summary-value">{date}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">⏰ Time</span>
                <span className="summary-value">{time}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">👥 Party Size</span>
                <span className="summary-value">{guests} {guests === 1 ? 'Guest' : 'Guests'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">🪑 Seating</span>
                <span className="summary-value highlight">{seatingPreference}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">👤 Guest Name</span>
                <span className="summary-value">{customerName || '—'}</span>
              </div>
              {availability && (
                <div className="summary-item">
                  <span className="summary-label">⚡ Status</span>
                  <span className="summary-value" style={{ color: availability.isAvailable ? '#10b981' : '#f59e0b', fontWeight: 600 }}>
                    {availability.isAvailable ? `✓ Available (${availability.availableTablesCount} tables)` : '⚠ Limited Availability'}
                  </span>
                </div>
              )}
            </div>

            <div className="summary-policy">
              <strong>Dining Policy</strong>
              <p>Tables are held for 15 minutes past reservation time. Free cancellation anytime from your account.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
