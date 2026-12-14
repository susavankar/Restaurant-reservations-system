import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useReservation } from '../context/ReservationContext';
import StatusBadge from '../components/StatusBadge';
import { formatTimeDisplay } from '../utils/constants';

export default function ReservationDetails() {
  const { id } = useParams();
  const { getReservationById, cancelReservation } = useReservation();

  const reservation = getReservationById(id);

  if (!reservation) {
    return (
      <div className="reservation-detail-page not-found">
        <div className="detail-card">
          <h2>Reservation Not Found</h2>
          <p>We could not find reservation reference #{id}.</p>
          <Link to="/my-reservations" className="btn btn-primary">
            Back to My Reservations
          </Link>
        </div>
      </div>
    );
  }

  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel this reservation? This cannot be undone.')) {
      cancelReservation(reservation.id);
    }
  };

  return (
    <div className="reservation-detail-page">
      <div className="detail-nav-back">
        <Link to="/my-reservations" className="back-link">
          ← Back to All Reservations
        </Link>
      </div>

      <div className="detail-card">
        {/* Header */}
        <div className="detail-header">
          <div>
            <span className="booking-ref-tag">Booking Reference</span>
            <h1 className="detail-title">{reservation.id}</h1>
          </div>
          <div className="detail-header-status">
            <StatusBadge status={reservation.status} />
          </div>
        </div>

        {/* Cancellation Alert if Cancelled */}
        {reservation.status === 'Cancelled' && (
          <div className="alert alert-error">
            This reservation has been cancelled. If you wish to re-book, please make a new reservation.
          </div>
        )}

        {/* Highlight Grid */}
        <div className="detail-metrics-grid">
          <div className="metric-box">
            <span className="metric-icon">📅</span>
            <div className="metric-content">
              <span className="metric-label">Date</span>
              <strong className="metric-value">{reservation.date}</strong>
            </div>
          </div>

          <div className="metric-box">
            <span className="metric-icon">⏰</span>
            <div className="metric-content">
              <span className="metric-label">Time</span>
              <strong className="metric-value">{formatTimeDisplay(reservation.time)}</strong>
            </div>
          </div>

          <div className="metric-box">
            <span className="metric-icon">👥</span>
            <div className="metric-content">
              <span className="metric-label">Guests</span>
              <strong className="metric-value">{reservation.guests} People</strong>
            </div>
          </div>

          <div className="metric-box">
            <span className="metric-icon">🪑</span>
            <div className="metric-content">
              <span className="metric-label">Seating Area</span>
              <strong className="metric-value">{reservation.seatingPreference}</strong>
            </div>
          </div>
        </div>

        {/* Comprehensive Information Table */}
        <div className="detail-section">
          <h3>Full Reservation Specifications</h3>
          <table className="specs-table">
            <tbody>
              <tr>
                <th>Primary Guest Name</th>
                <td>{reservation.customerName}</td>
              </tr>
              <tr>
                <th>Contact Phone</th>
                <td>{reservation.customerPhone}</td>
              </tr>
              <tr>
                <th>Contact Email</th>
                <td>{reservation.customerEmail || 'Not provided'}</td>
              </tr>
              <tr>
                <th>Table Assignment</th>
                <td>
                  <strong>{reservation.tableNumber || 'Unassigned (Assigned upon arrival)'}</strong>
                </td>
              </tr>
              <tr>
                <th>Special Requests / Dietary Notes</th>
                <td>
                  {reservation.specialRequests ? (
                    <span className="special-note-text">“{reservation.specialRequests}”</span>
                  ) : (
                    <span className="text-muted">None specified</span>
                  )}
                </td>
              </tr>
              <tr>
                <th>Date Booked</th>
                <td>
                  {reservation.createdAt
                    ? new Date(reservation.createdAt).toLocaleString()
                    : 'Earlier session'}
                </td>
              </tr>
              <tr>
                <th>Restaurant Location</th>
                <td>Friends Cafe — 452 Culinary Boulevard, Midtown Arts District</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Actions bar */}
        <div className="detail-actions">
          {reservation.status !== 'Cancelled' && reservation.status !== 'Completed' ? (
            <button onClick={handleCancel} className="btn btn-danger">
              ✕ Cancel This Reservation
            </button>
          ) : (
            <Link to="/reserve" className="btn btn-primary">
              ✦ Book a New Table
            </Link>
          )}

          <Link to="/my-reservations" className="btn btn-outline">
            Return to List
          </Link>
        </div>
      </div>
    </div>
  );
}
