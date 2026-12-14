// src/components/Toast.jsx
import React from 'react';
import { useReservation } from '../context/ReservationContext';

export default function Toast() {
  const { toast } = useReservation();

  if (!toast) return null;

  const icons = {
    success: '✓',
    info: 'ℹ',
    error: '⚠'
  };

  return (
    <div className={`toast-container toast-${toast.type || 'success'}`} role="alert">
      <div className="toast-icon">{icons[toast.type] || '✓'}</div>
      <div className="toast-message">{toast.message}</div>
    </div>
  );
}
