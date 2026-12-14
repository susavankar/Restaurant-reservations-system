// server/test-api.js
import http from 'http';
import app from './server.js';

async function runTests() {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}/api`;

  console.log(`\n🧪 Running Comprehensive Backend API Tests on port ${port}...\n`);
  let passed = 0;
  let failed = 0;

  async function assertReq(name, urlPath, options = {}, checkFn) {
    try {
      const res = await fetch(`${baseUrl}${urlPath}`, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        ...options
      });
      const data = await res.json().catch(() => ({}));
      const ok = checkFn(res, data);
      if (ok) {
        console.log(`  ✅ [PASS] ${name}`);
        passed++;
      } else {
        console.error(`  ❌ [FAIL] ${name} (status ${res.status}):`, JSON.stringify(data));
        failed++;
      }
      return data;
    } catch (err) {
      console.error(`  ❌ [ERROR] ${name}:`, err.message);
      failed++;
      return null;
    }
  }

  // 1. Health check
  await assertReq('Health check', '/health', {}, (res, data) => res.status === 200 && data.status === 'healthy');

  // 1b. Database status check
  await assertReq('Database Status Check', '/db-status', {}, (res, data) => res.status === 200 && data.success && data.engine === 'MySQL');

  // 2. Auth: Customer Login
  const loginRes = await assertReq(
    'Customer Login (Suvojit Poria)',
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email: 'suvojitporia@gmail.com', password: 'Suvo@2005' })
    },
    (res, data) => res.status === 200 && data.success && data.user.email === 'suvojitporia@gmail.com'
  );

  const token = loginRes?.token;

  // 3. Auth: Verify /me with token
  await assertReq(
    'Auth verify /me with token',
    '/auth/me',
    { headers: { Authorization: `Bearer ${token}` } },
    (res, data) => res.status === 200 && data.success && data.role === 'customer'
  );

  // 4. Auth: Staff Login
  await assertReq(
    'Staff Login',
    '/auth/staff-login',
    {
      method: 'POST',
      body: JSON.stringify({ email: 'staff@friendscafe.com', password: 'staff123' })
    },
    (res, data) => res.status === 200 && data.success && data.staff.role === 'Floor Manager'
  );

  // 5. Auth: Register new test customer
  const uniqueEmail = `test_${Date.now()}@example.com`;
  await assertReq(
    'Customer Register',
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Gourmet',
        email: uniqueEmail,
        password: 'securePassword123',
        phone: '+1 555 999 8888'
      })
    },
    (res, data) => res.status === 201 && data.success && data.user.name === 'Test Gourmet'
  );

  // 6. Reservations: Availability Check
  await assertReq(
    'Check Availability for Party of 4',
    '/reservations/availability?date=2026-11-05&time=07:00%20PM&guests=4',
    {},
    (res, data) => res.status === 200 && data.success && Array.isArray(data.availableTables)
  );

  // 7. Reservations: List all
  await assertReq(
    'List all reservations',
    '/reservations',
    {},
    (res, data) => res.status === 200 && data.success && Array.isArray(data.reservations)
  );

  // 8. Reservations: Create new booking
  const createRes = await assertReq(
    'Create new reservation',
    '/reservations',
    {
      method: 'POST',
      body: JSON.stringify({
        customerName: 'Alice Morgan',
        customerEmail: 'alice@example.com',
        customerPhone: '+1 555 333 4444',
        date: '2026-11-10',
        time: '07:30 PM',
        guests: 4,
        seatingPreference: 'Window Bay',
        specialRequests: 'Window table celebration'
      })
    },
    (res, data) => res.status === 201 && data.success && data.reservation.id.startsWith('RES-')
  );

  const newResId = createRes?.reservation?.id;

  // 9. Reservations: Get single by ID
  if (newResId) {
    await assertReq(
      `Get reservation #${newResId}`,
      `/reservations/${newResId}`,
      {},
      (res, data) => res.status === 200 && data.success && data.reservation.id === newResId
    );

    // 10. Reservations: Update status to Seated
    await assertReq(
      `Seat reservation #${newResId}`,
      `/reservations/${newResId}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Seated', tableNumber: 'Table 5' })
      },
      (res, data) => res.status === 200 && data.success && data.reservation.status === 'Seated'
    );
  }

  // 11. Tables: List tables & sections
  await assertReq(
    'List tables',
    '/tables',
    {},
    (res, data) => res.status === 200 && data.success && data.tables.length > 0
  );

  await assertReq(
    'List table sections',
    '/tables/sections',
    {},
    (res, data) => res.status === 200 && data.success && data.sections.length > 0
  );

  // 12. Tables: Add new table
  const testTableNumber = `Test Table ${Date.now()}`;
  await assertReq(
    'Add new table',
    '/tables',
    {
      method: 'POST',
      body: JSON.stringify({
        number: testTableNumber,
        section: 'Patio / Outdoor',
        capacity: 4
      })
    },
    (res, data) => res.status === 201 && data.success && data.table.number === testTableNumber
  );

  // 13. Waitlist: Add walk-in party
  const waitlistRes = await assertReq(
    'Add party to waitlist',
    '/waitlist',
    {
      method: 'POST',
      body: JSON.stringify({
        guestName: 'Oliver Twist',
        phone: '+1 555 777 6666',
        partySize: 2,
        seatingPreference: 'Booth'
      })
    },
    (res, data) => res.status === 201 && data.success && data.entry.id.startsWith('WAIT-')
  );

  const waitId = waitlistRes?.entry?.id;

  // 14. Waitlist: Seat party at table
  if (waitId) {
    await assertReq(
      `Seat waitlist party #${waitId}`,
      `/waitlist/${waitId}/seat`,
      {
        method: 'POST',
        body: JSON.stringify({ tableNumber: 'Table 1' })
      },
      (res, data) => res.status === 200 && data.success && data.entry.status === 'Seated'
    );
  }

  // 15. Menu: List items & categories
  await assertReq(
    'Get menu categories',
    '/menu/categories',
    {},
    (res, data) => res.status === 200 && data.success && data.categories.length > 0
  );

  await assertReq(
    'Get menu items',
    '/menu?category=Mains',
    {},
    (res, data) => res.status === 200 && data.success && data.items.length > 0
  );

  // 16. Stats: Analytics & summary
  await assertReq(
    'Get stats analytics',
    '/stats',
    {},
    (res, data) => res.status === 200 && data.success && data.stats.totalTables > 0
  );

  await assertReq(
    'Get stats quick summary',
    '/stats/summary',
    {},
    (res, data) => res.status === 200 && data.success && data.summary.todayDate
  );

  // 17. System: Reset to clean sample data
  await assertReq(
    'Reset to sample seed data',
    '/reset',
    { method: 'POST' },
    (res, data) => res.status === 200 && data.success
  );

  console.log(`\n========================================`);
  console.log(`🏁 API Test Results: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  server.close(() => {
    process.exit(failed > 0 ? 1 : 0);
  });
}

runTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});

