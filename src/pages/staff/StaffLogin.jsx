import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useReservation } from '../../context/ReservationContext';

export default function StaffLogin() {
  const { loginStaff, currentStaff } = useReservation();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await loginStaff(email, password);
    if (res.success) {
      setSuccess('Staff login verified. Loading dashboard...');
      setTimeout(() => {
        navigate('/staff/dashboard');
      }, 600);
    } else {
      setError(res.message);
    }
  };

  const handleQuickStaffFill = () => {
    setEmail('staff@friendscafe.com');
    setPassword('staff123');
  };

  return (
    <div className="staff-login-page">
      <div className="staff-login-card">
        <div className="staff-badge-header">
          <span className="staff-lock-icon">🛡️</span>
          <span className="staff-portal-label">Staff Administration</span>
          <h2>Restaurant Management Portal</h2>
          <p>Access live table reservations, dining room floor statuses, and walk-in waitlists.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {currentStaff && (
          <div className="alert alert-info">
            Currently logged in as <strong>{currentStaff.name}</strong> ({currentStaff.role}).
            <button
              onClick={() => navigate('/staff/dashboard')}
              className="btn btn-sm btn-primary ml-2"
              style={{ marginLeft: '0.75rem' }}
            >
              Open Dashboard →
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="staff-email">Staff Username / Email</label>
            <input
              id="staff-email"
              type="email"
              required
              placeholder="e.g. staff@friendscafe.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="staff-pass">Security Password</label>
            <input
              id="staff-pass"
              type="password"
              required
              placeholder="Enter staff password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Staff Sign In
          </button>

          {/* Quick Demo Credentials */}
          <div className="demo-credentials-box staff-demo-box">
            <span className="demo-label">⚡ Staff Demo Credentials:</span>
            <div className="demo-credentials-text">
              <span><strong>Email:</strong> staff@friendscafe.com</span>
              <span><strong>Password:</strong> staff123</span>
            </div>
            <button
              type="button"
              className="btn-demo-chip"
              onClick={handleQuickStaffFill}
            >
              Autofill Manager Login
            </button>
          </div>
        </form>

        <div className="staff-login-footer">
          <Link to="/" className="link-back-customer">
            ← Return to Customer Website
          </Link>
        </div>
      </div>
    </div>
  );
}
