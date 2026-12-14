import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useReservation } from '../context/ReservationContext';

export default function LoginRegister() {
  const [isRegister, setIsRegister] = useState(false);
  const { loginCustomer, registerCustomer, currentCustomer } = useReservation();
  const navigate = useNavigate();
  const location = useLocation();

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // If redirect query exists
  const redirectTarget = new URLSearchParams(location.search).get('redirect') || '/my-reservations';

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const res = await loginCustomer(loginEmail, loginPassword);
    if (res.success) {
      setSuccess('Logged in successfully! Redirecting...');
      setTimeout(() => {
        navigate(redirectTarget);
      }, 700);
    } else {
      setError(res.message);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim() || !regPhone.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    const res = await registerCustomer(regName, regEmail, regPassword, regPhone);
    if (res.success) {
      setSuccess('Registration successful! Welcome to Friends Cafe.');
      setTimeout(() => {
        navigate(redirectTarget);
      }, 800);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-icon">🍽️</span>
          <h2>{isRegister ? 'Create an Account' : 'Welcome Back'}</h2>
          <p>
            {isRegister
              ? 'Join Friends Cafe to manage your reservations and dining preferences'
              : 'Sign in to access your bookings, dining history, and profile'}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="auth-tabs">
          <button
            type="button"
            className={`tab-btn ${!isRegister ? 'active' : ''}`}
            onClick={() => {
              setIsRegister(false);
              setError('');
              setSuccess('');
            }}
          >
            Customer Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${isRegister ? 'active' : ''}`}
            onClick={() => {
              setIsRegister(true);
              setError('');
              setSuccess('');
            }}
          >
            Create Account
          </button>
        </div>

        {/* Alerts */}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Currently logged in prompt */}
        {currentCustomer && (
          <div className="active-user-notice">
            <span>Currently logged in as <strong>{currentCustomer.name}</strong> ({currentCustomer.email})</span>
          </div>
        )}

        {!isRegister ? (
          /* Login Form */
          <form onSubmit={handleLogin} className="auth-form">
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                required
                placeholder="Enter your email address"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-pass">Password</label>
              <input
                id="login-pass"
                type="password"
                required
                placeholder="Enter your password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              Sign In to Account
            </button>
          </form>
        ) : (
          /* Register Form */
          <form onSubmit={handleRegister} className="auth-form">
            <div className="form-group">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                type="text"
                required
                placeholder="Enter your full name"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                type="email"
                required
                placeholder="Enter your email address"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-phone">Phone Number</label>
              <input
                id="reg-phone"
                type="tel"
                required
                placeholder="+1 (555) 000-0000"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-pass">Password</label>
              <input
                id="reg-pass"
                type="password"
                required
                placeholder="Create a password (min 6 characters)"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              Create Customer Account
            </button>
          </form>
        )}

        <div className="auth-footer-help">
          <p>
            Are you a restaurant team member?{' '}
            <a href="/staff/login" className="link-staff-switch">Go to Staff Login →</a>
          </p>
        </div>
      </div>
    </div>
  );
}
