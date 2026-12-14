import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useReservation } from '../../context/ReservationContext';
import StatusBadge from '../../components/StatusBadge';
import { getRelativeDate, formatTimeDisplay } from '../../utils/constants';

export default function StaffDashboard() {
  const {
    reservations,
    currentStaff,
    updateReservationStatus,
    waitlist
  } = useReservation();

  const todayStr = getRelativeDate(0);

  // Filter and search states
  const [viewMode, setViewMode] = useState('today'); // 'today' | 'all'
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [quickSeatTable, setQuickSeatTable] = useState('');
  const [seatingResId, setSeatingResId] = useState(null);

  // Compute metrics
  const todayReservations = useMemo(() => {
    return reservations.filter((r) => r.date === todayStr);
  }, [reservations, todayStr]);

  const stats = useMemo(() => {
    const todayTotal = todayReservations.length;
    const seatedCount = todayReservations.filter((r) => r.status === 'Seated').length;
    const confirmedCount = todayReservations.filter((r) => r.status === 'Confirmed').length;
    const cancelledCount = todayReservations.filter((r) => r.status === 'Cancelled').length;
    const totalGuests = todayReservations
      .filter((r) => r.status !== 'Cancelled')
      .reduce((sum, r) => sum + Number(r.guests || 0), 0);
    const waitingCount = waitlist.filter((w) => w.status === 'Waiting').length;

    return {
      todayTotal,
      seatedCount,
      confirmedCount,
      cancelledCount,
      totalGuests,
      waitingCount
    };
  }, [todayReservations, waitlist]);

  // Filtered reservations
  const displayedReservations = useMemo(() => {
    let list = viewMode === 'today' ? todayReservations : reservations;

    if (statusFilter !== 'ALL') {
      list = list.filter((r) => r.status === statusFilter);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        (r) =>
          r.id.toLowerCase().includes(term) ||
          r.customerName.toLowerCase().includes(term) ||
          (r.customerPhone && r.customerPhone.toLowerCase().includes(term)) ||
          (r.seatingPreference && r.seatingPreference.toLowerCase().includes(term))
      );
    }

    return list;
  }, [reservations, viewMode, todayReservations, statusFilter, searchTerm]);

  // Quick Action Handlers
  const handleConfirm = (id) => {
    updateReservationStatus(id, 'Confirmed');
  };

  const handleOpenSeatModal = (id, currentTable) => {
    setSeatingResId(id);
    setQuickSeatTable(currentTable !== 'Unassigned' ? currentTable : 'Table 1');
  };

  const handleConfirmSeat = (e) => {
    e.preventDefault();
    if (seatingResId) {
      updateReservationStatus(seatingResId, 'Seated', quickSeatTable || 'Table 1');
      setSeatingResId(null);
      setQuickSeatTable('');
    }
  };

  const handleCancel = (id) => {
    if (window.confirm('Cancel this reservation as staff?')) {
      updateReservationStatus(id, 'Cancelled');
    }
  };

  const handleComplete = (id) => {
    updateReservationStatus(id, 'Completed');
  };

  return (
    <div className="staff-dashboard-page">
      {/* Top Banner */}
      <div className="dashboard-header">
        <div className="dashboard-title-area">
          <span className="staff-badge">Staff Floor Operations</span>
          <h1>Reservation Management Dashboard</h1>
          <p>
            Service Date: <strong>{todayStr}</strong> {currentStaff && <>• Logged in as: <strong>{currentStaff.name} ({currentStaff.role})</strong></>}
          </p>
        </div>

        <div className="dashboard-top-actions">
          <Link to="/staff/floor-plan" className="btn btn-primary">
            🪑 Visual Floor Plan
          </Link>
          <Link to="/staff/waitlist" className="btn btn-secondary">
            📋 Manage Waitlist ({stats.waitingCount} Waiting)
          </Link>
          <Link to="/reserve" className="btn btn-outline">
            + Phone / Walk-in Booking
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="dashboard-metrics-grid">
        <div className="stat-card metric-primary">
          <span className="stat-label">Today's Bookings</span>
          <div className="stat-main">
            <span className="stat-number">{stats.todayTotal}</span>
            <span className="stat-sub">({stats.totalGuests} Guests Expected)</span>
          </div>
        </div>

        <div className="stat-card metric-info">
          <span className="stat-label">Currently Seated</span>
          <div className="stat-main">
            <span className="stat-number">{stats.seatedCount}</span>
            <span className="stat-sub">Tables Occupied</span>
          </div>
        </div>

        <div className="stat-card metric-warning">
          <span className="stat-label">Confirmed / Incoming</span>
          <div className="stat-main">
            <span className="stat-number">{stats.confirmedCount}</span>
            <span className="stat-sub">Awaiting Arrival</span>
          </div>
        </div>

        <div className="stat-card metric-accent">
          <span className="stat-label">Active Waitlist</span>
          <div className="stat-main">
            <span className="stat-number">{stats.waitingCount}</span>
            <span className="stat-sub">Walk-ins in queue</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="dashboard-controls-card">
        <div className="controls-left">
          {/* View Mode Toggle */}
          <div className="pill-toggle">
            <button
              className={`pill-btn ${viewMode === 'today' ? 'active' : ''}`}
              onClick={() => setViewMode('today')}
            >
              Today's Service ({todayReservations.length})
            </button>
            <button
              className={`pill-btn ${viewMode === 'all' ? 'active' : ''}`}
              onClick={() => setViewMode('all')}
            >
              All Reservations ({reservations.length})
            </button>
          </div>

          {/* Status Dropdown Filter */}
          <div className="filter-select-wrap">
            <label htmlFor="staff-status-filter">Status:</label>
            <select
              id="staff-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Pending">Pending</option>
              <option value="Seated">Seated</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Search Input */}
        <div className="controls-right">
          <div className="search-input-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search guest, phone, or #RES-..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="btn-clear-search">
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reservations Table / Cards */}
      <div className="dashboard-table-container">
        {displayedReservations.length === 0 ? (
          <div className="empty-state-card">
            <p>No reservations matching your current search and filter criteria.</p>
            <button
              onClick={() => {
                setStatusFilter('ALL');
                setSearchTerm('');
              }}
              className="btn btn-outline"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Ref #</th>
                  <th>Guest Name</th>
                  <th>Date & Time</th>
                  <th>Party</th>
                  <th>Seating & Table</th>
                  <th>Status</th>
                  <th>Special Notes</th>
                  <th style={{ textAlign: 'right' }}>Staff Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedReservations.map((res) => (
                  <tr key={res.id} className={`status-row-${res.status.toLowerCase()}`}>
                    <td>
                      <Link to={`/staff/reservation/${res.id}`} className="table-ref-link">
                        {res.id}
                      </Link>
                    </td>
                    <td>
                      <div className="guest-col">
                        <strong className="guest-name">{res.customerName}</strong>
                        <span className="guest-phone">{res.customerPhone}</span>
                      </div>
                    </td>
                    <td>
                      <div className="time-col">
                        <span className="date-tag">{res.date}</span>
                        <strong className="time-tag">{formatTimeDisplay(res.time)}</strong>
                      </div>
                    </td>
                    <td>
                      <span className="guests-count-badge">
                        👥 {res.guests}
                      </span>
                    </td>
                    <td>
                      <div className="seating-col">
                        <span className="pref-tag">{res.seatingPreference}</span>
                        <span className="table-tag">
                          {res.tableNumber || 'Unassigned'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={res.status} />
                    </td>
                    <td>
                      {res.specialRequests ? (
                        <span className="table-note-snippet" title={res.specialRequests}>
                          “{res.specialRequests}”
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      <div className="table-actions-cell">
                        {/* Action buttons depending on state */}
                        {res.status !== 'Seated' && res.status !== 'Completed' && res.status !== 'Cancelled' && (
                          <button
                            onClick={() => handleOpenSeatModal(res.id, res.tableNumber)}
                            className="btn-action btn-seat"
                            title="Seat this party at a table"
                          >
                            🍽️ Seat
                          </button>
                        )}

                        {res.status === 'Pending' && (
                          <button
                            onClick={() => handleConfirm(res.id)}
                            className="btn-action btn-confirm"
                            title="Confirm reservation"
                          >
                            ✓ Confirm
                          </button>
                        )}

                        {res.status === 'Seated' && (
                          <button
                            onClick={() => handleComplete(res.id)}
                            className="btn-action btn-complete"
                            title="Mark dining completed / vacated"
                          >
                            🏁 Done
                          </button>
                        )}

                        <Link
                          to={`/staff/reservation/${res.id}`}
                          className="btn-action btn-details"
                          title="View and modify reservation"
                        >
                          ⚙️ Manage
                        </Link>

                        {res.status !== 'Cancelled' && res.status !== 'Completed' && (
                          <button
                            onClick={() => handleCancel(res.id)}
                            className="btn-action btn-cancel"
                            title="Cancel reservation"
                          >
                            ✕ Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Seating Modal */}
      {seatingResId && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3>Seat Party & Assign Table</h3>
            <p>Select which table this guest party will be seated at:</p>
            <form onSubmit={handleConfirmSeat}>
              <div className="form-group">
                <label>Table Number / Identifier</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Table 4, Patio 2, Booth A..."
                  value={quickSeatTable}
                  onChange={(e) => setQuickSeatTable(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  Confirm Seating
                </button>
                <button
                  type="button"
                  onClick={() => setSeatingResId(null)}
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
