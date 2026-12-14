// server/routes/authRoutes.js
import express from 'express';
import { store } from '../data/store.js';

const router = express.Router();

// Helper to sanitize customer object
const sanitizeUser = (user) => {
  if (!user) return null;
  const { password: _password, ...safe } = user;
  return safe;
};

// POST /api/auth/login - Customer Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const customer = await store.findCustomerByEmail(email);
  if (!customer || customer.password !== password) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials. Hint: suvojitporia@gmail.com / Suvo@2005 or john.doe@example.com / password123'
    });
  }

  return res.json({
    success: true,
    message: `Welcome back, ${customer.name}!`,
    user: sanitizeUser(customer),
    token: `token-cust-${customer.id}`
  });
});

// POST /api/auth/register - Customer Registration
router.post('/register', async (req, res) => {
  const { name, email, password, phone, notes } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
  }

  if (password.length < 5) {
    return res.status(400).json({ success: false, message: 'Password must be at least 5 characters long.' });
  }

  const existing = await store.findCustomerByEmail(email);
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
  }

  const newCustomer = await store.addCustomer({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    phone: phone ? phone.trim() : '',
    notes: notes ? notes.trim() : ''
  });

  return res.status(201).json({
    success: true,
    message: `Account created successfully! Welcome, ${newCustomer.name}.`,
    user: sanitizeUser(newCustomer),
    token: `token-cust-${newCustomer.id}`
  });
});

// POST /api/auth/staff-login - Staff Login
router.post('/staff-login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Staff email and password are required.' });
  }

  const staff = await store.findStaffByEmail(email);
  if (!staff || staff.password !== password) {
    return res.status(401).json({
      success: false,
      message: 'Invalid staff credentials. (Hint: staff@friendscafe.com or host@friendscafe.com / staff123)'
    });
  }

  return res.json({
    success: true,
    message: `Staff authenticated: Welcome ${staff.name}`,
    staff: sanitizeUser(staff),
    token: `token-staff-${staff.id}`
  });
});

// GET /api/auth/me - Validate current session or token
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ success: false, message: 'No authorization header provided.' });
  }

  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (token.startsWith('token-cust-')) {
    const custId = token.replace('token-cust-', '');
    const customer = await store.findCustomerById(custId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer account not found.' });
    }
    return res.json({ success: true, role: 'customer', user: sanitizeUser(customer) });
  }

  if (token.startsWith('token-staff-')) {
    const staffId = token.replace('token-staff-', '');
    const staff = await store.findStaffById(staffId);
    if (!staff) {
      return res.status(404).json({ success: false, message: 'Staff account not found.' });
    }
    return res.json({ success: true, role: 'staff', staff: sanitizeUser(staff) });
  }

  return res.status(401).json({ success: false, message: 'Invalid or expired session token.' });
});

// PUT /api/auth/profile/:id - Update Customer Profile
router.put('/profile/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, notes } = req.body;

  const updated = await store.updateCustomer(id, {
    ...(name && { name: name.trim() }),
    ...(email && { email: email.trim().toLowerCase() }),
    ...(phone !== undefined && { phone: phone.trim() }),
    ...(notes !== undefined && { notes: notes.trim() })
  });

  if (!updated) {
    return res.status(404).json({ success: false, message: `Customer #${id} not found.` });
  }

  return res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: sanitizeUser(updated)
  });
});

// GET /api/auth/customers - Staff directory of customers
router.get('/customers', async (req, res) => {
  const all = await store.getCustomers();
  const customers = all.map(sanitizeUser);
  res.json({ success: true, count: customers.length, customers });
});

// DELETE /api/auth/customers/:id - Delete customer account
router.delete('/customers/:id', async (req, res) => {
  const { id } = req.params;
  const deleted = await store.deleteCustomer(id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: `Customer #${id} not found.` });
  }
  res.json({ success: true, message: `Customer account #${id} deleted.` });
});

// GET /api/auth/staff - List staff members
router.get('/staff', async (req, res) => {
  const all = await store.getStaff();
  const staff = all.map(sanitizeUser);
  res.json({ success: true, count: staff.length, staff });
});

// POST /api/auth/staff - Add new staff member
router.post('/staff', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'Staff name and email are required.' });
  }

  const existing = await store.findStaffByEmail(email);
  if (existing) {
    return res.status(409).json({ success: false, message: 'A staff member with this email already exists.' });
  }

  const newStaff = await store.addStaff({ name, email, password, role });
  res.status(201).json({
    success: true,
    message: `Staff member ${newStaff.name} created.`,
    staff: sanitizeUser(newStaff)
  });
});

export default router;
