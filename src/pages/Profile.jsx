import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReservation } from '../context/ReservationContext';

export default function Profile() {
  const { currentCustomer, updateCustomerProfile, logoutCustomer, reservations } = useReservation();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentCustomer?.name || '');
  const [email, setEmail] = useState(currentCustomer?.email || '');
  const [phone, setPhone] = useState(currentCustomer?.phone || '');
  const [notes, setNotes] = useState(currentCustomer?.notes || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!currentCustomer) {
    return (
      <div className="profile-page not-logged-in">
        <div className="profile-card">
          <div className="profile-icon">👤</div>
          <h2>Guest Profile</h2>
          <p>Please sign in or register to access and manage your customer profile.</p>
          <div className="profile-actions-inline">
            <Link to="/login" className="btn btn-primary">
              Customer Sign In
            </Link>
            <Link to="/reserve" className="btn btn-outline">
              Make Reservation as Guest
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const customerReservations = reservations.filter(
    (r) =>
      r.customerId === currentCustomer.id ||
      (r.customerEmail && r.customerEmail.toLowerCase() === currentCustomer.email.toLowerCase())
  );

  const activeCount = customerReservations.filter(
    (r) => r.status === 'Confirmed' || r.status === 'Pending' || r.status === 'Seated'
  ).length;

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!name.trim() || !phone.trim() || !email.trim()) {
      setError('Name, email, and phone cannot be empty.');
      return;
    }

    await updateCustomerProfile({
      name,
      email,
      phone,
      notes
    });

    setMessage('Profile updated successfully!');
    setIsEditing(false);
    setTimeout(() => setMessage(''), 4000);
  };

  const handleCancelEdit = () => {
    setName(currentCustomer.name);
    setEmail(currentCustomer.email);
    setPhone(currentCustomer.phone);
    setNotes(currentCustomer.notes || '');
    setIsEditing(false);
    setError('');
  };

  const handleLogout = () => {
    logoutCustomer();
    navigate('/login');
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Profile Header Card */}
        <div className="profile-header-card">
          <div className="profile-avatar-large">
            {currentCustomer.name.charAt(0).toUpperCase()}
          </div>
          <div className="profile-header-info">
            <h1>{currentCustomer.name}</h1>
            <p className="profile-role-tag">Verified Friends Cafe Member</p>
            <span className="profile-email-badge">✉️ {currentCustomer.email}</span>
          </div>
          <div className="profile-header-actions">
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} className="btn btn-primary">
                ✏️ Edit Profile
              </button>
            ) : (
              <button onClick={handleCancelEdit} className="btn btn-secondary">
                ✕ Cancel Edit
              </button>
            )}
            <button onClick={handleLogout} className="btn btn-outline btn-logout-text">
              Log Out
            </button>
          </div>
        </div>

        {/* Feedback Messages */}
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        {/* Content Body */}
        <div className="profile-grid">
          {/* Main Info Card */}
          <div className="profile-card">
            <h3>Customer Information</h3>
            {!isEditing ? (
              <div className="profile-details-list">
                <div className="profile-field">
                  <span className="field-label">Full Name</span>
                  <strong className="field-val">{currentCustomer.name}</strong>
                </div>

                <div className="profile-field">
                  <span className="field-label">Email Address</span>
                  <strong className="field-val">{currentCustomer.email}</strong>
                </div>

                <div className="profile-field">
                  <span className="field-label">Phone Number</span>
                  <strong className="field-val">{currentCustomer.phone || 'Not added'}</strong>
                </div>

                <div className="profile-field">
                  <span className="field-label">Dining Notes & Preferences</span>
                  <p className="field-notes">
                    {currentCustomer.notes || 'No specific dietary notes added yet. Click edit to add preferences.'}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSave} className="profile-edit-form">
                <div className="form-group">
                  <label htmlFor="prof-name">Full Name *</label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="prof-email">Email Address *</label>
                  <input
                    id="prof-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="prof-phone">Phone Number *</label>
                  <input
                    id="prof-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="prof-notes">Dining Notes / Dietary Preferences</label>
                  <textarea
                    id="prof-notes"
                    rows="3"
                    placeholder="e.g. Vegetarian, nut allergy, prefers corner booths..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  ></textarea>
                </div>

                <div className="profile-edit-actions">
                  <button type="submit" className="btn btn-primary">
                    💾 Save Changes
                  </button>
                  <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Quick Stats Sidebar */}
          <div className="profile-sidebar">
            <div className="profile-card stat-card">
              <h4>Activity Summary</h4>
              <div className="profile-stat-numbers">
                <div className="stat-pill">
                  <span className="stat-pill-num">{activeCount}</span>
                  <span className="stat-pill-label">Active Bookings</span>
                </div>
                <div className="stat-pill">
                  <span className="stat-pill-num">{customerReservations.length}</span>
                  <span className="stat-pill-label">Total History</span>
                </div>
              </div>

              <div className="profile-links-stack">
                <Link to="/my-reservations" className="btn btn-primary btn-block">
                  View My Reservations
                </Link>
                <Link to="/reserve" className="btn btn-outline btn-block">
                  + Book Another Table
                </Link>
              </div>
            </div>

            <div className="profile-card member-perks-card">
              <h4>Member Privileges</h4>
              <ul className="perks-list">
                <li>✨ Instant reservation confirmations</li>
                <li>✨ Priority window & patio table requests</li>
                <li>✨ 1-click booking without re-entering info</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
