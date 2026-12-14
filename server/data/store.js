// server/data/store.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  INITIAL_CUSTOMERS,
  INITIAL_STAFF,
  INITIAL_TABLES,
  INITIAL_RESERVATIONS,
  INITIAL_WAITLIST,
  INITIAL_MENU,
  getRelativeDate
} from './seedData.js';
import { isMysqlConnected } from '../config/db.js';
import { mysqlStore } from './mysqlStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');

class Store {
  constructor() {
    this.data = null;
    this.init();
  }

  init() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        this.data = JSON.parse(raw);
        if (!Array.isArray(this.data.customers)) this.data.customers = [...INITIAL_CUSTOMERS];
        if (!Array.isArray(this.data.staff)) this.data.staff = [...INITIAL_STAFF];
        if (!Array.isArray(this.data.tables)) this.data.tables = [...INITIAL_TABLES];
        if (!Array.isArray(this.data.reservations)) this.data.reservations = [...INITIAL_RESERVATIONS];
        if (!Array.isArray(this.data.waitlist)) this.data.waitlist = [...INITIAL_WAITLIST];
        if (!Array.isArray(this.data.menu)) this.data.menu = [...INITIAL_MENU];
      } else {
        this.resetLocal();
      }
    } catch (err) {
      console.error('Failed to load db.json, re-initializing with seed data:', err.message);
      this.resetLocal();
    }
  }

  save() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save to db.json:', err.message);
    }
  }

  resetLocal() {
    this.data = {
      customers: JSON.parse(JSON.stringify(INITIAL_CUSTOMERS)),
      staff: JSON.parse(JSON.stringify(INITIAL_STAFF)),
      tables: JSON.parse(JSON.stringify(INITIAL_TABLES)),
      reservations: JSON.parse(JSON.stringify(INITIAL_RESERVATIONS)),
      waitlist: JSON.parse(JSON.stringify(INITIAL_WAITLIST)),
      menu: JSON.parse(JSON.stringify(INITIAL_MENU)),
      lastResetAt: new Date().toISOString()
    };
    this.save();
    return this.data;
  }

  async reset() {
    this.resetLocal();
    if (isMysqlConnected()) {
      try {
        await mysqlStore.reset();
      } catch (err) {
        console.error('MySQL reset error:', err.message);
      }
    }
    return this.data;
  }

  // ==========================================
  // CUSTOMERS
  // ==========================================
  async getCustomers() {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getCustomers();
      } catch (err) {
        console.error('MySQL getCustomers fallback:', err.message);
      }
    }
    return this.data.customers;
  }

  async findCustomerByEmail(email) {
    if (!email) return null;
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.findCustomerByEmail(email);
      } catch (err) {
        console.error('MySQL findCustomerByEmail fallback:', err.message);
      }
    }
    return this.data.customers.find((c) => c.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async findCustomerById(id) {
    if (!id) return null;
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.findCustomerById(id);
      } catch (err) {
        console.error('MySQL findCustomerById fallback:', err.message);
      }
    }
    return this.data.customers.find((c) => c.id === id) || null;
  }

  async addCustomer(customerData) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.addCustomer(customerData);
      } catch (err) {
        console.error('MySQL addCustomer fallback:', err.message);
      }
    }
    const newCust = {
      id: `cust-${Date.now()}`,
      name: customerData.name,
      email: customerData.email,
      password: customerData.password,
      phone: customerData.phone || '',
      notes: customerData.notes || '',
      createdAt: new Date().toISOString()
    };
    this.data.customers.push(newCust);
    this.save();
    return newCust;
  }

  async updateCustomer(id, fields) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.updateCustomer(id, fields);
      } catch (err) {
        console.error('MySQL updateCustomer fallback:', err.message);
      }
    }
    const idx = this.data.customers.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    this.data.customers[idx] = { ...this.data.customers[idx], ...fields };
    this.save();
    return this.data.customers[idx];
  }

  async deleteCustomer(id) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.deleteCustomer(id);
      } catch (err) {
        console.error('MySQL deleteCustomer fallback:', err.message);
      }
    }
    const initialLen = this.data.customers.length;
    this.data.customers = this.data.customers.filter((c) => c.id !== id);
    if (this.data.customers.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // ==========================================
  // STAFF
  // ==========================================
  async getStaff() {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getStaff();
      } catch (err) {
        console.error('MySQL getStaff fallback:', err.message);
      }
    }
    return this.data.staff;
  }

  async findStaffByEmail(email) {
    if (!email) return null;
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.findStaffByEmail(email);
      } catch (err) {
        console.error('MySQL findStaffByEmail fallback:', err.message);
      }
    }
    return this.data.staff.find((s) => s.email.toLowerCase() === email.toLowerCase()) || null;
  }

  async findStaffById(id) {
    if (!id) return null;
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.findStaffById(id);
      } catch (err) {
        console.error('MySQL findStaffById fallback:', err.message);
      }
    }
    return this.data.staff.find((s) => s.id === id) || null;
  }

  async addStaff(staffData) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.addStaff(staffData);
      } catch (err) {
        console.error('MySQL addStaff fallback:', err.message);
      }
    }
    const newStaff = {
      id: `staff-${Date.now()}`,
      name: staffData.name,
      email: staffData.email,
      password: staffData.password || 'staff123',
      role: staffData.role || 'Host',
      createdAt: new Date().toISOString()
    };
    this.data.staff.push(newStaff);
    this.save();
    return newStaff;
  }

  async updateStaff(id, fields) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.updateStaff(id, fields);
      } catch (err) {
        console.error('MySQL updateStaff fallback:', err.message);
      }
    }
    const idx = this.data.staff.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    this.data.staff[idx] = { ...this.data.staff[idx], ...fields };
    this.save();
    return this.data.staff[idx];
  }

  // ==========================================
  // RESERVATIONS
  // ==========================================
  async getReservations(filter = {}) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getReservations(filter);
      } catch (err) {
        console.error('MySQL getReservations fallback:', err.message);
      }
    }
    let result = [...this.data.reservations];

    if (filter.status && filter.status !== 'All' && filter.status !== 'ALL') {
      result = result.filter((r) => r.status.toLowerCase() === filter.status.toLowerCase());
    }

    if (filter.date) {
      result = result.filter((r) => r.date === filter.date);
    }

    if (filter.customerId) {
      result = result.filter((r) => r.customerId === filter.customerId);
    }

    if (filter.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(
        (r) =>
          r.id.toLowerCase().includes(q) ||
          (r.customerName && r.customerName.toLowerCase().includes(q)) ||
          (r.customerPhone && r.customerPhone.includes(q)) ||
          (r.customerEmail && r.customerEmail.toLowerCase().includes(q)) ||
          (r.tableNumber && r.tableNumber.toLowerCase().includes(q)) ||
          (r.seatingPreference && r.seatingPreference.toLowerCase().includes(q))
      );
    }

    return result.sort((a, b) => {
      const dateTimeA = new Date(`${a.date}T${(a.time || '00:00').substring(0, 5)}`);
      const dateTimeB = new Date(`${b.date}T${(b.time || '00:00').substring(0, 5)}`);
      return dateTimeB - dateTimeA;
    });
  }

  async getReservationById(id) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getReservationById(id);
      } catch (err) {
        console.error('MySQL getReservationById fallback:', err.message);
      }
    }
    return this.data.reservations.find((r) => r.id === id) || null;
  }

  async checkAvailability(date, time, guests = 2, seatingPreference = null) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.checkAvailability(date, time, guests, seatingPreference);
      } catch (err) {
        console.error('MySQL checkAvailability fallback:', err.message);
      }
    }
    const numGuests = Number(guests) || 2;
    const targetDate = date || getRelativeDate(0);

    const activeBookings = this.data.reservations.filter(
      (r) =>
        r.date === targetDate &&
        (!time || r.time === time) &&
        ['Confirmed', 'Seated', 'Pending'].includes(r.status)
    );

    const bookedTableNumbers = activeBookings
      .map((r) => r.tableNumber)
      .filter((t) => t && t !== 'Unassigned');

    const suitableTables = this.data.tables.filter((t) => t.capacity >= numGuests);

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
      const slotBookings = this.data.reservations.filter(
        (r) =>
          r.date === targetDate &&
          r.time === slot &&
          ['Confirmed', 'Seated', 'Pending'].includes(r.status)
      );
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
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.findBestTable(guests, seatingPreference, date, time);
      } catch (err) {
        console.error('MySQL findBestTable fallback:', err.message);
      }
    }
    const numGuests = Number(guests) || 2;
    const activeBookings = this.data.reservations.filter(
      (r) =>
        r.date === date &&
        r.time === time &&
        ['Confirmed', 'Seated', 'Pending'].includes(r.status)
    );
    const bookedTableNumbers = activeBookings.map((r) => r.tableNumber).filter(Boolean);

    let candidates = this.data.tables.filter(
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
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.addReservation(bookingData);
      } catch (err) {
        console.error('MySQL addReservation fallback:', err.message);
      }
    }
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
      preOrderedItems: bookingData.preOrderedItems || [],
      createdAt: new Date().toISOString()
    };

    if (newReservation.tableNumber && newReservation.tableNumber !== 'Unassigned') {
      const table = this.data.tables.find(
        (t) => t.number.toLowerCase() === newReservation.tableNumber.toLowerCase()
      );
      if (table && table.status === 'Available') {
        table.status = newReservation.status === 'Seated' ? 'Seated' : 'Reserved';
        table.currentReservationId = newId;
      }
    }

    this.data.reservations.unshift(newReservation);
    this.save();
    return newReservation;
  }

  async updateReservation(id, updatedFields) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.updateReservation(id, updatedFields);
      } catch (err) {
        console.error('MySQL updateReservation fallback:', err.message);
      }
    }
    const idx = this.data.reservations.findIndex((r) => r.id === id);
    if (idx === -1) return null;

    const prev = this.data.reservations[idx];
    const updated = { ...prev, ...updatedFields };

    if (updated.status === 'Seated') {
      if (updated.tableNumber && updated.tableNumber !== 'Unassigned') {
        const table = this.data.tables.find(
          (t) => t.number.toLowerCase() === updated.tableNumber.toLowerCase()
        );
        if (table) {
          table.status = 'Seated';
          table.currentReservationId = id;
        }
      }
    } else if (updated.status === 'Confirmed') {
      if (updated.tableNumber && updated.tableNumber !== 'Unassigned') {
        const table = this.data.tables.find(
          (t) => t.number.toLowerCase() === updated.tableNumber.toLowerCase()
        );
        if (table && table.status === 'Available') {
          table.status = 'Reserved';
          table.currentReservationId = id;
        }
      }
    } else if (['Completed', 'Cancelled', 'No-Show'].includes(updated.status)) {
      this.data.tables.forEach((t) => {
        if (t.currentReservationId === id || (t.number && updated.tableNumber && t.number.toLowerCase() === updated.tableNumber.toLowerCase())) {
          t.status = 'Available';
          t.currentReservationId = null;
        }
      });
    }

    this.data.reservations[idx] = updated;
    this.save();
    return updated;
  }

  async cancelReservation(id) {
    return this.updateReservation(id, { status: 'Cancelled' });
  }

  async deleteReservation(id) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.deleteReservation(id);
      } catch (err) {
        console.error('MySQL deleteReservation fallback:', err.message);
      }
    }
    const idx = this.data.reservations.findIndex((r) => r.id === id);
    if (idx === -1) return false;

    this.data.tables.forEach((t) => {
      if (t.currentReservationId === id) {
        t.status = 'Available';
        t.currentReservationId = null;
      }
    });

    this.data.reservations.splice(idx, 1);
    this.save();
    return true;
  }

  // ==========================================
  // TABLES
  // ==========================================
  async getTables() {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getTables();
      } catch (err) {
        console.error('MySQL getTables fallback:', err.message);
      }
    }
    return this.data.tables;
  }

  async getTableById(id) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getTableById(id);
      } catch (err) {
        console.error('MySQL getTableById fallback:', err.message);
      }
    }
    return this.data.tables.find(
      (t) => t.id === id || t.number.toLowerCase() === id.toLowerCase()
    ) || null;
  }

  async addTable(tableData) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.addTable(tableData);
      } catch (err) {
        console.error('MySQL addTable fallback:', err.message);
      }
    }
    const nextNum = this.data.tables.length + 1;
    const newTable = {
      id: `T-${Date.now()}`,
      number: tableData.number || `Table ${nextNum}`,
      section: tableData.section || 'Main Dining',
      capacity: Number(tableData.capacity) || 4,
      status: tableData.status || 'Available',
      currentReservationId: null
    };

    this.data.tables.push(newTable);
    this.save();
    return newTable;
  }

  async updateTable(id, fields) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.updateTable(id, fields);
      } catch (err) {
        console.error('MySQL updateTable fallback:', err.message);
      }
    }
    const idx = this.data.tables.findIndex(
      (t) => t.id === id || t.number.toLowerCase() === id.toLowerCase()
    );
    if (idx === -1) return null;

    const prev = this.data.tables[idx];
    const updated = { ...prev, ...fields };

    if (updated.status === 'Available') {
      updated.currentReservationId = null;
    }

    this.data.tables[idx] = updated;
    this.save();
    return updated;
  }

  async deleteTable(id) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.deleteTable(id);
      } catch (err) {
        console.error('MySQL deleteTable fallback:', err.message);
      }
    }
    const idx = this.data.tables.findIndex(
      (t) => t.id === id || t.number.toLowerCase() === id.toLowerCase()
    );
    if (idx === -1) return false;

    this.data.tables.splice(idx, 1);
    this.save();
    return true;
  }

  async getTableSections() {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getTableSections();
      } catch (err) {
        console.error('MySQL getTableSections fallback:', err.message);
      }
    }
    const sectionMap = {};
    this.data.tables.forEach((t) => {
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
  // WAITLIST
  // ==========================================
  async getWaitlist() {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getWaitlist();
      } catch (err) {
        console.error('MySQL getWaitlist fallback:', err.message);
      }
    }
    return this.data.waitlist;
  }

  async getWaitlistById(id) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getWaitlistById(id);
      } catch (err) {
        console.error('MySQL getWaitlistById fallback:', err.message);
      }
    }
    return this.data.waitlist.find((w) => w.id === id) || null;
  }

  async addWaitlist(entryData) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.addWaitlist(entryData);
      } catch (err) {
        console.error('MySQL addWaitlist fallback:', err.message);
      }
    }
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
      addedAt: timeStr,
      timestamp: now.toISOString()
    };

    this.data.waitlist.unshift(newEntry);
    this.save();
    return newEntry;
  }

  async updateWaitlist(id, fields) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.updateWaitlist(id, fields);
      } catch (err) {
        console.error('MySQL updateWaitlist fallback:', err.message);
      }
    }
    const idx = this.data.waitlist.findIndex((w) => w.id === id);
    if (idx === -1) return null;
    this.data.waitlist[idx] = { ...this.data.waitlist[idx], ...fields };
    this.save();
    return this.data.waitlist[idx];
  }

  async seatWaitlistParty(id, tableNumber) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.seatWaitlistParty(id, tableNumber);
      } catch (err) {
        console.error('MySQL seatWaitlistParty fallback:', err.message);
      }
    }
    const entry = await this.getWaitlistById(id);
    if (!entry) return null;

    const updated = await this.updateWaitlist(id, { status: 'Seated', seatedAtTable: tableNumber });

    if (tableNumber) {
      const table = this.data.tables.find(
        (t) => t.number.toLowerCase() === tableNumber.toLowerCase()
      );
      if (table) {
        table.status = 'Seated';
        table.currentReservationId = `WL-${entry.id}`;
      }
    }

    this.save();
    return updated;
  }

  async removeWaitlist(id) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.removeWaitlist(id);
      } catch (err) {
        console.error('MySQL removeWaitlist fallback:', err.message);
      }
    }
    const initialLen = this.data.waitlist.length;
    this.data.waitlist = this.data.waitlist.filter((w) => w.id !== id);
    if (this.data.waitlist.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // ==========================================
  // MENU
  // ==========================================
  async getMenu(category, dietary = null) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getMenu(category, dietary);
      } catch (err) {
        console.error('MySQL getMenu fallback:', err.message);
      }
    }
    let list = this.data.menu;
    if (category && category !== 'All') {
      list = list.filter((m) => m.category.toLowerCase() === category.toLowerCase());
    }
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
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getMenuItemById(id);
      } catch (err) {
        console.error('MySQL getMenuItemById fallback:', err.message);
      }
    }
    return this.data.menu.find((m) => m.id === id) || null;
  }

  async getMenuCategories() {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getMenuCategories();
      } catch (err) {
        console.error('MySQL getMenuCategories fallback:', err.message);
      }
    }
    const categories = {};
    this.data.menu.forEach((item) => {
      categories[item.category] = (categories[item.category] || 0) + 1;
    });
    return Object.entries(categories).map(([category, count]) => ({ category, count }));
  }

  async addMenuItem(itemData) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.addMenuItem(itemData);
      } catch (err) {
        console.error('MySQL addMenuItem fallback:', err.message);
      }
    }
    const newItem = {
      id: `menu-${Date.now()}`,
      category: itemData.category || 'Mains',
      name: itemData.name,
      price: Number(itemData.price) || 0,
      description: itemData.description || '',
      dietary: Array.isArray(itemData.dietary) ? itemData.dietary : [],
      isSpecial: Boolean(itemData.isSpecial),
      calories: itemData.calories || ''
    };

    this.data.menu.push(newItem);
    this.save();
    return newItem;
  }

  async updateMenuItem(id, fields) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.updateMenuItem(id, fields);
      } catch (err) {
        console.error('MySQL updateMenuItem fallback:', err.message);
      }
    }
    const idx = this.data.menu.findIndex((m) => m.id === id);
    if (idx === -1) return null;

    this.data.menu[idx] = { ...this.data.menu[idx], ...fields };
    this.save();
    return this.data.menu[idx];
  }

  async deleteMenuItem(id) {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.deleteMenuItem(id);
      } catch (err) {
        console.error('MySQL deleteMenuItem fallback:', err.message);
      }
    }
    const idx = this.data.menu.findIndex((m) => m.id === id);
    if (idx === -1) return false;

    this.data.menu.splice(idx, 1);
    this.save();
    return true;
  }

  // ==========================================
  // STATS & OPERATIONAL ANALYTICS
  // ==========================================
  async getStats() {
    if (isMysqlConnected()) {
      try {
        return await mysqlStore.getStats();
      } catch (err) {
        console.error('MySQL getStats fallback:', err.message);
      }
    }
    const today = getRelativeDate(0);
    const todayReservations = this.data.reservations.filter((r) => r.date === today);
    const seatedCount = todayReservations.filter((r) => r.status === 'Seated').length;
    const confirmedCount = todayReservations.filter((r) => r.status === 'Confirmed').length;
    const pendingCount = todayReservations.filter((r) => r.status === 'Pending').length;
    const completedCount = todayReservations.filter((r) => r.status === 'Completed').length;
    const cancelledCount = todayReservations.filter((r) => r.status === 'Cancelled').length;

    const coversToday = todayReservations
      .filter((r) => r.status !== 'Cancelled')
      .reduce((acc, curr) => acc + (Number(curr.guests) || 0), 0);

    const activeWaitlist = this.data.waitlist.filter((w) => ['Waiting', 'Notified'].includes(w.status));
    const activeWaitlistCount = activeWaitlist.length;

    const totalTables = this.data.tables.length;
    const occupiedTables = this.data.tables.filter((t) => t.status === 'Seated' || t.status === 'Reserved').length;
    const availableTables = this.data.tables.filter((t) => t.status === 'Available').length;
    const occupancyRate = totalTables > 0 ? Math.round((occupiedTables / totalTables) * 100) : 0;

    const slotCounts = {};
    todayReservations.forEach((r) => {
      slotCounts[r.time] = (slotCounts[r.time] || 0) + 1;
    });

    const seatingDistribution = {};
    todayReservations.forEach((r) => {
      const pref = r.seatingPreference || 'Standard';
      seatingDistribution[pref] = (seatingDistribution[pref] || 0) + 1;
    });

    const estimatedTodayRevenue = coversToday * 850;

    return {
      todayDate: today,
      todayTotalReservations: todayReservations.length,
      todayConfirmed: confirmedCount,
      todayPending: pendingCount,
      todayCompleted: completedCount,
      todayCancelled: cancelledCount,
      currentlySeated: seatedCount,
      activeWaitlist: activeWaitlistCount,
      coversToday,
      totalReservations: this.data.reservations.length,
      totalTables,
      occupiedTables,
      availableTables,
      occupancyRate,
      slotCounts,
      seatingDistribution,
      estimatedTodayRevenue
    };
  }
}

export const store = new Store();
