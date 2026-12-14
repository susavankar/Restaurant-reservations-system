import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useReservation } from '../../context/ReservationContext';
import StatusBadge from '../../components/StatusBadge';
import { SEATING_OPTIONS, TIME_SLOTS, formatTimeDisplay } from '../../utils/constants';

export default function StaffReservationDetail() {
  const { id } = useParams();
  const {
    getReservationById,
    updateReservationStatus,
    updateReservation
  } = useReservation();

  const reservation = getReservationById(id);

  // Edit / Modify mode
  const [isEditing, setIsEditing] = useState(false);
  const [editDate, setEditDate] = useState(reservation?.date || '');
  const [editTime, setEditTime] = useState(reservation?.time ? formatTimeDisplay(reservation.time) : '');
  const [editGuests, setEditGuests] = useState(reservation?.guests || 2);
  const [editSeating, setEditSeating] = useState(reservation?.seatingPreference || '');
  const [editTable, setEditTable] = useState(reservation?.tableNumber || 'Unassigned');
  const [editNotes, setEditNotes] = useState(reservation?.specialRequests || '');
  const [editName, setEditName] = useState(reservation?.customerName || '');
  const [editPhone, setEditPhone] = useState(reservation?.customerPhone || '');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (reservation) {
      setEditDate(reservation.date || '');
      setEditTime(reservation.time ? formatTimeDisplay(reservation.time) : '');
      setEditGuests(reservation.guests || 2);
      setEditSeating(reservation.seatingPreference || '');
      setEditTable(reservation.tableNumber || 'Unassigned');
      setEditNotes(reservation.specialRequests || '');
      setEditName(reservation.customerName || '');
      setEditPhone(reservation.customerPhone || '');
    }
  }, [reservation]);

  if (!reservation) {
    return (
      <div className="staff-detail-page not-found">
        <div className="detail-card">
          <h2>Reservation Not Found</h2>
          <p>No reservation matching reference #{id} was found.</p>
          <Link to="/staff/dashboard" className="btn btn-primary">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Action handlers
  const handleConfirm = () => {
    updateReservationStatus(reservation.id, 'Confirmed');
    setFeedback('Reservation status updated to Confirmed.');
    setTimeout(() => setFeedback(''), 3000);
  };

  const handleCheckInSeat = () => {
    const table = prompt('Assign a table number for check-in / seating:', reservation.tableNumber || 'Table 1');
    if (table !== null) {
      updateReservationStatus(reservation.id, 'Seated', table || 'Table 1');
      setFeedback(`Party checked in and seated at ${table || 'Table 1'}.`);
      setTimeout(() => setFeedback(''), 3000);
    }
  };

  const handleCancelBooking = () => {
    if (window.confirm(`Are you sure you want to cancel reservation ${reservation.id}?`)) {
      updateReservationStatus(reservation.id, 'Cancelled');
      setFeedback('Reservation has been cancelled.');
      setTimeout(() => setFeedback(''), 3000);
    }
  };

  const handleCompleteDining = () => {
    updateReservationStatus(reservation.id, 'Completed');
    setFeedback('Table dining marked as completed / vacated.');
    setTimeout(() => setFeedback(''), 3000);
  };

  const handleSaveModification = (e) => {
    e.preventDefault();
    updateReservation(reservation.id, {
      date: editDate,
      time: editTime,
      guests: Number(editGuests),
      seatingPreference: editSeating,
      tableNumber: editTable,
      specialRequests: editNotes,
      customerName: editName,
      customerPhone: editPhone
    });

    setIsEditing(false);
    setFeedback('Reservation details modified successfully.');
    setTimeout(() => setFeedback(''), 3000);
  };

  return (
    <div className="staff-detail-page">
      <div className="detail-nav-back">
        <Link to="/staff/dashboard" className="back-link">
          ← Back to Floor Dashboard
        </Link>
      </div>

      <div className="detail-card">
        {/* Top Header */}
        <div className="detail-header">
          <div>
            <span className="staff-badge">Staff Reservation Management</span>
            <h1 className="detail-title">Reservation #{reservation.id}</h1>
          </div>
          <div className="detail-header-status">
            <StatusBadge status={reservation.status} />
          </div>
        </div>

        {feedback && <div className="alert alert-success">{feedback}</div>}

        {/* Staff Quick Action Bar */}
        <div className="staff-action-bar">
          <span className="bar-label">Operational Actions:</span>
          <div className="bar-buttons">
            {reservation.status !== 'Confirmed' && reservation.status !== 'Seated' && (
              <button onClick={handleConfirm} className="btn btn-sm btn-primary">
                ✓ Confirm Reservation
              </button>
            )}

            {reservation.status !== 'Seated' && reservation.status !== 'Completed' && (
              <button onClick={handleCheckInSeat} className="btn btn-sm btn-success">
                🍽️ Check-In / Seat Party
              </button>
            )}

            {reservation.status === 'Seated' && (
              <button onClick={handleCompleteDining} className="btn btn-sm btn-info">
                🏁 Mark Dining Completed
              </button>
            )}

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="btn btn-sm btn-outline"
            >
              {isEditing ? '✕ Cancel Modify' : '✏️ Modify Booking'}
            </button>

            {reservation.status !== 'Cancelled' && (
              <button onClick={handleCancelBooking} className="btn btn-sm btn-danger-outline">
                ✕ Cancel Booking
              </button>
            )}
          </div>
        </div>

        {/* View mode vs Edit mode */}
        {!isEditing ? (
          <>
            {/* Highlights Grid */}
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
                  <span className="metric-label">Time Slot</span>
                  <strong className="metric-value">{reservation.time}</strong>
                </div>
              </div>

              <div className="metric-box">
                <span className="metric-icon">👥</span>
                <div className="metric-content">
                  <span className="metric-label">Party Size</span>
                  <strong className="metric-value">{reservation.guests} Guests</strong>
                </div>
              </div>

              <div className="metric-box">
                <span className="metric-icon">🍽️</span>
                <div className="metric-content">
                  <span className="metric-label">Assigned Table</span>
                  <strong className="metric-value highlight">{reservation.tableNumber || 'Unassigned'}</strong>
                </div>
              </div>
            </div>

            {/* Information Table */}
            <div className="detail-section">
              <h3>Customer & Dining Record</h3>
              <table className="specs-table">
                <tbody>
                  <tr>
                    <th>Customer Name</th>
                    <td><strong>{reservation.customerName}</strong></td>
                  </tr>
                  <tr>
                    <th>Contact Phone</th>
                    <td>{reservation.customerPhone}</td>
                  </tr>
                  <tr>
                    <th>Contact Email</th>
                    <td>{reservation.customerEmail || '—'}</td>
                  </tr>
                  <tr>
                    <th>Seating Preference</th>
                    <td>{reservation.seatingPreference}</td>
                  </tr>
                  <tr>
                    <th>Floor Table Assignment</th>
                    <td><span className="table-badge">{reservation.tableNumber || 'Unassigned'}</span></td>
                  </tr>
                  <tr>
                    <th>Special Requests / Notes</th>
                    <td>
                      {reservation.specialRequests ? (
                        <span className="special-note-text">“{reservation.specialRequests}”</span>
                      ) : (
                        <span className="text-muted">None specified</span>
                      )}
                    </td>
                  </tr>
                  <tr>
                    <th>Created Timestamp</th>
                    <td>{reservation.createdAt ? new Date(reservation.createdAt).toLocaleString() : 'System Seed'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        ) : (
          /* Modify Booking Form */
          <form onSubmit={handleSaveModification} className="modify-form-container">
            <h3>Modify Reservation Specifications</h3>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Customer Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Contact Phone</label>
                <input
                  type="tel"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-3">
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  required
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Time Slot</label>
                <select value={editTime} onChange={(e) => setEditTime(e.target.value)}>
                  {TIME_SLOTS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Party Size (Guests)</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  value={editGuests}
                  onChange={(e) => setEditGuests(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Seating Preference</label>
                <select
                  value={editSeating}
                  onChange={(e) => setEditSeating(e.target.value)}
                >
                  {SEATING_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Table Number / Floor Assignment</label>
                <input
                  type="text"
                  placeholder="e.g. Table 4, Booth 2"
                  value={editTable}
                  onChange={(e) => setEditTable(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Special Requests / Staff Notes</label>
              <textarea
                rows="3"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
              ></textarea>
            </div>

            <div className="modify-actions">
              <button type="submit" className="btn btn-primary">
                💾 Save Modifications
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
