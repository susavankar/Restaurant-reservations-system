import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useReservation } from '../context/ReservationContext';
import StatusBadge from '../components/StatusBadge';
import { formatTimeDisplay } from '../utils/constants';

export default function ReservationConfirmation() {
  const { id } = useParams();
  const { getReservationById } = useReservation();

  const reservation = getReservationById(id);

  if (!reservation) {
    return (
      <div className="confirmation-page not-found">
        <div className="confirmation-card">
          <h2>Reservation Not Found</h2>
          <p>We could not locate reservation reference #{id}.</p>
          <Link to="/reserve" className="btn btn-primary">
            Make a New Reservation
          </Link>
        </div>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="confirmation-page">
      <div className="confirmation-card print-area">
        {/* Success Header */}
        <div className="confirmation-header">
          <div className="success-icon-badge">✓</div>
          <span className="success-subtitle">Reservation Confirmed!</span>
          <h1>We Look Forward to Welcoming You</h1>
          <p className="confirmation-lead">
            Your table has been reserved at <strong>Friends Cafe</strong>. A confirmation SMS
            and email notice have been recorded.
          </p>
        </div>

        {/* Reference Banner */}
        <div className="reference-banner">
          <div className="reference-col">
            <span className="ref-label">Booking Reference</span>
            <span className="ref-code">{reservation.id}</span>
          </div>
          <div className="reference-col">
            <span className="ref-label">Current Status</span>
            <StatusBadge status={reservation.status} />
          </div>
        </div>

        {/* Details Grid */}
        <div className="confirmation-details-grid">
          <div className="detail-box">
            <span className="box-icon">📅</span>
            <div className="box-text">
              <span className="box-label">Date</span>
              <strong>{reservation.date}</strong>
            </div>
          </div>

          <div className="detail-box">
            <span className="box-icon">⏰</span>
            <div className="box-text">
              <span className="box-label">Time</span>
              <strong>{formatTimeDisplay(reservation.time)}</strong>
            </div>
          </div>

          <div className="detail-box">
            <span className="box-icon">👥</span>
            <div className="box-text">
              <span className="box-label">Party Size</span>
              <strong>{reservation.guests} {reservation.guests === 1 ? 'Guest' : 'Guests'}</strong>
            </div>
          </div>

          <div className="detail-box">
            <span className="box-icon">🪑</span>
            <div className="box-text">
              <span className="box-label">Seating Preference</span>
              <strong>{reservation.seatingPreference}</strong>
            </div>
          </div>
        </div>

        {/* Guest info card */}
        <div className="customer-info-section">
          <h3>Guest & Reservation Information</h3>
          <div className="info-rows">
            <div className="info-row">
              <span className="info-label">Guest Name:</span>
              <span className="info-val">{reservation.customerName}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Contact Phone:</span>
              <span className="info-val">{reservation.customerPhone}</span>
            </div>
            {reservation.customerEmail && (
              <div className="info-row">
                <span className="info-label">Email:</span>
                <span className="info-val">{reservation.customerEmail}</span>
              </div>
            )}
            {reservation.tableNumber && reservation.tableNumber !== 'Unassigned' && (
              <div className="info-row">
                <span className="info-label">Assigned Table:</span>
                <span className="info-val highlight">{reservation.tableNumber}</span>
              </div>
            )}
            {reservation.specialRequests && (
              <div className="info-row">
                <span className="info-label">Special Requests:</span>
                <span className="info-val notes">{reservation.specialRequests}</span>
              </div>
            )}
          </div>
        </div>

        {/* Restaurant location details */}
        <div className="venue-guide-box">
          <h4>📍 Friends Cafe Location & Arrival Note</h4>
          <p>
            452 Culinary Boulevard, Midtown Arts District. Complimentary valet parking is available
            at the front entrance. Please arrive 5-10 minutes prior to your reserved time slot.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="confirmation-actions no-print">
          <Link to={`/reservation/${reservation.id}`} className="btn btn-primary">
            View Reservation Details
          </Link>
          <Link to="/my-reservations" className="btn btn-secondary">
            Go to My Reservations
          </Link>
          <button onClick={handlePrint} className="btn btn-outline">
            🖨️ Print / Save Confirmation
          </button>
          <Link to="/reserve" className="btn btn-ghost">
            + Book Another Table
          </Link>
        </div>
      </div>
    </div>
  );
}
