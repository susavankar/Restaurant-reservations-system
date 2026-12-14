// src/services/api.js
const API_BASE = '/api';

/**
 * Universal JSON fetch helper with standard error parsing
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data.message || `Request failed with status ${response.status}`;
      return { success: false, status: response.status, message: errorMsg, ...data };
    }

    return data;
  } catch (err) {
    console.error(`API Error [${endpoint}]:`, err);
    return {
      success: false,
      message: err.message || 'Network error or backend server unreachable.'
    };
  }
}

// Auth API
export const authApi = {
  login: (email, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  register: (name, email, password, phone, notes) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone, notes })
    }),

  staffLogin: (email, password) =>
    apiRequest('/auth/staff-login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  getMe: (token) =>
    apiRequest('/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    }),

  updateProfile: (id, data) =>
    apiRequest(`/auth/profile/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),

  getCustomers: () => apiRequest('/auth/customers'),
  deleteCustomer: (id) => apiRequest(`/auth/customers/${id}`, { method: 'DELETE' }),

  getStaff: () => apiRequest('/auth/staff'),
  createStaff: (data) =>
    apiRequest('/auth/staff', {
      method: 'POST',
      body: JSON.stringify(data)
    })
};

// Reservations API
export const reservationsApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status && params.status !== 'All') query.append('status', params.status);
    if (params.date) query.append('date', params.date);
    if (params.customerId) query.append('customerId', params.customerId);
    if (params.search) query.append('search', params.search);

    const qs = query.toString();
    return apiRequest(`/reservations${qs ? `?${qs}` : ''}`);
  },

  getById: (id) => apiRequest(`/reservations/${id}`),

  checkAvailability: ({ date, time, guests, seatingPreference }) => {
    const query = new URLSearchParams();
    if (date) query.append('date', date);
    if (time) query.append('time', time);
    if (guests) query.append('guests', guests);
    if (seatingPreference) query.append('seatingPreference', seatingPreference);

    return apiRequest(`/reservations/availability?${query.toString()}`);
  },

  create: (bookingData) =>
    apiRequest('/reservations', {
      method: 'POST',
      body: JSON.stringify(bookingData)
    }),

  update: (id, fields) =>
    apiRequest(`/reservations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(fields)
    }),

  updateStatus: (id, status, tableNumber) =>
    apiRequest(`/reservations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, tableNumber })
    }),

  cancel: (id, permanent = false) =>
    apiRequest(`/reservations/${id}${permanent ? '?permanent=true' : ''}`, {
      method: 'DELETE'
    })
};

// Tables API
export const tablesApi = {
  getAll: () => apiRequest('/tables'),
  getSections: () => apiRequest('/tables/sections'),
  getById: (id) => apiRequest(`/tables/${id}`),
  create: (data) =>
    apiRequest('/tables', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  update: (id, data) =>
    apiRequest(`/tables/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  updateStatus: (id, status, currentReservationId) =>
    apiRequest(`/tables/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, currentReservationId })
    }),
  delete: (id) =>
    apiRequest(`/tables/${id}`, {
      method: 'DELETE'
    })
};

// Waitlist API
export const waitlistApi = {
  getAll: () => apiRequest('/waitlist'),
  getById: (id) => apiRequest(`/waitlist/${id}`),

  add: (entryData) =>
    apiRequest('/waitlist', {
      method: 'POST',
      body: JSON.stringify(entryData)
    }),

  update: (id, fields) =>
    apiRequest(`/waitlist/${id}`, {
      method: 'PUT',
      body: JSON.stringify(fields)
    }),

  updateStatus: (id, status) =>
    apiRequest(`/waitlist/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),

  seatParty: (id, tableNumber) =>
    apiRequest(`/waitlist/${id}/seat`, {
      method: 'POST',
      body: JSON.stringify({ tableNumber })
    }),

  remove: (id) =>
    apiRequest(`/waitlist/${id}`, {
      method: 'DELETE'
    })
};

// Menu API
export const menuApi = {
  getAll: (category, dietary) => {
    const query = new URLSearchParams();
    if (category && category !== 'All') query.append('category', category);
    if (dietary && dietary !== 'All') query.append('dietary', dietary);
    const qs = query.toString();
    return apiRequest(`/menu${qs ? `?${qs}` : ''}`);
  },
  getCategories: () => apiRequest('/menu/categories'),
  getById: (id) => apiRequest(`/menu/${id}`),
  create: (data) =>
    apiRequest('/menu', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  update: (id, data) =>
    apiRequest(`/menu/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  delete: (id) =>
    apiRequest(`/menu/${id}`, {
      method: 'DELETE'
    })
};

// Analytics / Stats API
export const statsApi = {
  get: () => apiRequest('/stats'),
  getSummary: () => apiRequest('/stats/summary')
};

// System API
export const systemApi = {
  health: () => apiRequest('/health'),
  reset: () =>
    apiRequest('/reset', {
      method: 'POST'
    })
};
