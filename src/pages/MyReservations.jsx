import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReservation } from '../context/ReservationContext';
import StatusBadge from '../components/StatusBadge';
import { getRelativeDate, formatTimeDisplay } from '../utils/constants';

export default function MyReservations() {
  const { reservations, currentCustomer, cancelReservation } = useReservation();
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' | 'past' | 'all'

  // If customer is logged in, show their reservations.
  // If not logged in, show all reservations that match John Doe as demo customer or all customer bookings.
  const customerEmail = currentCustomer?.email?.toLowerCase();
  const customerId = currentCustomer?.id;

  const userReservations = reservations.filter((r) => {
    if (!currentCustomer) return true; // show demo list if no customer logged in
    return (
      (r.customerId && r.customerId === customerId) ||
      (r.customerEmail && r.customerEmail.toLowerCase() === customerEmail)
    );
  });

  const todayStr = getRelativeDate(0);

  // Split into upcoming and past
  const upcomingReservations = userReservations.filter((r) => {
    // upcoming if date >= today and status is not 'Completed'
    return r.date >= todayStr && r.status !== 'Completed' && r.status !== 'Cancelled';
  });

  const pastReservations = userReservations.filter((r) => {
    return r.date < todayStr || r.status === 'Completed' || r.status === 'Cancelled';
  });

  const displayedReservations =
    activeTab === 'upcoming'
      ? upcomingReservations
      : activeTab === 'past'
      ? pastReservations
      : userReservations;

  const handleCancel = (id) => {
    if (window.confirm('Are you sure you want to cancel this reservation?')) {
      cancelReservation(id);
    }
  };

  return (
    <div className="my-reservations-page">
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <span className="page-badge">Customer Portal</span>
            <h1>My Reservations</h1>
            <p>
              {currentCustomer ? (
                <>
                  Bookings for <strong>{currentCustomer.name}</strong> ({currentCustomer.email})
                </>
              ) : (
                'Viewing all demo customer bookings. Sign in to see only your account.'
              )}
            </p>
          </div>
          <Link to="/reserve" className="btn btn-primary">
            + New Reservation
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="reservations-filter-tabs">
        <button
          className={`filter-tab ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming Bookings ({upcomingReservations.length})
        </button>
        <button
          className={`filter-tab ${activeTab === 'past' ? 'active' : ''}`}
          onClick={() => setActiveTab('past')}
        >
          Past & Cancelled ({pastReservations.length})
        </button>
        <button
          className={`filter-tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All History ({userReservations.length})
        </button>
      </div>

      {/* Reservations List */}
      {displayedReservations.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon">🍽️</div>
          <h3>No {activeTab} reservations found</h3>
          <p>
            {activeTab === 'upcoming'
              ? 'You do not have any upcoming tables reserved right now. Ready to dine with us?'
              : 'No reservations found in this section.'}
          </p>
          <Link to="/reserve" className="btn btn-primary">
            Reserve a Table Now
          </Link>
        </div>
      ) : (
        <div className="reservations-grid">
          {displayedReservations.map((item) => (
            <div key={item.id} className="reservation-card">
              <div className="card-top">
                <div className="card-ref-box">
                  <span className="card-ref-label">Booking Reference</span>
                  <span className="card-ref-id">{item.id}</span>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="card-body">
                <div className="card-primary-info">
                  <div className="info-badge-date">
                    <span className="info-icon">📅</span>
                    <span className="info-text">{item.date}</span>
                  </div>
                  <div className="info-badge-time">
                    <span className="info-icon">⏰</span>
                    <span className="info-text">{formatTimeDisplay(item.time)}</span>
                  </div>
                </div>

                <div className="card-specs">
                  <div className="spec-line">
                    <span className="spec-label">Party:</span>
                    <span className="spec-val">👥 {item.guests} {item.guests === 1 ? 'Guest' : 'Guests'}</span>
                  </div>
                  <div className="spec-line">
                    <span className="spec-label">Seating:</span>
                    <span className="spec-val">🪑 {item.seatingPreference}</span>
                  </div>
                  {item.tableNumber && item.tableNumber !== 'Unassigned' && (
                    <div className="spec-line">
                      <span className="spec-label">Table:</span>
                      <span className="spec-val highlight">🍽️ {item.tableNumber}</span>
                    </div>
                  )}
                  {item.specialRequests && (
                    <div className="spec-line notes-line">
                      <span className="spec-label">Notes:</span>
                      <span className="spec-val notes-truncate">“{item.specialRequests}”</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="card-footer">
                <Link to={`/reservation/${item.id}`} className="btn btn-sm btn-outline">
                  View Details
                </Link>

                {item.status !== 'Cancelled' && item.status !== 'Completed' && (
                  <button
                    onClick={() => handleCancel(item.id)}
                    className="btn btn-sm btn-danger-outline"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
