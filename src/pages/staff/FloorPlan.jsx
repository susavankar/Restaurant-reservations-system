// src/pages/staff/FloorPlan.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReservation } from '../../context/ReservationContext';
import { tablesApi } from '../../services/api';
import { formatTimeDisplay } from '../../utils/constants';

export default function FloorPlan() {
  const navigate = useNavigate();
  const {
    currentStaff,
    reservations,
    tables,
    updateReservationStatus,
    updateTableStatus,
    showToast
  } = useReservation();

  const [tablesList, setTablesList] = useState(tables || []);
  const [selectedSection, setSelectedSection] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTable, setActiveTable] = useState(null);
  const [assignReservationId, setAssignReservationId] = useState('');
  const [walkInName, setWalkInName] = useState('');
  const [walkInGuests, setWalkInGuests] = useState('2');
  const [loading, setLoading] = useState(false);

  // Require staff auth
  useEffect(() => {
    if (!currentStaff) {
      navigate('/staff/login');
    }
  }, [currentStaff, navigate]);

  // Sync tables from context
  useEffect(() => {
    if (tables && tables.length > 0) {
      setTablesList(tables);
    }
  }, [tables]);

  // Load tables from backend
  const loadTables = async () => {
    setLoading(true);
    try {
      const res = await tablesApi.getAll();
      if (res && res.success && res.tables) {
        setTablesList(res.tables);
      } else if (tables && tables.length > 0) {
        setTablesList(tables);
      }
    } catch (err) {
      console.error('Tables load error:', err);
      if (tables && tables.length > 0) {
        setTablesList(tables);
      }
    } finally {
      setTimeout(() => setLoading(false), 300);
    }
  };

  const sections = [
    { id: 'All', label: 'All Areas', icon: '🌟' },
    { id: 'Main Dining', label: 'Main Dining', icon: '🏛️' },
    { id: 'Window Bay', label: 'Window Bay', icon: '🪟' },
    { id: 'Booth', label: 'Velvet Booths', icon: '🛋️' },
    { id: 'Patio / Outdoor', label: 'Garden Patio', icon: '🌿' },
    { id: 'Bar / High Top', label: 'Cocktail Bar', icon: '🍸' },
    { id: 'Private Room', label: 'Private Cellar', icon: '👑' }
  ];

  // Helper to count tables per section
  const sectionCounts = useMemo(() => {
    const counts = { All: tablesList.length };
    tablesList.forEach((t) => {
      counts[t.section] = (counts[t.section] || 0) + 1;
    });
    return counts;
  }, [tablesList]);

  // Filtered tables based on section, status, and search query
  const filteredTables = useMemo(() => {
    return tablesList.filter((table) => {
      const matchesSection = selectedSection === 'All' || table.section === selectedSection;
      const matchesStatus = selectedStatus === 'All' || (table.status || 'Available').toLowerCase() === selectedStatus.toLowerCase();
      
      const query = searchQuery.trim().toLowerCase();
      if (!query) return matchesSection && matchesStatus;

      const linkedRes = table.currentReservationId
        ? reservations.find((r) => r.id === table.currentReservationId)
        : null;

      const matchesSearch =
        table.number.toLowerCase().includes(query) ||
        table.section.toLowerCase().includes(query) ||
        `table ${table.capacity}`.includes(query) ||
        `${table.capacity} guests`.includes(query) ||
        (linkedRes && (
          linkedRes.customerName.toLowerCase().includes(query) ||
          linkedRes.id.toLowerCase().includes(query) ||
          (linkedRes.customerPhone && linkedRes.customerPhone.includes(query))
        ));

      return matchesSection && matchesStatus && matchesSearch;
    });
  }, [tablesList, selectedSection, selectedStatus, searchQuery, reservations]);

  // Metrics
  const totalTables = tablesList.length;
  const availableCount = tablesList.filter((t) => t.status === 'Available').length;
  const reservedCount = tablesList.filter((t) => t.status === 'Reserved').length;
  const seatedCount = tablesList.filter((t) => t.status === 'Seated').length;
  const totalCapacity = tablesList.reduce((acc, t) => acc + (t.capacity || 0), 0);
  const seatedGuests = reservations
    .filter((r) => r.status === 'Seated')
    .reduce((acc, r) => acc + (Number(r.guests) || 0), 0);
  const occupancy = totalTables > 0 ? Math.round(((totalTables - availableCount) / totalTables) * 100) : 0;

  // Unassigned or incoming reservations today
  const unseatedToday = reservations.filter(
    (r) => ['Confirmed', 'Pending'].includes(r.status)
  );

  const handleOpenTableModal = (table) => {
    setActiveTable(table);
    setAssignReservationId(table.currentReservationId || '');
    setWalkInName('');
    setWalkInGuests(String(Math.min(table.capacity, 2)));
  };

  const handleCloseModal = () => {
    setActiveTable(null);
    setAssignReservationId('');
    setWalkInName('');
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!activeTable) return;
    try {
      await updateTableStatus(activeTable.id, newStatus, newStatus === 'Available' ? null : activeTable.currentReservationId);
      
      if (newStatus === 'Available' && activeTable.currentReservationId) {
        await updateReservationStatus(activeTable.currentReservationId, 'Completed', activeTable.number);
      } else if (newStatus === 'Seated' && activeTable.currentReservationId) {
        await updateReservationStatus(activeTable.currentReservationId, 'Seated', activeTable.number);
      }

      await loadTables();
      handleCloseModal();
    } catch (err) {
      console.error('Update table error:', err);
    }
  };

  // Quick 1-click checkout / clear table from card
  const handleQuickCheckout = async (e, table) => {
    e.stopPropagation();
    if (window.confirm(`Mark ${table.number} as cleaned and available?`)) {
      if (table.currentReservationId) {
        await updateReservationStatus(table.currentReservationId, 'Completed', table.number);
      }
      await updateTableStatus(table.id, 'Available', null);
      showToast(`${table.number} is now clean and available.`, 'info');
      await loadTables();
    }
  };

  // Quick 1-click seat incoming party from card
  const handleQuickSeat = async (e, table) => {
    e.stopPropagation();
    if (table.currentReservationId) {
      await updateReservationStatus(table.currentReservationId, 'Seated', table.number);
      await updateTableStatus(table.id, 'Seated', table.currentReservationId);
      showToast(`Party seated at ${table.number}!`, 'success');
      await loadTables();
    } else {
      handleOpenTableModal(table);
    }
  };

  const handleAssignReservation = async (e) => {
    e.preventDefault();
    if (!activeTable || !assignReservationId) return;

    try {
      await updateTableStatus(activeTable.id, 'Reserved', assignReservationId);
      await updateReservationStatus(assignReservationId, 'Confirmed', activeTable.number);
      showToast(`Assigned ${activeTable.number} to #${assignReservationId}`, 'success');
      await loadTables();
      handleCloseModal();
    } catch (err) {
      console.error('Assignment error:', err);
    }
  };

  const handleQuickWalkInSeat = async (e) => {
    e.preventDefault();
    if (!activeTable || !walkInName.trim()) return;

    try {
      const walkInId = `RES-${Math.floor(1000 + Math.random() * 9000)}`;

      // Update table to seated
      await updateTableStatus(activeTable.id, 'Seated', walkInId);
      showToast(`Walk-in guest ${walkInName} seated at ${activeTable.number}!`, 'success');
      await loadTables();
      handleCloseModal();
    } catch (err) {
      console.error('Walk-in seating error:', err);
    }
  };

  // Helper for geometry and table icons
  const getTableMeta = (section, capacity) => {
    if (section.includes('Booth')) {
      return { shape: 'shape-booth', icon: '🛋️', label: 'Booth' };
    }
    if (section.includes('Bar')) {
      return { shape: 'shape-round', icon: '🍸', label: 'High Top' };
    }
    if (section.includes('Window')) {
      return { shape: 'shape-round', icon: '🪟', label: 'Window View' };
    }
    if (section.includes('Private')) {
      return { shape: 'shape-rect-large', icon: '👑', label: 'Banquet' };
    }
    if (capacity <= 2) {
      return { shape: 'shape-round', icon: '☕', label: '2-Top' };
    }
    return { shape: 'shape-rect', icon: '🍽️', label: `${capacity}-Top` };
  };

  if (!currentStaff) return null;

  return (
    <div className="floorplan-page">
      {/* Top Header & Breadcrumb */}
      <div className="floorplan-header">
        <div className="floorplan-title-block">
          <div className="floorplan-badge">
            <span className="pulsing-live-dot"></span>
            <span>Live Floor Operations Matrix</span>
          </div>
          <h1 className="floorplan-main-title">Dining Room & Terrace Floor Plan</h1>
          <p className="floorplan-subtitle">
            Visual table arrangement, real-time party seating, and dining room turnaround management.
          </p>
        </div>

        <div className="floorplan-nav-actions">
          <Link to="/staff/dashboard" className="btn btn-outline floor-action-btn">
            📋 Dashboard List
          </Link>
          <Link to="/staff/waitlist" className="btn btn-outline floor-action-btn">
            ⏱️ Walk-in Queue
          </Link>
          <button
            onClick={loadTables}
            className={`btn btn-secondary floor-action-btn ${loading ? 'btn-loading' : ''}`}
            title="Refresh live table data"
          >
            🔄 {loading ? 'Refreshing...' : 'Refresh Floor'}
          </button>
        </div>
      </div>

      {/* Floor Intelligence KPI Ribbon */}
      <div className="floor-kpi-ribbon">
        <div className="kpi-card kpi-available">
          <div className="kpi-icon-wrap">🪑</div>
          <div className="kpi-info">
            <span className="kpi-label">Available Tables</span>
            <div className="kpi-number-row">
              <span className="kpi-number">{availableCount}</span>
              <span className="kpi-total">/ {totalTables} Tables</span>
            </div>
          </div>
          <div className="kpi-tag-status">Ready to Seat</div>
        </div>

        <div className="kpi-card kpi-seated">
          <div className="kpi-icon-wrap">🍽️</div>
          <div className="kpi-info">
            <span className="kpi-label">Actively Seated</span>
            <div className="kpi-number-row">
              <span className="kpi-number">{seatedCount}</span>
              <span className="kpi-total">({seatedGuests} Guests Dining)</span>
            </div>
          </div>
          <div className="kpi-tag-status">Service Active</div>
        </div>

        <div className="kpi-card kpi-reserved">
          <div className="kpi-icon-wrap">📅</div>
          <div className="kpi-info">
            <span className="kpi-label">Reserved & Incoming</span>
            <div className="kpi-number-row">
              <span className="kpi-number">{reservedCount}</span>
              <span className="kpi-total">Awaiting Arrival</span>
            </div>
          </div>
          <div className="kpi-tag-status">Pre-Assigned</div>
        </div>

        <div className="kpi-card kpi-occupancy">
          <div className="kpi-icon-wrap">📊</div>
          <div className="kpi-info">
            <span className="kpi-label">Floor Occupancy</span>
            <div className="kpi-number-row">
              <span className="kpi-number">{occupancy}%</span>
              <span className="kpi-total">({totalCapacity} Seats Total)</span>
            </div>
          </div>
          <div className="occupancy-progress-bar">
            <div
              className="occupancy-progress-fill"
              style={{ width: `${occupancy}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="floor-toolbar">
        {/* Section Tabs */}
        <div className="floor-section-scroller">
          {sections.map((sec) => (
            <button
              key={sec.id}
              className={`floor-section-tab ${selectedSection === sec.id ? 'active' : ''}`}
              onClick={() => setSelectedSection(sec.id)}
            >
              <span className="tab-icon">{sec.icon}</span>
              <span className="tab-label">{sec.label}</span>
              <span className="tab-badge">{sectionCounts[sec.id] || 0}</span>
            </button>
          ))}
        </div>

        {/* Secondary Filters: Status & Search */}
        <div className="floor-sub-controls">
          {/* Status Quick Pills */}
          <div className="status-filter-pills">
            {['All', 'Available', 'Seated', 'Reserved'].map((status) => (
              <button
                key={status}
                className={`status-pill-btn ${selectedStatus === status ? 'active' : ''}`}
                onClick={() => setSelectedStatus(status)}
              >
                {status === 'Available' && '🟢 '}
                {status === 'Seated' && '🔵 '}
                {status === 'Reserved' && '🟡 '}
                {status === 'All' && '🌟 '}
                {status}
              </button>
            ))}
          </div>

          {/* Quick Search Input */}
          <div className="floor-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search table, guest, ref #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="btn-clear-floor-search">
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Visual Floor Grid */}
      <div className="floor-cards-grid">
        {filteredTables.length === 0 ? (
          <div className="floor-empty-state">
            <div className="empty-icon">🪑</div>
            <h3>No tables found in this view</h3>
            <p>Try adjusting your section filter, status selection, or search query.</p>
            <button
              onClick={() => {
                setSelectedSection('All');
                setSelectedStatus('All');
                setSearchQuery('');
              }}
              className="btn btn-secondary"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          filteredTables.map((table) => {
            const statusKey = (table.status || 'available').toLowerCase();
            const meta = getTableMeta(table.section, table.capacity);
            const linkedRes = table.currentReservationId
              ? reservations.find((r) => r.id === table.currentReservationId)
              : null;

            return (
              <div
                key={table.id}
                className={`table-visual-card table-card-${statusKey} ${meta.shape}`}
                onClick={() => handleOpenTableModal(table)}
              >
                {/* Card Top: Table Geometry Icon, Number, Status Pill */}
                <div className="table-top-row">
                  <div className="table-badge-group">
                    <span className="table-icon-emblem">{meta.icon}</span>
                    <span className="table-title-num">{table.number}</span>
                  </div>
                  <span className={`table-status-indicator status-${statusKey}`}>
                    <span className="indicator-dot"></span>
                    {table.status}
                  </span>
                </div>

                {/* Section & Capacity Row */}
                <div className="table-meta-row">
                  <span className="table-section-pill">{table.section}</span>
                  <span className="table-seats-pill">
                    👥 {table.capacity} Seats
                  </span>
                </div>

                {/* Visual Seat Dots */}
                <div className="seat-dots-row" title={`Capacity: ${table.capacity} guests`}>
                  {Array.from({ length: Math.min(table.capacity, 10) }).map((_, i) => (
                    <span
                      key={i}
                      className={`seat-dot ${i < (linkedRes ? linkedRes.guests : 0) ? 'seat-dot-occupied' : ''}`}
                    ></span>
                  ))}
                  {table.capacity > 10 && <span className="seat-dot-more">+{table.capacity - 10}</span>}
                </div>

                {/* Dynamic Content Body based on Status */}
                <div className="table-content-body">
                  {statusKey === 'seated' && (
                    <div className="seated-box">
                      <div className="guest-primary-info">
                        <span className="guest-avatar">👤</span>
                        <div>
                          <strong className="guest-name">
                            {linkedRes ? linkedRes.customerName : 'Walk-in Guests'}
                          </strong>
                          <span className="guest-sub">
                            {linkedRes ? `#${linkedRes.id} • ${linkedRes.guests} Guests` : 'Seated Party'}
                          </span>
                        </div>
                      </div>
                      {linkedRes && linkedRes.time && (
                        <div className="dining-time-chip">
                          ⏰ Seated for: {formatTimeDisplay(linkedRes.time)}
                        </div>
                      )}
                    </div>
                  )}

                  {statusKey === 'reserved' && (
                    <div className="reserved-box">
                      <div className="reserved-primary-info">
                        <span className="reserved-clock">⏰</span>
                        <div>
                          <strong className="reserved-guest">
                            {linkedRes ? linkedRes.customerName : 'Reserved Booking'}
                          </strong>
                          <span className="reserved-time-tag">
                            {linkedRes ? `${formatTimeDisplay(linkedRes.time)} (${linkedRes.guests}p)` : 'Today'}
                          </span>
                        </div>
                      </div>
                      {linkedRes?.specialRequests && (
                        <p className="res-special-note" title={linkedRes.specialRequests}>
                          “{linkedRes.specialRequests}”
                        </p>
                      )}
                    </div>
                  )}

                  {statusKey === 'available' && (
                    <div className="available-box">
                      <span className="sparkle-icon">✨</span>
                      <span className="available-text">Cleaned & Ready to Seat</span>
                    </div>
                  )}
                </div>

                {/* Card Action Footer */}
                <div className="table-card-actions-footer">
                  {statusKey === 'seated' && (
                    <button
                      className="btn-quick-card-action btn-checkout-pill"
                      onClick={(e) => handleQuickCheckout(e, table)}
                      title="Checkout & mark table available"
                    >
                      🏁 Checkout
                    </button>
                  )}

                  {statusKey === 'reserved' && (
                    <button
                      className="btn-quick-card-action btn-seat-pill"
                      onClick={(e) => handleQuickSeat(e, table)}
                      title="Seat party at this table now"
                    >
                      🍽️ Seat Now
                    </button>
                  )}

                  {statusKey === 'available' && (
                    <button
                      className="btn-quick-card-action btn-assign-pill"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenTableModal(table);
                      }}
                      title="Assign or seat party"
                    >
                      + Assign / Seat
                    </button>
                  )}

                  <span className="click-manage-hint">Manage →</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Interactive Table Management Modal */}
      {activeTable && (
        <div className="floor-modal-backdrop" onClick={handleCloseModal}>
          <div className="floor-modal-box" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="floor-modal-header">
              <div className="modal-title-wrap">
                <span className="modal-table-badge">
                  {getTableMeta(activeTable.section, activeTable.capacity).icon} {activeTable.number}
                </span>
                <div>
                  <h2>Manage {activeTable.number}</h2>
                  <span className="modal-section-sub">
                    {activeTable.section} • Capacity: <strong>{activeTable.capacity} Guests</strong>
                  </span>
                </div>
              </div>
              <button className="floor-modal-close" onClick={handleCloseModal}>
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="floor-modal-body">
              {/* Current Status Overview */}
              <div className="modal-status-banner">
                <div className="status-label-group">
                  <span className="label-caption">Current Table State</span>
                  <div className="status-value-display">
                    <span className={`status-bubble bubble-${activeTable.status.toLowerCase()}`}></span>
                    <strong>{activeTable.status}</strong>
                  </div>
                </div>

                {activeTable.currentReservationId && (
                  <div className="modal-linked-res">
                    <span className="label-caption">Linked Reservation</span>
                    <Link
                      to={`/staff/reservation/${activeTable.currentReservationId}`}
                      className="res-link-pill"
                    >
                      #{activeTable.currentReservationId} →
                    </Link>
                  </div>
                )}
              </div>

              {/* Quick Status Toggles */}
              <div className="modal-actions-section">
                <h4>Change Table State:</h4>
                <div className="modal-status-buttons">
                  <button
                    className={`btn-modal-status btn-status-available ${activeTable.status === 'Available' ? 'selected' : ''}`}
                    onClick={() => handleUpdateStatus('Available')}
                  >
                    🟢 Available / Clean
                  </button>
                  <button
                    className={`btn-modal-status btn-status-seated ${activeTable.status === 'Seated' ? 'selected' : ''}`}
                    onClick={() => handleUpdateStatus('Seated')}
                  >
                    🍽️ Seat Table
                  </button>
                  <button
                    className={`btn-modal-status btn-status-reserved ${activeTable.status === 'Reserved' ? 'selected' : ''}`}
                    onClick={() => handleUpdateStatus('Reserved')}
                  >
                    🟡 Reserve Table
                  </button>
                </div>
              </div>

              {/* Assign to Incoming Reservation */}
              <div className="modal-assign-block">
                <h4>Assign to Upcoming Reservation Today:</h4>
                <form onSubmit={handleAssignReservation} className="assign-form">
                  <div className="form-group">
                    <select
                      className="form-control-modal"
                      value={assignReservationId}
                      onChange={(e) => setAssignReservationId(e.target.value)}
                    >
                      <option value="">-- Choose incoming party ({unseatedToday.length} awaiting) --</option>
                      {unseatedToday.map((res) => (
                        <option key={res.id} value={res.id}>
                          #{res.id} • {res.customerName} ({res.guests}p, {formatTimeDisplay(res.time)}, {res.seatingPreference})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-block modal-submit-btn"
                    disabled={!assignReservationId}
                  >
                    ✓ Assign {activeTable.number} to Selected Reservation
                  </button>
                </form>
              </div>

              {/* Direct Walk-In Seating Form */}
              <div className="modal-walkin-block">
                <h4>Seat Walk-In Party Directly at {activeTable.number}:</h4>
                <form onSubmit={handleQuickWalkInSeat} className="walkin-form">
                  <div className="form-row-2">
                    <div className="form-group">
                      <label>Guest / Group Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Liam Carter"
                        value={walkInName}
                        onChange={(e) => setWalkInName(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Guests</label>
                      <input
                        type="number"
                        min="1"
                        max={activeTable.capacity}
                        value={walkInGuests}
                        onChange={(e) => setWalkInGuests(e.target.value)}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-secondary btn-block"
                    disabled={!walkInName.trim()}
                  >
                    🍽️ Seat Walk-In Guests Immediately
                  </button>
                </form>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="floor-modal-footer">
              <button className="btn btn-outline" onClick={handleCloseModal}>
                Done / Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
