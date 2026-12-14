// server/data/mysqlStore.js
import { query, pool, autoSeedDatabase } from '../config/db.js';
import { getRelativeDate } from './seedData.js';

class MySQLStore {
  // ==========================================
  // CUSTOMERS
  // ==========================================
  async getCustomers() {
    const [rows] = await query('SELECT * FROM customers ORDER BY createdAt DESC');
    return rows;
  }

  async findCustomerByEmail(email) {
    if (!email) return null;
    const [rows] = await query('SELECT * FROM customers WHERE LOWER(email) = LOWER(?) LIMIT 1', [email]);
    return rows[0] || null;
  }

  async findCustomerById(id) {
    if (!id) return null;
    const [rows] = await query('SELECT * FROM customers WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  }

  async addCustomer(customerData) {
    const newCust = {
      id: customerData.id || `cust-${Date.now()}`,
      name: customerData.name,
      email: customerData.email.toLowerCase(),
      password: customerData.password,
      phone: customerData.phone || '',
      notes: customerData.notes || '',
      createdAt: new Date().toISOString()
    };

    await query(
      `INSERT INTO customers (id, name, email, password, phone, notes) VALUES (?, ?, ?, ?, ?, ?)`,
      [newCust.id, newCust.name, newCust.email, newCust.password, newCust.phone, newCust.notes]
    );

    return newCust;
  }

  async updateCustomer(id, fields) {
    const customer = await this.findCustomerById(id);
    if (!customer) return null;

    const updates = [];
    const values = [];

    if (fields.name !== undefined) { updates.push('name = ?'); values.push(fields.name); }
    if (fields.email !== undefined) { updates.push('email = ?'); values.push(fields.email.toLowerCase()); }
    if (fields.password !== undefined) { updates.push('password = ?'); values.push(fields.password); }
    if (fields.phone !== undefined) { updates.push('phone = ?'); values.push(fields.phone); }
    if (fields.notes !== undefined) { updates.push('notes = ?'); values.push(fields.notes); }

    if (updates.length > 0) {
      values.push(id);
      await query(`UPDATE customers SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    return this.findCustomerById(id);
  }

  async deleteCustomer(id) {
    const [result] = await query('DELETE FROM customers WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // ==========================================
  // STAFF
  // ==========================================
  async getStaff() {
    const [rows] = await query('SELECT * FROM staff ORDER BY createdAt ASC');
    return rows;
  }

  async findStaffByEmail(email) {
    if (!email) return null;
    const [rows] = await query('SELECT * FROM staff WHERE LOWER(email) = LOWER(?) LIMIT 1', [email]);
    return rows[0] || null;
  }

  async findStaffById(id) {
    if (!id) return null;
    const [rows] = await query('SELECT * FROM staff WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  }

  async addStaff(staffData) {
    const newStaff = {
      id: staffData.id || `staff-${Date.now()}`,
      name: staffData.name,
      email: staffData.email.toLowerCase(),
      password: staffData.password || 'staff123',
      role: staffData.role || 'Host',
      createdAt: new Date().toISOString()
    };

    await query(
      `INSERT INTO staff (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`,
      [newStaff.id, newStaff.name, newStaff.email, newStaff.password, newStaff.role]
    );

    return newStaff;
  }

  async updateStaff(id, fields) {
    const staff = await this.findStaffById(id);
    if (!staff) return null;

    const updates = [];
    const values = [];

    if (fields.name !== undefined) { updates.push('name = ?'); values.push(fields.name); }
    if (fields.email !== undefined) { updates.push('email = ?'); values.push(fields.email.toLowerCase()); }
    if (fields.password !== undefined) { updates.push('password = ?'); values.push(fields.password); }
    if (fields.role !== undefined) { updates.push('role = ?'); values.push(fields.role); }

    if (updates.length > 0) {
      values.push(id);
      await query(`UPDATE staff SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    return this.findStaffById(id);
  }

  // ==========================================
  // TABLES
  // ==========================================
  async getTables() {
    const [rows] = await query('SELECT * FROM restaurant_tables ORDER BY number ASC');
    return rows;
  }

  async getTableById(id) {
    if (!id) return null;
    const [rows] = await query(
      'SELECT * FROM restaurant_tables WHERE id = ? OR LOWER(number) = LOWER(?) LIMIT 1',
      [id, id]
    );
    return rows[0] || null;
  }

  async addTable(tableData) {
    const [existingRows] = await query('SELECT COUNT(*) as count FROM restaurant_tables');
    const nextNum = existingRows[0].count + 1;

    const newTable = {
      id: tableData.id || `T-${Date.now()}`,
      number: tableData.number || `Table ${nextNum}`,
      section: tableData.section || 'Main Dining',
      capacity: Number(tableData.capacity) || 4,
      status: tableData.status || 'Available',
      currentReservationId: null
    };

    await query(
      `INSERT INTO restaurant_tables (id, number, section, capacity, status, currentReservationId) VALUES (?, ?, ?, ?, ?, ?)`,
      [newTable.id, newTable.number, newTable.section, newTable.capacity, newTable.status, newTable.currentReservationId]
    );

    return newTable;
  }

  async updateTable(id, fields) {
    const table = await this.getTableById(id);
    if (!table) return null;

    const updates = [];
    const values = [];

    if (fields.number !== undefined) { updates.push('number = ?'); values.push(fields.number); }
    if (fields.section !== undefined) { updates.push('section = ?'); values.push(fields.section); }
    if (fields.capacity !== undefined) { updates.push('capacity = ?'); values.push(Number(fields.capacity)); }
    if (fields.status !== undefined) { updates.push('status = ?'); values.push(fields.status); }
    if (fields.currentReservationId !== undefined) {
      updates.push('currentReservationId = ?');
      values.push(fields.currentReservationId);
    }

    // Clear currentReservationId if available
    if (fields.status === 'Available' && fields.currentReservationId === undefined) {
      updates.push('currentReservationId = NULL');
    }

    if (updates.length > 0) {
      values.push(table.id);
      await query(`UPDATE restaurant_tables SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    return this.getTableById(table.id);
  }

  async deleteTable(id) {
    const table = await this.getTableById(id);
    if (!table) return false;
    const [result] = await query('DELETE FROM restaurant_tables WHERE id = ?', [table.id]);
    return result.affectedRows > 0;
  }

  async getTableSections() {
    const tables = await this.getTables();
    const sectionMap = {};

    tables.forEach((t) => {
      if (!sectionMap[t.section]) {
        sectionMap[t.section] = {
          name: t.section,
          totalTables: 0,
          totalCapacity: 0,
          availableTables: 0,
          seatedTables: 0,
          reservedTables: 0
        };
      }
      sectionMap[t.section].totalTables += 1;
      sectionMap[t.section].totalCapacity += t.capacity;
      if (t.status === 'Available') sectionMap[t.section].availableTables += 1;
      else if (t.status === 'Seated') sectionMap[t.section].seatedTables += 1;
      else if (t.status === 'Reserved') sectionMap[t.section].reservedTables += 1;
    });

    return Object.values(sectionMap);
  }

  // ==========================================
  // RESERVATIONS
  // ==========================================
  _formatReservation(row) {
    if (!row) return null;
    let preOrdered = [];
    if (row.preOrderedItems) {
      try {
        preOrdered = typeof row.preOrderedItems === 'string' ? JSON.parse(row.preOrderedItems) : row.preOrderedItems;
      } catch {
        preOrdered = [];
      }
    }
    return {
      ...row,
      guests: Number(row.guests),
      preOrderedItems: preOrdered
    };
  }

  async getReservations(filter = {}) {
    let sql = 'SELECT * FROM reservations WHERE 1=1';
    const params = [];

    if (filter.status && filter.status !== 'All' && filter.status !== 'ALL') {
      sql += ' AND LOWER(status) = LOWER(?)';
      params.push(filter.status);
    }

    if (filter.date) {
      sql += ' AND date = ?';
      params.push(filter.date);
    }

    if (filter.customerId) {
      sql += ' AND customerId = ?';
      params.push(filter.customerId);
    }

    if (filter.search) {
      const q = `%${filter.search}%`;
      sql += ` AND (
        id LIKE ? OR
        customerName LIKE ? OR
        customerPhone LIKE ? OR
        customerEmail LIKE ? OR
        tableNumber LIKE ? OR
        seatingPreference LIKE ?
      )`;
      params.push(q, q, q, q, q, q);
    }

    sql += ' ORDER BY date DESC, time DESC';
    const [rows] = await query(sql, params);
    return rows.map((r) => this._formatReservation(r));
  }

  async getReservationById(id) {
    if (!id) return null;
    const [rows] = await query('SELECT * FROM reservations WHERE id = ? LIMIT 1', [id]);
    return this._formatReservation(rows[0]);
  }

  async checkAvailability(date, time, guests = 2, seatingPreference = null) {
    const numGuests = Number(guests) || 2;
    const targetDate = date || getRelativeDate(0);

    const tables = await this.getTables();
    const [activeBookings] = await query(
      `SELECT * FROM reservations WHERE date = ? AND status IN ('Confirmed', 'Seated', 'Pending')`,
      [targetDate]
    );

    const filteredBookings = time ? activeBookings.filter((r) => r.time === time) : activeBookings;
    const bookedTableNumbers = filteredBookings
      .map((r) => r.tableNumber)
      .filter((t) => t && t !== 'Unassigned');

    const suitableTables = tables.filter((t) => t.capacity >= numGuests);

    let matchedTables = suitableTables;
    if (seatingPreference && seatingPreference !== 'Any Available') {
      matchedTables = suitableTables.filter(
        (t) =>
          t.section.toLowerCase().includes(seatingPreference.toLowerCase()) ||
          seatingPreference.toLowerCase().includes(t.section.toLowerCase())
      );
      if (matchedTables.length === 0) {
        matchedTables = suitableTables;
      }
    }

    const availableTables = matchedTables.filter(
      (t) => !bookedTableNumbers.includes(t.number) && t.status !== 'Maintenance'
    );

    const standardSlots = [
      '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM',
      '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM',
      '07:30 PM', '08:00 PM', '08:30 PM', '09:00 PM'
    ];

    const slotsStatus = standardSlots.map((slot) => {
      const slotBookings = activeBookings.filter((r) => r.time === slot);
      const slotBookedTables = slotBookings.map((r) => r.tableNumber).filter(Boolean);
      const remainingTables = suitableTables.filter(
        (t) => !slotBookedTables.includes(t.number) && t.status !== 'Maintenance'
      );
      return {
        slot,
        isAvailable: remainingTables.length > 0,
        availableTablesCount: remainingTables.length
      };
    });

    return {
      date: targetDate,
      time: time || 'All Slots',
      guests: numGuests,
      isAvailable: availableTables.length > 0,
      availableTablesCount: availableTables.length,
      availableTables,
      slotsStatus
    };
  }

  async findBestTable(guests, seatingPreference, date, time) {
    const numGuests = Number(guests) || 2;
    const tables = await this.getTables();

    const [activeBookings] = await query(
      `SELECT tableNumber FROM reservations WHERE date = ? AND time = ? AND status IN ('Confirmed', 'Seated', 'Pending')`,
      [date, time]
    );
    const bookedTableNumbers = activeBookings.map((r) => r.tableNumber).filter(Boolean);

    let candidates = tables.filter(
      (t) => t.capacity >= numGuests && !bookedTableNumbers.includes(t.number) && t.status !== 'Maintenance'
    );

    if (candidates.length === 0) return null;

    if (seatingPreference && seatingPreference !== 'Any Available') {
      const prefMatches = candidates.filter(
        (t) =>
          t.section.toLowerCase().includes(seatingPreference.toLowerCase()) ||
          seatingPreference.toLowerCase().includes(t.section.toLowerCase())
      );
      if (prefMatches.length > 0) {
        candidates = prefMatches;
      }
    }

    candidates.sort((a, b) => a.capacity - b.capacity);
    return candidates[0];
  }

  async addReservation(bookingData) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newId = `RES-${randomNum}`;

    let assignedTable = bookingData.tableNumber || 'Unassigned';

    if (!assignedTable || assignedTable === 'Unassigned' || assignedTable === 'auto') {
      const best = await this.findBestTable(
        bookingData.guests,
        bookingData.seatingPreference,
        bookingData.date || getRelativeDate(0),
        bookingData.time || '19:00'
      );
      assignedTable = best ? best.number : 'Unassigned';
    }

    const newReservation = {
      id: newId,
      customerId: bookingData.customerId || `guest-${Date.now()}`,
      customerName: bookingData.customerName || 'Walk-in Guest',
      customerEmail: bookingData.customerEmail || '',
      customerPhone: bookingData.customerPhone || '',
      date: bookingData.date || getRelativeDate(0),
      time: bookingData.time || '19:00',
      guests: Number(bookingData.guests) || 2,
      seatingPreference: bookingData.seatingPreference || 'Main Dining (Indoor)',
      specialRequests: bookingData.specialRequests || '',
      status: bookingData.status || 'Confirmed',
      tableNumber: assignedTable,
      staffNotes: bookingData.staffNotes || '',
      preOrderedItems: JSON.stringify(bookingData.preOrderedItems || [])
    };

    await query(
      `INSERT INTO reservations (id, customerId, customerName, customerEmail, customerPhone, date, time, guests, seatingPreference, specialRequests, status, tableNumber, staffNotes, preOrderedItems)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newReservation.id,
        newReservation.customerId,
        newReservation.customerName,
        newReservation.customerEmail,
        newReservation.customerPhone,
        newReservation.date,
        newReservation.time,
        newReservation.guests,
        newReservation.seatingPreference,
        newReservation.specialRequests,
        newReservation.status,
        newReservation.tableNumber,
        newReservation.staffNotes,
        newReservation.preOrderedItems
      ]
    );

    // Update table status if assigned
    if (newReservation.tableNumber && newReservation.tableNumber !== 'Unassigned') {
      const tableStatus = newReservation.status === 'Seated' ? 'Seated' : 'Reserved';
      await query(
        `UPDATE restaurant_tables SET status = ?, currentReservationId = ? WHERE LOWER(number) = LOWER(?) AND status = 'Available'`,
        [tableStatus, newId, newReservation.tableNumber]
      );
    }

    return this.getReservationById(newId);
  }

  async updateReservation(id, updatedFields) {
    const prev = await this.getReservationById(id);
    if (!prev) return null;

    const updates = [];
    const values = [];

    const fieldMap = [
      'customerName', 'customerEmail', 'customerPhone', 'date', 'time',
      'guests', 'seatingPreference', 'specialRequests', 'status',
      'tableNumber', 'staffNotes'
    ];

    fieldMap.forEach((f) => {
      if (updatedFields[f] !== undefined) {
        updates.push(`\`${f}\` = ?`);
        values.push(f === 'guests' ? Number(updatedFields[f]) : updatedFields[f]);
      }
    });

    if (updatedFields.preOrderedItems !== undefined) {
      updates.push('`preOrderedItems` = ?');
      values.push(JSON.stringify(updatedFields.preOrderedItems || []));
    }

    if (updates.length > 0) {
      values.push(id);
      await query(`UPDATE reservations SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    const updated = await this.getReservationById(id);

    // Sync table state
    if (updated.status === 'Seated') {
      if (updated.tableNumber && updated.tableNumber !== 'Unassigned') {
        await query(
          `UPDATE restaurant_tables SET status = 'Seated', currentReservationId = ? WHERE LOWER(number) = LOWER(?)`,
          [id, updated.tableNumber]
        );
      }
    } else if (updated.status === 'Confirmed') {
      if (updated.tableNumber && updated.tableNumber !== 'Unassigned') {
        await query(
          `UPDATE restaurant_tables SET status = 'Reserved', currentReservationId = ? WHERE LOWER(number) = LOWER(?) AND status = 'Available'`,
          [id, updated.tableNumber]
        );
      }
    } else if (['Completed', 'Cancelled', 'No-Show'].includes(updated.status)) {
      await query(
        `UPDATE restaurant_tables SET status = 'Available', currentReservationId = NULL WHERE currentReservationId = ? OR (number = ? AND currentReservationId IS NOT NULL)`,
        [id, updated.tableNumber]
      );
    }

    return updated;
  }

  async cancelReservation(id) {
    return this.updateReservation(id, { status: 'Cancelled' });
  }

  async deleteReservation(id) {
    await query(
      `UPDATE restaurant_tables SET status = 'Available', currentReservationId = NULL WHERE currentReservationId = ?`,
      [id]
    );
    const [result] = await query('DELETE FROM reservations WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // ==========================================
  // WAITLIST
  // ==========================================
  async getWaitlist() {
    const [rows] = await query('SELECT * FROM waitlist ORDER BY timestamp DESC');
    return rows;
  }

  async getWaitlistById(id) {
    if (!id) return null;
    const [rows] = await query('SELECT * FROM waitlist WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
  }

  async addWaitlist(entryData) {
    const newId = `WAIT-${Math.floor(200 + Math.random() * 800)}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newEntry = {
      id: newId,
      guestName: entryData.guestName,
      phone: entryData.phone,
      partySize: Number(entryData.partySize) || 2,
      seatingPreference: entryData.seatingPreference || 'Any Available',
      estimatedWaitMinutes: Number(entryData.estimatedWaitMinutes) || 15,
      status: 'Waiting',
      notes: entryData.notes || '',
      addedAt: timeStr
    };

    await query(
      `INSERT INTO waitlist (id, guestName, phone, partySize, seatingPreference, estimatedWaitMinutes, status, notes, addedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newEntry.id,
        newEntry.guestName,
        newEntry.phone,
        newEntry.partySize,
        newEntry.seatingPreference,
        newEntry.estimatedWaitMinutes,
        newEntry.status,
        newEntry.notes,
        newEntry.addedAt
      ]
    );

    return this.getWaitlistById(newId);
  }

  async updateWaitlist(id, fields) {
    const entry = await this.getWaitlistById(id);
    if (!entry) return null;

    const updates = [];
    const values = [];

    ['guestName', 'phone', 'partySize', 'seatingPreference', 'estimatedWaitMinutes', 'status', 'seatedAtTable', 'notes'].forEach((f) => {
      if (fields[f] !== undefined) {
        updates.push(`\`${f}\` = ?`);
        values.push(f === 'partySize' || f === 'estimatedWaitMinutes' ? Number(fields[f]) : fields[f]);
      }
    });

    if (updates.length > 0) {
      values.push(id);
      await query(`UPDATE waitlist SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    return this.getWaitlistById(id);
  }

  async seatWaitlistParty(id, tableNumber) {
    const entry = await this.getWaitlistById(id);
    if (!entry) return null;

    const updated = await this.updateWaitlist(id, { status: 'Seated', seatedAtTable: tableNumber });

    if (tableNumber) {
      await query(
        `UPDATE restaurant_tables SET status = 'Seated', currentReservationId = ? WHERE LOWER(number) = LOWER(?)`,
        [`WL-${entry.id}`, tableNumber]
      );
    }

    return updated;
  }

  async removeWaitlist(id) {
    const [result] = await query('DELETE FROM waitlist WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // ==========================================
  // MENU
  // ==========================================
  _formatMenuItem(row) {
    if (!row) return null;
    let dietary = [];
    if (row.dietary) {
      try {
        dietary = typeof row.dietary === 'string' ? JSON.parse(row.dietary) : row.dietary;
      } catch {
        dietary = [];
      }
    }
    return {
      ...row,
      price: Number(row.price),
      isSpecial: Boolean(row.isSpecial),
      dietary
    };
  }

  async getMenu(category, dietary = null) {
    let sql = 'SELECT * FROM menu_items WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      sql += ' AND LOWER(category) = LOWER(?)';
      params.push(category);
    }

    const [rows] = await query(sql, params);
    let list = rows.map((r) => this._formatMenuItem(r));

    if (dietary && dietary !== 'All') {
      if (dietary === 'Chef Special') {
        list = list.filter((m) => !!m.isSpecial);
      } else {
        list = list.filter((m) => m.dietary && m.dietary.includes(dietary));
      }
    }

    return list;
  }

  async getMenuItemById(id) {
    if (!id) return null;
    const [rows] = await query('SELECT * FROM menu_items WHERE id = ? LIMIT 1', [id]);
    return this._formatMenuItem(rows[0]);
  }

  async getMenuCategories() {
    const [rows] = await query('SELECT category, COUNT(*) as count FROM menu_items GROUP BY category');
    return rows;
  }

  async addMenuItem(itemData) {
    const newItem = {
      id: itemData.id || `menu-${Date.now()}`,
      category: itemData.category || 'Mains',
      name: itemData.name,
      price: Number(itemData.price) || 0,
      description: itemData.description || '',
      dietary: JSON.stringify(Array.isArray(itemData.dietary) ? itemData.dietary : []),
      isSpecial: itemData.isSpecial ? 1 : 0,
      calories: itemData.calories || ''
    };

    await query(
      `INSERT INTO menu_items (id, category, name, price, description, dietary, isSpecial, calories)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newItem.id,
        newItem.category,
        newItem.name,
        newItem.price,
        newItem.description,
        newItem.dietary,
        newItem.isSpecial,
        newItem.calories
      ]
    );

    return this.getMenuItemById(newItem.id);
  }

  async updateMenuItem(id, fields) {
    const item = await this.getMenuItemById(id);
    if (!item) return null;

    const updates = [];
    const values = [];

    if (fields.name !== undefined) { updates.push('name = ?'); values.push(fields.name); }
    if (fields.category !== undefined) { updates.push('category = ?'); values.push(fields.category); }
    if (fields.price !== undefined) { updates.push('price = ?'); values.push(Number(fields.price)); }
    if (fields.description !== undefined) { updates.push('description = ?'); values.push(fields.description); }
    if (fields.dietary !== undefined) { updates.push('dietary = ?'); values.push(JSON.stringify(fields.dietary)); }
    if (fields.isSpecial !== undefined) { updates.push('isSpecial = ?'); values.push(fields.isSpecial ? 1 : 0); }
    if (fields.calories !== undefined) { updates.push('calories = ?'); values.push(fields.calories); }

    if (updates.length > 0) {
      values.push(id);
      await query(`UPDATE menu_items SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    return this.getMenuItemById(id);
  }

  async deleteMenuItem(id) {
    const [result] = await query('DELETE FROM menu_items WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // ==========================================
  // STATS & OPERATIONAL ANALYTICS
  // ==========================================
  async getStats() {
    const today = getRelativeDate(0);

    const [todayReservations] = await query('SELECT * FROM reservations WHERE date = ?', [today]);
    const formattedReservations = todayReservations.map((r) => this._formatReservation(r));

    const seatedCount = formattedReservations.filter((r) => r.status === 'Seated').length;
    const confirmedCount = formattedReservations.filter((r) => r.status === 'Confirmed').length;
    const pendingCount = formattedReservations.filter((r) => r.status === 'Pending').length;
    const completedCount = formattedReservations.filter((r) => r.status === 'Completed').length;
    const cancelledCount = formattedReservations.filter((r) => r.status === 'Cancelled').length;

    const coversToday = formattedReservations
      .filter((r) => r.status !== 'Cancelled')
      .reduce((acc, curr) => acc + (Number(curr.guests) || 0), 0);

    const [waitlist] = await query(`SELECT * FROM waitlist WHERE status IN ('Waiting', 'Notified')`);
    const activeWaitlistCount = waitlist.length;

    const tables = await this.getTables();
    const totalTables = tables.length;
    const occupiedTables = tables.filter((t) => t.status === 'Seated' || t.status === 'Reserved').length;
    const availableTables = tables.filter((t) => t.status === 'Available').length;
    const occupancyRate = totalTables > 0 ? Math.round((occupiedTables / totalTables) * 100) : 0;

    const slotCounts = {};
    formattedReservations.forEach((r) => {
      slotCounts[r.time] = (slotCounts[r.time] || 0) + 1;
    });

    const seatingDistribution = {};
    formattedReservations.forEach((r) => {
      const pref = r.seatingPreference || 'Standard';
      seatingDistribution[pref] = (seatingDistribution[pref] || 0) + 1;
    });

    const [[{ totalAllRes }]] = await query('SELECT COUNT(*) as totalAllRes FROM reservations');

    return {
      todayDate: today,
      todayTotalReservations: formattedReservations.length,
      todayConfirmed: confirmedCount,
      todayPending: pendingCount,
      todayCompleted: completedCount,
      todayCancelled: cancelledCount,
      currentlySeated: seatedCount,
      activeWaitlist: activeWaitlistCount,
      coversToday,
      totalReservations: totalAllRes,
      totalTables,
      occupiedTables,
      availableTables,
      occupancyRate,
      slotCounts,
      seatingDistribution,
      estimatedTodayRevenue: coversToday * 850
    };
  }

  // ==========================================
  // RESET TO DEFAULT SEED
  // ==========================================
  async reset() {
    await query('SET FOREIGN_KEY_CHECKS = 0');
    await query('TRUNCATE TABLE customers');
    await query('TRUNCATE TABLE staff');
    await query('TRUNCATE TABLE restaurant_tables');
    await query('TRUNCATE TABLE reservations');
    await query('TRUNCATE TABLE waitlist');
    await query('TRUNCATE TABLE menu_items');
    await query('SET FOREIGN_KEY_CHECKS = 1');

    await autoSeedDatabase(pool);
    return true;
  }
}

export const mysqlStore = new MySQLStore();

