# Jack Sparrow Boating Adventure

A full-stack backwater & coastal boating reservation platform built with **React 18 + Vite + Tailwind CSS**, **Three.js / React Three Fiber**, **Framer Motion**, **Node.js + Express.js**, and **MySQL 8.0**.

---

## Live Screenshots

### 1. Home Hero, 3D Boat & Quick Availability Bar
![Home Hero Section](./docs/screenshots/01-home-hero.png)

### 2. Custom Branded Preloader
![Branded Preloader](./docs/screenshots/00-preloader.png)

### 3. Destinations & Curated Boating Packages
| Charted Destinations | Boating Packages |
| --- | --- |
| ![Destinations Page](./docs/screenshots/02-destinations.png) | ![Packages Page](./docs/screenshots/03-packages.png) |

### 4. 3-Step Booking Engine & Life Along the Backwaters Gallery
| 3-Step Online Reservation | Filterable Photo Gallery |
| --- | --- |
| ![Booking Page](./docs/screenshots/04-booking.png) | ![Gallery Page](./docs/screenshots/05-gallery.png) |

### 5. About Our Fleet, Contact Desk & Footer Google Map
| About Page | Contact & Direct Inquiry |
| --- | --- |
| ![About Page](./docs/screenshots/06-about.png) | ![Contact Page](./docs/screenshots/07-contact-map.png) |

| Footer & Embedded Google Map | Admin Operations Portal Login |
| --- | --- |
| ![Footer Map](./docs/screenshots/09-footer-map.png) | ![Admin Login](./docs/screenshots/08-admin-login.png) |

---

## Complete Application & User Flows

```mermaid
flowchart TD
    A[Visitor Opens Website] --> B[Branded Boat Preloader]
    B --> C[Home Hero + 3D Boat Desktop Only + Wave Divider]
    C --> D{Guest Path}
    D --> E[Browse Destinations / Packages / Gallery / About / Contact]
    D --> F[Floating Dock: Facebook / Instagram / WhatsApp / Chatbot]
    F --> G[Chatbot Phone-First Gate: Enter 10-15 Digit Phone]
    G --> H[Save Lead + Forward Phone to Admin WhatsApp]
    H --> I[Unlock Live Boat Details, Slot Availability & Concierge Chat]
    D --> J[3-Step Booking Engine - No Login Required]
    J --> K[Step 1: Destination, Package, Date & Live Departure Slot]
    K --> L[Step 2: Vessel Selection, Passenger Manifest & Promo Coupon]
    L --> M[Step 3: Pay 100% Full or 30% Advance via Razorpay]
    M --> N[MySQL Row-Locked Confirmation + PDF Invoice + Admin WhatsApp Summary]
    A --> O[Admin Portal /admin/login]
    O --> P[Manage Fleet, Schedules, Bookings, Payments, Gallery & Inquiries]
```

### 1. Public Discovery Flow (No Customer Login Required)
- Visitors browse directly without mandatory account registration (`/login`, `/register` redirect cleanly to `/`; `/my-bookings` redirects to `/booking`).
- **Dynamic Per-Page Animated Water Backgrounds:** Each route renders its own full-viewport WebGL water ripple backdrop (`frontend/src/config/themeAssets.js` + `GlobalAmbientWater.jsx` + `WaterRippleCanvas.jsx`)—with a dedicated estuary view for Hero, lush mangrove tunnel for Home, and unique coastal photography across Destinations, Packages, Booking, Gallery, About, Blog, FAQ, and Contact.
- **Responsive Hero 3D Boat:** Desktop & tablet viewports (`>= 768px`) display the interactive Three.js circling boat (`HeroBoat3D.jsx`), while mobile viewports cleanly hide it to keep mobile hero UI uncluttered and lightweight.
- **Gallery Lightbox:** Clicking any gallery card opens a portaled preview above the navbar with a transparent frosted backdrop, prominent top-right Close (`X`) button, keyboard `Escape` / arrow navigation, and prev/next controls.
- **Interactive Location & Map:** Embedded Google Map (`11.6675453, 78.1457427`, zoom `13`) and one-tap **Open in Google Maps** links on Home, Contact, and Footer.

### 2. 3-Step Booking & Admin WhatsApp Notification Flow
1. **Step 1 — Schedule (`/booking`):** Select Destination, Boating Package, Preferred Date, Initial Passenger Count, and live Departure Time Slot fetched from `/api/availability`.
2. **Step 2 — Tickets & Vessel:** Choose an active Vessel (`/api/boats`), fill guest name/phone/email & passenger manifest, add special requests, and optionally apply a promo coupon (`/api/coupons/validate`).
3. **Step 3 — Payment & Confirmation:**
   - Choose **Pay 100% Full Fare** or **30% Advance Booking** (with remaining 70% balance shown as due at jetty).
   - Creates a booking (`POST /api/bookings`) and Razorpay order (`POST /api/payments/create-order`), verifies signature (`POST /api/payments/verify`) inside a MySQL `FOR UPDATE` transaction.
   - Navigates to `/booking/confirmation/:bookingCode` with downloadable **PDF Boarding Pass / Invoice** (`GET /api/bookings/:bookingCode/invoice`) and triggers a **pre-filled WhatsApp summary** containing booking type (`FULL` vs `30% ADVANCE`), ref code, guest info, destination, package, vessel, slot, and payment split to the admin WhatsApp number.

### 3. Floating Social Dock & Phone-Gated Chatbot Flow
- Fixed bottom-right dock (`z-40`, cleanly below `z-50` navbar) with:
  - **Facebook**, **Instagram (`@jack_sparrow_adventure_boating`)**, **WhatsApp (`+91 94422 58176`)**, and **Chatbot**.
- **Phone-First Gate (`FloatingSocialAndChat.jsx`):**
  1. Prompts visitor to enter a valid **10–15 digit phone number** first before unlocking fleet & slot tabs.
  2. Logs the visitor inquiry (`POST /api/contact`) and opens Admin WhatsApp with the captured phone number.
  3. Unlocks **Boat Details** (live `/api/boats`), **Available Slots** (live `/api/packages` + `/api/availability`), and **Live Chat** concierge tabs.

### 4. Admin Dashboard Flow (`/admin/login`)
- Protected by `ProtectedAdminRoute` & JWT (`ADMIN_JWT_SECRET`).
- Manage Overview KPIs, Bookings & Jetty Settlements, Razorpay Payments, Destinations, Packages, Fleet Boats, Departure Time Slots, Promo Coupons, Guest Reviews, Gallery, Blogs, FAQs, Contact Messages, and Customers.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Framer Motion, Three.js (`@react-three/fiber`, `@react-three/drei`), Lucide Icons, React Icons
- **Backend:** Node.js, Express.js, `mysql2/promise`, JWT, `bcrypt`, Multer, Helmet, CORS, `express-rate-limit`, PDFKit, Nodemailer, Razorpay
- **Database:** MySQL 8.0+ / TiDB Cloud (16 relational tables in `database/schema.sql` + sample data in `database/seed.sql`)

---

## Project Structure

```text
boatproject/
├── backend/
│   ├── config/          # MySQL pool & SSL configuration (db.js)
│   ├── controllers/     # Auth, booking, availability, payments, boats, content, admin
│   ├── middleware/      # JWT guards, rate limiting, error handling, uploads
│   ├── routes/          # Modular /api/* Express routers
│   ├── services/        # PDFKit invoice & Nodemailer confirmation emails
│   ├── uploads/seed/    # Bundled realistic coastal & vessel images
│   ├── utils/           # Database seedRunner, slugify, validators
│   ├── Procfile         # Production start command for Render/Railway
│   └── server.js        # Express entrypoint & health check
├── database/
│   ├── schema.sql       # 16 MySQL tables with foreign keys & indexes
│   └── seed.sql         # Initial destinations, packages, boats, slots & admin accounts
├── docs/
│   └── screenshots/     # Website screenshots referenced in README.md
└── frontend/
    ├── public/images/   # Jack Sparrow logo & per-page animated background images
    ├── src/
    │   ├── admin/       # Admin portal login, layout & CRUD pages
    │   ├── components/  # Navbar, Footer, HeroSection, HeroBoat3D, FloatingSocialAndChat, etc.
    │   ├── config/      # Route-to-background & package ride media map (themeAssets.js)
    │   ├── context/     # Admin AuthContext
    │   ├── layouts/     # PublicLayout (Ambient Water + Navbar + Footer + Floating Dock)
    │   ├── pages/       # Home, Destinations, Packages, Booking, Confirmation, Gallery, About, Contact, Blog, FAQ, Legal
    │   └── services/    # Axios client, Google Maps URLs, Admin WhatsApp formatters (api.js)
    └── vercel.json      # SPA fallback rewrite for Vercel hosting
```

---

## Contact & Business Configuration

- **Call Helpline:** `+91 91762 78176`
- **WhatsApp Numbers:** `+91 94422 58176` (Primary Admin Booking & Concierge), `+91 96263 87980`
- **Instagram:** [@jack_sparrow_adventure_boating](https://www.instagram.com/jack_sparrow_adventure_boating/)
- **Google Maps Location:** `11.6675453, 78.1457427` (embedded in Footer, Home & Contact pages)

---

## Local Development Setup

### 1. Database Initialization
```powershell
Copy-Item backend\.env.example backend\.env
# Fill in DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT secrets in backend\.env
cd backend
npm install
npm run seed
```
> **Note:** `npm run seed` executes `database/schema.sql` and `database/seed.sql` (drops & recreates tables with sample data). Run only on a fresh/development database.

### 2. Run Backend API
```powershell
cd backend
npm run dev
# Health check: http://localhost:5000/api/health
```

### 3. Run Frontend App
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
# App runs on http://localhost:5173
```

---

## Production Deployment (TiDB/Aiven MySQL + Render + Vercel)

1. **Push to GitHub:** Ensure `.env` files stay ignored via `.gitignore`, while `.env.example`, `backend/uploads/seed/`, `frontend/public/images/`, and `docs/screenshots/` are committed.
2. **Database:** Provision a managed MySQL 8+ instance (Aiven / TiDB Cloud / Railway) and import `database/schema.sql` (and `database/seed.sql` for starter data).
3. **Backend (`backend/` on Render / Railway):**
   - Build command: `npm install`
   - Start command: `npm start`
   - Health check path: `/api/health`
   - Set `NODE_ENV=production`, `DB_*`, `DB_SSL=true`, `JWT_SECRET`, `ADMIN_JWT_SECRET`, `FRONTEND_URL`, `ALLOWED_ORIGINS`, `WHATSAPP_NUMBER=919442258176`, `SUPPORT_PHONE=+91 91762 78176`, and `RAZORPAY_*`.
4. **Frontend (`frontend/` on Vercel / Netlify):**
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Set `VITE_API_URL=https://<your-backend-host>/api`, `VITE_ASSET_URL=https://<your-backend-host>`, `VITE_WHATSAPP_NUMBER=919442258176`, and `VITE_INSTAGRAM_URL=https://www.instagram.com/jack_sparrow_adventure_boating/`.
