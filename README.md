# 🍽️ Friends Cafe - Restaurant Reservation System

A simple, clean, and beginner-friendly Restaurant Reservation System built with **React.js**, **Vite**, **React Router v7**, and **Pure Vanilla CSS**.

---

## 🌟 Key Features

### 👤 Customer Features
1. **Home Page (`/`)**
   - Elegant restaurant introduction and ambiance highlights.
   - Quick table availability bar that seamlessly passes date, time, and party size to the booking form.
   - Highlights for wood-fired kitchen, sommelier wine list, outdoor terrace, and dining policies.

2. **Customer Login & Register (`/login`)**
   - Toggle between **Sign In** and **Create Account**.
   - Direct database authentication with session persistence.

3. **Make Reservation (`/reserve`)**
   - Interactive date picker (today onwards).
   - Time slot selection (Lunch & Dinner slots).
   - Interactive guest party size counter (`-` / `+`).
   - Visual radio cards for seating preferences: *Main Dining (Indoor)*, *Window*, *Patio / Outdoor*, *Booth*, *Bar / High Top*, *Private Room*.
   - Guest contact details (auto-filled if logged in) and special dietary / celebration notes.
   - Live reservation summary sidebar with dining policy information.

4. **Reservation Confirmation (`/confirmation/:id`)**
   - Success badge and greeting.
   - Unique booking reference code (e.g. `#RES-1004`).
   - Detailed breakdown of date, time, guests, seating, table assignment, and special notes.
   - 🖨️ Print / Save Confirmation receipt option.
   - Direct navigation to view details or manage bookings.

5. **My Reservations (`/my-reservations`)**
   - Tabbed filtering for **Upcoming Bookings**, **Past & Cancelled**, and **All History**.
   - Status badges: `Confirmed` (Green), `Pending` (Amber), `Seated` (Blue), `Completed` (Slate), `Cancelled` (Red).
   - Direct button to cancel upcoming bookings with confirmation alert.

6. **Reservation Details (`/reservation/:id`)**
   - Comprehensive customer specification table.
   - Direct cancellation button with safety prompt.

7. **Guest Profile (`/profile`)**
   - View customer name, email, phone number, and dining preferences / allergies.
   - Inline **Edit Profile** feature to update profile data in real time.
   - Customer dining history and active bookings counter.

---

### 🛡️ Staff & Floor Operations Features
1. **Staff Login (`/staff/login`)**
   - Dedicated portal for restaurant floor managers and hosts.
   - **⚡ 1-Click Autofill Floor Manager Login** (`staff@friendscafe.com` / `staff123`).

2. **Reservation Dashboard (`/staff/dashboard`)**
   - Live summary metrics: **Today's Bookings**, **Currently Seated Tables**, **Incoming Confirmed Parties**, and **Active Waitlist Count**.
   - Toggle between **Today's Service** and **All Reservations**.
   - Status filter dropdown (`All`, `Confirmed`, `Pending`, `Seated`, `Completed`, `Cancelled`).
   - Live search by guest name, phone number, or booking reference code.
   - Quick operational actions: **🍽️ Seat Party** (with table assignment modal), **✓ Confirm**, **🏁 Done / Vacated**, and **⚙️ Manage**.

3. **Staff Reservation Management (`/staff/reservation/:id`)**
   - Full customer and reservation information.
   - Action buttons: **Confirm**, **Check-in / Seat Party**, **Mark Completed**, **Modify Booking**, and **Cancel Booking**.
   - Inline **Modify Form**: Edit party size, time slot, date, assigned table number, seating preference, and staff notes.

4. **Walk-in Waitlist (`/staff/waitlist`)**
   - Real-time queue numbering (`#1`, `#2`, ...) for guests waiting at the host stand or bar.
   - Filter between **Active Queue** and **All History**.
   - **+ Add Walk-in Guest** modal with guest name, phone, party size, estimated wait time, seating preference, and host notes.
   - Quick status transition triggers:
     - `🔔 Notify SMS` (updates status from Waiting → Notified)
     - `🍽️ Seat` (marks party seated)
     - `✕ Left / Cancelled`
     - `🗑️ Remove` from waitlist

---

## 🔑 Demo Credentials

| Role | Email | Password | Access Details |
| :--- | :--- | :--- | :--- |
| **Customer 1** | `john.doe@example.com` | `password123` | Customer login portal |
| **Customer 2** | `sarah.m@example.com` | `password123` | Customer login portal |
| **Staff Manager** | `staff@friendscafe.com` | `staff123` | Click *"Autofill Manager Login"* on Staff Login page |

> 💡 **Demo Data Reset**: You can restore the initial seed data anytime by running `npm run db:seed` in your terminal!

---

## 📁 Project Folder Structure

```
Restaurant Reservation System 2/
├── index.html                     # HTML entry point with Google Fonts (Outfit & Playfair Display)
├── package.json                   # Dependencies (React 19, React Router v7, Vite)
├── vite.config.js                 # Vite configuration
├── README.md                      # Project documentation and guide
└── src/
    ├── main.jsx                   # React application mount
    ├── App.jsx                    # React Router configuration & route definitions
    ├── App.css                    # App layout styling
    ├── index.css                  # Pure CSS design system, typography, cards, and responsive media queries
    ├── context/
    │   └── ReservationContext.jsx # React Context for state management & LocalStorage persistence
    ├── data/
    │   └── mockData.js            # Initial mock reservations, customers, staff, waitlist, and time slots
    ├── components/
    │   ├── Navbar.jsx             # Top navigation with role indicators & mobile toggle drawer
    │   ├── Footer.jsx             # Restaurant contact, service hours, & demo data reset
    │   └── StatusBadge.jsx        # Color-coded badge for reservation & waitlist statuses
    └── pages/
        ├── Home.jsx               # Restaurant introduction & quick availability search
        ├── LoginRegister.jsx      # Customer login and registration tabs
        ├── MakeReservation.jsx    # Table booking form with live summary sidebar
        ├── ReservationConfirmation.jsx # Booking receipt with printable confirmation
        ├── MyReservations.jsx     # Customer reservation history & cancellation
        ├── ReservationDetails.jsx # Detailed customer booking specifications
        ├── Profile.jsx            # Customer profile view and inline editing
        └── staff/
            ├── StaffLogin.jsx     # Staff authentication portal
            ├── StaffDashboard.jsx # Staff floor dashboard with metrics, search, & table actions
            ├── StaffReservationDetail.jsx # Staff booking modification & check-in
            └── StaffWaitlist.jsx  # Walk-in guest waitlist management
```

---

## 🚀 How to Run Locally

1. **Install Dependencies** (if not already installed):
   ```bash
   npm install
   ```

2. **Configure MySQL Database (Optional / Recommended)**:
   - Copy `.env.example` to `.env` (already created with default local settings):
     ```env
     DB_HOST=localhost
     DB_PORT=3306
     DB_USER=root
     DB_PASSWORD=
     DB_NAME=friends_cafe_db
     ```
   - Start your MySQL server (via XAMPP, WAMP, Laragon, or standalone MySQL).
   - Initialize tables and seed sample data:
     ```bash
     npm run db:init
     ```
   - *Note: If MySQL is not running, the application automatically uses its local JSON store with zero downtime and auto-connects to MySQL as soon as it becomes available.*

3. **Start Development Server** (both Backend API and Frontend concurrently):
   ```bash
   npm run dev
   ```
   - Backend API: [http://localhost:5000/api/health](http://localhost:5000/api/health)
   - Database Status: [http://localhost:5000/api/db-status](http://localhost:5000/api/db-status)
   - Frontend App: [http://localhost:5173/](http://localhost:5173/)

4. **Run Automated API Test Suite**:
   ```bash
   npm test
   ```

5. **Build for Production**:
   ```bash
   npm run build
   ```

---

## 🐬 MySQL Database Schema

The database `friends_cafe_db` includes 6 relational tables (defined in `server/db/schema.sql`):
- `customers`: Customer accounts, profiles, contact info, and special preferences.
- `staff`: Floor managers and host accounts.
- `restaurant_tables`: Floor plan tables, sections, capacities, and active assignment states.
- `reservations`: Table bookings with dates, time slots, guests, seating preferences, and statuses.
- `waitlist`: Real-time walk-in guest queue and seating assignments.
- `menu_items`: Food and beverage catalog, dietary tags, prices, and special highlights.
"# Restaurant-reservations-system" 
