import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ReservationProvider } from './context/ReservationContext';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';

// Customer Pages
import Home from './pages/Home';
import Menu from './pages/Menu';
import LoginRegister from './pages/LoginRegister';
import MakeReservation from './pages/MakeReservation';
import ReservationConfirmation from './pages/ReservationConfirmation';
import MyReservations from './pages/MyReservations';
import ReservationDetails from './pages/ReservationDetails';
import Profile from './pages/Profile';

// Staff Pages
import StaffLogin from './pages/staff/StaffLogin';
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffReservationDetail from './pages/staff/StaffReservationDetail';
import StaffWaitlist from './pages/staff/StaffWaitlist';
import FloorPlan from './pages/staff/FloorPlan';

export default function App() {
  return (
    <ReservationProvider>
      <Router>
        <div className="app-layout">
          <Navbar />
          <Toast />
          <main className="main-content">
            <Routes>
              {/* Customer Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/login" element={<LoginRegister />} />
              <Route path="/reserve" element={<MakeReservation />} />
              <Route path="/confirmation/:id" element={<ReservationConfirmation />} />
              <Route path="/my-reservations" element={<MyReservations />} />
              <Route path="/reservation/:id" element={<ReservationDetails />} />
              <Route path="/profile" element={<Profile />} />

              {/* Staff Routes */}
              <Route path="/staff/login" element={<StaffLogin />} />
              <Route path="/staff/dashboard" element={<StaffDashboard />} />
              <Route path="/staff/floor-plan" element={<FloorPlan />} />
              <Route path="/staff/reservation/:id" element={<StaffReservationDetail />} />
              <Route path="/staff/waitlist" element={<StaffWaitlist />} />

              {/* 404 Fallback */}
              <Route
                path="*"
                element={
                  <div className="not-found-container">
                    <div className="not-found-card">
                      <h1>404</h1>
                      <h2>Page Not Found</h2>
                      <p>The page you requested could not be found.</p>
                      <a href="/" className="btn btn-primary">Return Home</a>
                    </div>
                  </div>
                }
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </ReservationProvider>
  );
}
