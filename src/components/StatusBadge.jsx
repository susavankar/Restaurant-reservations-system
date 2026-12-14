import React from 'react';

const statusConfigs = {
  Confirmed: {
    bg: '#ecfdf5',
    color: '#065f46',
    border: '#a7f3d0',
    icon: '✓'
  },
  Pending: {
    bg: '#fffbeb',
    color: '#92400e',
    border: '#fde68a',
    icon: '⏳'
  },
  Seated: {
    bg: '#eff6ff',
    color: '#1e40af',
    border: '#bfdbfe',
    icon: '🍽️'
  },
  Completed: {
    bg: '#f1f5f9',
    color: '#475569',
    border: '#cbd5e1',
    icon: '🏁'
  },
  Cancelled: {
    bg: '#fef2f2',
    color: '#991b1b',
    border: '#fecaca',
    icon: '✕'
  },
  Waiting: {
    bg: '#fef3c7',
    color: '#b45309',
    border: '#fde68a',
    icon: '⏱️'
  },
  Notified: {
    bg: '#e0e7ff',
    color: '#3730a3',
    border: '#c7d2fe',
    icon: '🔔'
  }
};

export default function StatusBadge({ status }) {
  const config = statusConfigs[status] || {
    bg: '#f3f4f6',
    color: '#374151',
    border: '#e5e7eb',
    icon: '•'
  };

  return (
    <span
      className="status-badge"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.35rem',
        padding: '0.25rem 0.65rem',
        borderRadius: '9999px',
        fontSize: '0.8rem',
        fontWeight: '600',
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.border}`,
        textTransform: 'capitalize',
        letterSpacing: '0.01em',
        lineHeight: 1
      }}
    >
      <span style={{ fontSize: '0.85em' }}>{config.icon}</span>
      {status}
    </span>
  );
}
