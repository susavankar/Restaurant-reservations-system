// src/context/ReservationContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  authApi,
  reservationsApi,
  waitlistApi,
  tablesApi,
  systemApi
} from '../services/api';

const ReservationContext = createContext();

export const ReservationProvider = ({ children }) => {
  const [backendOnline, setBackendOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Live Database Collections
  const [customers, setCustomers] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [tables, setTables] = useState([]);

  // Authenticated Sessions (persisted for user convenience across refreshes)
  const [currentCustomer, setCurrentCustomer] = useState(() => {
    const saved = localStorage.getItem('friendscafe_current_customer');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentStaff, setCurrentStaff] = useState(() => {
    const saved = localStorage.getItem('friendscafe_current_staff');
    return saved ? JSON.parse(saved) : null;
  });

  // Toast notification helper
  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  // Fetch all live data directly from MySQL Database API
  const refreshAll = useCallback(async () => {
    try {
      const health = await systemApi.health();
      if (health && health.status === 'healthy') {
        setBackendOnline(true);

        const [resRes, waitRes, tablesRes, custRes] = await Promise.all([
          reservationsApi.getAll(),
          waitlistApi.getAll(),
          tablesApi.getAll(),
          authApi.getCustomers()
        ]);

        if (resRes.success && resRes.reservations) {
          setReservations(resRes.reservations);
        }

        if (waitRes.success && waitRes.waitlist) {
          setWaitlist(waitRes.waitlist);
        }

        if (tablesRes.success && tablesRes.tables) {
          setTables(tablesRes.tables);
        }

        if (custRes.success && custRes.customers) {
          setCustomers(custRes.customers);
        }
      } else {
        setBackendOnline(false);
      }
    } catch (err) {
      console.warn('Backend database connection error:', err.message);
      setBackendOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load on mount & periodic polling sync (every 10 seconds)
  useEffect(() => {
    refreshAll();
    const interval = setInterval(refreshAll, 10000);
    return () => clearInterval(interval);
  }, [refreshAll]);

  // Session persistence
  useEffect(() => {
    if (currentCustomer) {
      localStorage.setItem('friendscafe_current_customer', JSON.stringify(currentCustomer));
    } else {
      localStorage.removeItem('friendscafe_current_customer');
    }
  }, [currentCustomer]);

  useEffect(() => {
    if (currentStaff) {
      localStorage.setItem('friendscafe_current_staff', JSON.stringify(currentStaff));
    } else {
      localStorage.removeItem('friendscafe_current_staff');
    }
  }, [currentStaff]);

  // ==========================================
  // CUSTOMER AUTHENTICATION (DATABASE DRIVEN)
  // ==========================================
  const loginCustomer = async (email, password) => {
    try {
      const res = await authApi.login(email, password);
      if (res && res.success && res.user) {
        setCurrentCustomer(res.user);
        showToast(`Welcome back, ${res.user.name}!`, 'success');
        refreshAll();
        return { success: true, customer: res.user };
      }
      return { success: false, message: res?.message || 'Invalid customer email or password.' };
    } catch (err) {
      return { success: false, message: err.message || 'Database connection error during login.' };
    }
  };

  const registerCustomer = async (name, email, password, phone, notes = '') => {
    try {
      const res = await authApi.register(name, email, password, phone, notes);
      if (res && res.success && res.user) {
        setCurrentCustomer(res.user);
        showToast(`Welcome to Friends Cafe, ${res.user.name}! Account created in database.`, 'success');
        refreshAll();
        return { success: true, customer: res.user };
      }
      return { success: false, message: res?.message || 'Registration failed in database.' };
    } catch (err) {
      return { success: false, message: err.message || 'Database connection error during registration.' };
    }
  };

  const updateCustomerProfile = async (updatedData) => {
    if (!currentCustomer) return { success: false, message: 'No customer logged in' };

    try {
      const res = await authApi.updateProfile(currentCustomer.id, updatedData);
      if (res && res.success && res.user) {
        setCurrentCustomer(res.user);
        showToast('Profile updated in MySQL database!', 'success');
        refreshAll();
        return { success: true };
      }
      return { success: false, message: res?.message || 'Failed to update profile.' };
    } catch (err) {
      return { success: false, message: err.message || 'Database update error.' };
    }
  };

  const logoutCustomer = () => {
    setCurrentCustomer(null);
    showToast('Signed out of customer account.', 'info');
  };

  // ==========================================
  // STAFF AUTHENTICATION (DATABASE DRIVEN)
  // ==========================================
  const loginStaff = async (email, password) => {
    try {
      const res = await authApi.staffLogin(email, password);
      if (res && res.success && res.staff) {
        setCurrentStaff(res.staff);
        showToast(`Staff portal unlocked: Welcome ${res.staff.name}`, 'success');
        refreshAll();
        return { success: true, staff: res.staff };
      }
      return { success: false, message: res?.message || 'Invalid staff credentials.' };
    } catch (err) {
      return { success: false, message: err.message || 'Database connection error during staff login.' };
    }
  };

  const logoutStaff = () => {
    setCurrentStaff(null);
    showToast('Staff portal logged out.', 'info');
  };

  // ==========================================
  // RESERVATIONS (DATABASE DRIVEN)
  // ==========================================
  const addReservation = async (bookingData) => {
    try {
      const res = await reservationsApi.create(bookingData);
      if (res && res.success && res.reservation) {
        showToast(`Reservation #${res.reservation.id} confirmed in database!`, 'success');
        refreshAll();
        return res.reservation;
      }
      throw new Error(res?.message || 'Could not create reservation');
    } catch (err) {
      showToast(err.message || 'Database reservation error', 'error');
      throw err;
    }
  };

  const getReservationById = (id) => {
    return reservations.find((r) => r.id === id);
  };

  const cancelReservation = async (id) => {
    try {
      const res = await reservationsApi.cancel(id);
      if (res && res.success) {
        showToast(`Reservation #${id} has been cancelled in database.`, 'info');
        refreshAll();
      }
    } catch (err) {
      console.error('Cancel reservation API error:', err);
    }
  };

  const updateReservationStatus = async (id, newStatus, tableNumber = null) => {
    try {
      const res = await reservationsApi.updateStatus(id, newStatus, tableNumber);
      if (res && res.success) {
        showToast(`Reservation #${id} updated to "${newStatus}"`, 'success');
        refreshAll();
      }
    } catch (err) {
      console.error('Update reservation status API error:', err);
    }
  };

  const updateReservation = async (id, updatedFields) => {
    try {
      const res = await reservationsApi.update(id, updatedFields);
      if (res && res.success) {
        showToast(`Reservation #${id} updated successfully in database!`, 'success');
        refreshAll();
        return res?.reservation;
      }
    } catch (err) {
      console.error('Update reservation API error:', err);
    }
  };

  // ==========================================
  // FLOOR PLAN TABLES (DATABASE DRIVEN)
  // ==========================================
  const updateTableStatus = async (tableId, status, currentReservationId = null) => {
    try {
      const res = await tablesApi.updateStatus(tableId, status, currentReservationId);
      if (res && res.success) {
        showToast(`Table status changed to ${status}`, 'success');
        refreshAll();
        return res?.table;
      }
    } catch (err) {
      console.error('Update table API error:', err);
    }
  };

  // ==========================================
  // WAITLIST (DATABASE DRIVEN)
  // ==========================================
  const addWaitlistEntry = async (entryData) => {
    try {
      const res = await waitlistApi.add(entryData);
      if (res && res.success && res.entry) {
        showToast(`Added ${entryData.guestName} to database waitlist queue!`, 'success');
        refreshAll();
        return res.entry;
      }
    } catch (err) {
      console.error('Add waitlist API error:', err);
    }
  };

  const updateWaitlistStatus = async (id, newStatus) => {
    try {
      const res = await waitlistApi.updateStatus(id, newStatus);
      if (res && res.success) {
        showToast(`Waitlist entry updated to ${newStatus}`, 'info');
        refreshAll();
      }
    } catch (err) {
      console.error('Update waitlist status API error:', err);
    }
  };

  const removeWaitlistEntry = async (id) => {
    try {
      const res = await waitlistApi.remove(id);
      if (res && res.success) {
        showToast(`Waitlist party removed from database.`, 'info');
        refreshAll();
      }
    } catch (err) {
      console.error('Remove waitlist API error:', err);
    }
  };

  const seatWaitlistParty = async (waitlistId, tableNumber) => {
    try {
      const res = await waitlistApi.seatParty(waitlistId, tableNumber);
      if (res && res.success) {
        showToast(`Party seated at ${tableNumber}!`, 'success');
        refreshAll();
        return res.entry;
      }
    } catch (err) {
      console.error('Seat waitlist API error:', err);
    }
  };

  const checkAvailability = async ({ date, time, guests, seatingPreference }) => {
    return await reservationsApi.checkAvailability({ date, time, guests, seatingPreference });
  };

  // Reset to initial seed in database
  const resetToSampleData = async () => {
    try {
      await systemApi.reset();
      await refreshAll();
      showToast('Database reset to fresh sample data!', 'info');
    } catch (err) {
      console.error('Reset database error:', err);
    }
  };

  return (
    <ReservationContext.Provider
      value={{
        backendOnline,
        loading,
        toast,
        showToast,
        customers,
        currentCustomer,
        currentStaff,
        reservations,
        waitlist,
        tables,
        loginCustomer,
        registerCustomer,
        updateCustomerProfile,
        logoutCustomer,
        loginStaff,
        logoutStaff,
        addReservation,
        getReservationById,
        cancelReservation,
        updateReservationStatus,
        updateReservation,
        updateTableStatus,
        addWaitlistEntry,
        updateWaitlistStatus,
        removeWaitlistEntry,
        seatWaitlistParty,
        checkAvailability,
        resetToSampleData,
        refreshAll
      }}
    >
      {children}
    </ReservationContext.Provider>
  );
};

export const useReservation = () => {
  const context = useContext(ReservationContext);
  if (!context) {
    throw new Error('useReservation must be used within a ReservationProvider');
  }
  return context;
};
