import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReservation } from '../../context/ReservationContext';
import StatusBadge from '../../components/StatusBadge';
import { SEATING_OPTIONS } from '../../utils/constants';

export default function StaffWaitlist() {
  const {
    waitlist,
    addWaitlistEntry,
    updateWaitlistStatus,
    removeWaitlistEntry,
    seatWaitlistParty
  } = useReservation();

  // Add waitlist modal / form state
  const [showAddModal, setShowAddModal] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [partySize, setPartySize] = useState('2');
  const [seatingPreference, setSeatingPreference] = useState('Any Available');
  const [estimatedWaitMinutes, setEstimatedWaitMinutes] = useState('15');
  const [notes, setNotes] = useState('');
  const [filterStatus, setFilterStatus] = useState('ACTIVE'); // 'ACTIVE' | 'ALL'

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!guestName.trim() || !phone.trim()) {
      alert('Please provide guest name and phone number.');
      return;
    }

    addWaitlistEntry({
      guestName,
      phone,
      partySize,
      seatingPreference,
      estimatedWaitMinutes,
      notes
    });

    // Reset form
    setGuestName('');
    setPhone('');
    setPartySize('2');
    setSeatingPreference('Any Available');
    setEstimatedWaitMinutes('15');
    setNotes('');
    setShowAddModal(false);
  };

  const handleRemove = (id, name) => {
    if (window.confirm(`Remove ${name} from waitlist?`)) {
      removeWaitlistEntry(id);
    }
  };

  const handleSeatParty = (id, guestName) => {
    const table = prompt(`Assign table number to seat ${guestName}:`, 'Table 1');
    if (table) {
      if (seatWaitlistParty) {
        seatWaitlistParty(id, table);
      } else {
        updateWaitlistStatus(id, 'Seated');
      }
    }
  };

  const displayedWaitlist = waitlist.filter((w) => {
    if (filterStatus === 'ACTIVE') {
      return w.status === 'Waiting' || w.status === 'Notified';
    }
    return true;
  });

  const activeCount = waitlist.filter((w) => w.status === 'Waiting' || w.status === 'Notified').length;

  return (
    <div className="staff-waitlist-page">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <span className="staff-badge">Floor & Host Stand</span>
          <h1>Walk-in Waitlist Management</h1>
          <p>
            Queue management for guests waiting for available tables. Currently <strong>{activeCount} parties waiting</strong>.
          </p>
        </div>

        <div className="dashboard-top-actions">
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-primary"
          >
            + Add Walk-in Guest
          </button>
          <Link to="/staff/dashboard" className="btn btn-outline">
            Floor Reservations Dashboard
          </Link>
        </div>
      </div>

      {/* Filter and stats row */}
      <div className="waitlist-toolbar">
        <div className="pill-toggle">
          <button
            className={`pill-btn ${filterStatus === 'ACTIVE' ? 'active' : ''}`}
            onClick={() => setFilterStatus('ACTIVE')}
          >
            Active Queue ({activeCount})
          </button>
          <button
            className={`pill-btn ${filterStatus === 'ALL' ? 'active' : ''}`}
            onClick={() => setFilterStatus('ALL')}
          >
            All History ({waitlist.length})
          </button>
        </div>
      </div>

      {/* Waitlist Table */}
      {displayedWaitlist.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon">🛋️</div>
          <h3>Waitlist is currently empty</h3>
          <p>No walk-in parties waiting in this queue. Add walk-ins as they arrive at the host stand.</p>
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
            + Add First Party
          </button>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="staff-table waitlist-table">
            <thead>
              <tr>
                <th>Queue #</th>
                <th>Guest & Phone</th>
                <th>Party</th>
                <th>Preference</th>
                <th>Est. Wait</th>
                <th>Check-in Time</th>
                <th>Status</th>
                <th>Host Notes</th>
                <th style={{ textAlign: 'right' }}>Update Status / Action</th>
              </tr>
            </thead>
            <tbody>
              {displayedWaitlist.map((item, index) => (
                <tr key={item.id} className={`status-row-${item.status.toLowerCase()}`}>
                  <td>
                    <span className="queue-number">#{index + 1}</span>
                    <span className="queue-id">{item.id}</span>
                  </td>
                  <td>
                    <div className="guest-col">
                      <strong className="guest-name">{item.guestName}</strong>
                      <span className="guest-phone">{item.phone}</span>
                    </div>
                  </td>
                  <td>
                    <span className="guests-count-badge">👥 {item.partySize}</span>
                  </td>
                  <td>
                    <span className="pref-tag">{item.seatingPreference}</span>
                  </td>
                  <td>
                    <span className="wait-time-tag">⏱️ ~{item.estimatedWaitMinutes} mins</span>
                  </td>
                  <td>
                    <span className="text-muted">{item.addedAt || 'Earlier'}</span>
                  </td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    {item.notes ? (
                      <span className="table-note-snippet" title={item.notes}>“{item.notes}”</span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td>
                    <div className="table-actions-cell">
                      {item.status === 'Waiting' && (
                        <button
                          onClick={() => updateWaitlistStatus(item.id, 'Notified')}
                          className="btn-action btn-notify"
                          title="Notify guest by SMS that table is almost ready"
                        >
                          🔔 Notify SMS
                        </button>
                      )}

                      {item.status !== 'Seated' && item.status !== 'Cancelled' && (
                        <button
                          onClick={() => handleSeatParty(item.id, item.guestName)}
                          className="btn-action btn-seat"
                          title="Assign table and seat guest party"
                        >
                          🍽️ Seat
                        </button>
                      )}

                      {item.status !== 'Cancelled' && item.status !== 'Seated' && (
                        <button
                          onClick={() => updateWaitlistStatus(item.id, 'Cancelled')}
                          className="btn-action btn-cancel"
                          title="Party left or cancelled wait"
                        >
                          ✕ Left
                        </button>
                      )}

                      <button
                        onClick={() => handleRemove(item.id, item.guestName)}
                        className="btn-action btn-delete"
                        title="Delete from list"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Walk-in Modal */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-box modal-lg">
            <div className="modal-header">
              <h3>Add Walk-in Party to Waitlist</h3>
              <button onClick={() => setShowAddModal(false)} className="btn-modal-close">✕</button>
            </div>

            <form onSubmit={handleAddSubmit} className="waitlist-form">
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="w-name">Guest Name *</label>
                  <input
                    id="w-name"
                    type="text"
                    required
                    placeholder="e.g. Liam Carter"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="w-phone">Mobile Phone (for SMS Alert) *</label>
                  <input
                    id="w-phone"
                    type="tel"
                    required
                    placeholder="+1 (555) 000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label htmlFor="w-size">Party Size (Guests) *</label>
                  <input
                    id="w-size"
                    type="number"
                    min="1"
                    max="20"
                    required
                    value={partySize}
                    onChange={(e) => setPartySize(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="w-wait">Estimated Wait (Minutes) *</label>
                  <input
                    id="w-wait"
                    type="number"
                    min="5"
                    step="5"
                    required
                    value={estimatedWaitMinutes}
                    onChange={(e) => setEstimatedWaitMinutes(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="w-pref">Seating Preference</label>
                  <select
                    id="w-pref"
                    value={seatingPreference}
                    onChange={(e) => setSeatingPreference(e.target.value)}
                  >
                    <option value="Any Available">Any Available Table</option>
                    {SEATING_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="w-notes">Host Notes (Location, special requests)</label>
                <input
                  id="w-notes"
                  type="text"
                  placeholder="e.g. Waiting at cocktail bar, high chair requested..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  + Add to Waitlist Queue
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
