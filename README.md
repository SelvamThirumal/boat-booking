# AzureLagoon Boating & Backwater Tourism Platform

A full-stack, production-oriented boating & backwater tourism booking platform built with **React + Vite + Tailwind CSS**, **Node.js + Express.js**, and **MySQL 8.0**.

## Architecture

- `database/schema.sql` — 16 relational MySQL tables with foreign keys, unique constraints, and indexes.
- `database/seed.sql` — Sample destinations, 5 boat categories, packages, departure slots, coupons, blogs, gallery, FAQs, reviews, and demo accounts.
- `backend/` — Express MVC REST API with JWT user & admin authentication, bcrypt hashing, Multer image uploads, MySQL row-locked (`FOR UPDATE`) booking transactions, Razorpay test-mode verification, PDFKit invoice generation, and Nodemailer emails.
- `frontend/` — React + Vite + Tailwind CSS coastal luxury UI with 17 public pages, a 3-step booking engine, and a full Admin Operations Dashboard.

> **Production warning:** `database/schema.sql` drops and recreates the application's tables. `database/seed.sql` contains demo accounts and sample bookings. Use these files only for a new/empty database; never run them against production data without a verified backup and a deliberate data-migration plan.

## Local Setup

### 1. Configure MySQL and the backend

Create a local database:

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS azurelagoon_boating CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

In PowerShell, copy the example and edit `backend/.env` with your local MySQL credentials. For XAMPP, set `DB_HOST=127.0.0.1`, `DB_USER=root`, `DB_PASSWORD=` (if the local root account has no password), and `DB_SSL=false`.

```powershell
Copy-Item backend\.env.example backend\.env
```

Then initialize the database with schema and demo data:

```bash
cd backend
npm install
npm run seed
```

`npm run seed` drops and recreates the app tables, so do not run it against a database containing data you need.

To add only the sample catalog and bundled images to an existing initialized database, run `npm run seed:catalog` from `backend`. This repeatable command does not drop tables or create admin accounts, users, bookings, or payments. It inserts missing catalog rows and leaves matching existing slugs untouched. It uses the database configured by `backend/.env`; confirm that `DB_NAME` points to the intended database before running it.

### 2. Start the backend API

```bash
cd backend
npm run dev
```

The API listens on port `5000` locally. Its health endpoint is `http://localhost:5000/api/health`.

### 3. Start the frontend

```bash
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Vite runs on `http://localhost:5173`; its `/api` and `/uploads` development proxies use `VITE_DEV_API_PROXY_TARGET` from `frontend/.env`.

## Architecture and API

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios. API and uploaded-image URLs are configured through `VITE_API_URL` and `VITE_ASSET_URL` in [frontend/src/services/api.js](./frontend/src/services/api.js).
- **Backend:** Node.js and Express REST API, with MySQL 8+ accessed using `mysql2/promise`.
- **Database:** `database/schema.sql` defines the tables; `database/seed.sql` contains optional demo data.
- **Database configuration:** `backend/config/db.js` reads `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and optional TLS settings from the environment. `backend/utils/seedRunner.js` uses the same connection settings.
- **CORS:** `FRONTEND_URL` is the primary allowed browser origin. `ALLOWED_ORIGINS` may contain additional comma-separated origins.

API route groups (all under `/api`):

- `GET /health`
- `/auth` — register, login, admin login, current user/admin
- `/users` — authenticated profile, password, and bookings
- `/destinations`, `/packages`, `/boats`, `/availability`
- `/bookings`, `/payments`, `/coupons`
- `/reviews`, `/gallery`, `/blogs`, `/faqs`, `/contact`
- `/admin` — authenticated operations for users, bookings, payments, schedules, and content
- `/uploads` — uploaded and bundled seed images

## Production Deployment Guide

Use a managed MySQL service (for example Aiven or Railway), a Node web service (Render or Railway), and a static frontend host (Vercel or Netlify). Check the providers' current pricing, free-tier limits, region, database TLS requirements, and outbound networking rules before creating resources; free offerings change over time.

### 1. Push this workspace to GitHub

The workspace is not currently a Git repository. From PowerShell:

```powershell
Set-Location C:\boatproject
git init
git branch -M main
git check-ignore backend\.env frontend\.env
git status --short
git add .
git status --short
git commit -m "Prepare app for production deployment"
git remote add origin "https://github.com/<YOUR-USERNAME>/<YOUR-REPOSITORY>.git"
git push -u origin main
```

Replace the GitHub URL placeholders with the empty repository you created before running the command. Confirm the status output does **not** include `.env` files, credentials, `node_modules`, or `dist` before committing. The `.gitignore` keeps these out of Git; the `.env.example` files are intended to be committed.

### 2. Create and initialize managed MySQL

1. Create a MySQL 8+ database and user in your provider dashboard. Note the host, port, username, password, and database name. Allow connections from your backend host; do not make the database publicly accessible unless the provider requires it.
2. Connect using the provider's TLS requirements. If you have the MySQL CLI installed, this PowerShell command prompts for the database password and imports the schema into the selected database:

   ```powershell
   cmd /c "mysql --host=YOUR_DB_HOST --port=YOUR_DB_PORT --user=YOUR_DB_USER --password --database=YOUR_DB_NAME < database\schema.sql"
   ```

   For an existing live database created from the earlier schema, do **not** import `schema.sql` (it drops tables). Run the one-time nullable-email migration instead, using your TiDB connection details:

   ```powershell
   cmd /c "mysql --host=YOUR_DB_HOST --port=YOUR_DB_PORT --user=YOUR_DB_USER --password --database=YOUR_DB_NAME < database\migrations\guest_bookings_chat.sql"
   ```

   To populate an initialized database with the app's sample destinations, boats, packages, schedules, and bundled gallery images, configure the backend's database environment and run `npm run seed:catalog` from `backend`. It is repeatable, only inserts missing catalog slugs, and does not add demo accounts or sample bookings. The full `npm run seed` command is destructive; do not use it on a live database.

3. Only for a new database where you intentionally want demo content, import the sample rows too:

   ```powershell
   cmd /c "mysql --host=YOUR_DB_HOST --port=YOUR_DB_PORT --user=YOUR_DB_USER --password --database=YOUR_DB_NAME < database\seed.sql"
   ```

   Do not load demo accounts onto a live site. The schema import drops/recreates tables; back up any data first. Alternatively, configure the backend environment in the next step and run `npm run seed` from `backend` for a new database; it imports both SQL files.

   For a live database that needs only an administrator, configure the backend's `DB_*` environment variables to point to that database, then run `npm run admin:create` from `backend`. The command prompts for the administrator details, masks the password, hashes it with bcrypt, and inserts one active `super_admin`. It does not run automatically or import demo data. Do not commit the database credentials.

### 3. Deploy the backend to Render or Railway

Create a **web service** connected to the GitHub repository:

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start` (the existing `backend/Procfile` also declares `web: node server.js`)
- Health check path, if offered: `/api/health`

Add these environment variables in the host dashboard (do not put production secrets in Git):

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Values from the managed MySQL service |
| `DB_SSL` | `true` when required by the database provider; recommended for hosted MySQL |
| `DB_SSL_REJECT_UNAUTHORIZED` | `true` |
| `DB_SSL_CA` | Optional provider CA certificate (PEM), if required |
| `FRONTEND_URL` | Exact deployed frontend origin, e.g. `https://your-site.vercel.app` (no trailing slash) |
| `JWT_SECRET`, `ADMIN_JWT_SECRET` | Two different random secrets, each at least 32 characters |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Matching Razorpay test or live credentials |
| `RAZORPAY_TEST_SIMULATION` | `false` when using Razorpay credentials |
| `WHATSAPP_ACCESS_TOKEN` | Meta WhatsApp Cloud API access token (keep only in Render) |
| `WHATSAPP_PHONE_NUMBER_ID` | Meta WhatsApp Business phone-number ID |
| `WHATSAPP_ADMIN_PHONE` | Admin recipient number in international format, digits only |
| `WHATSAPP_GRAPH_API_VERSION` | Graph API version, defaults to `v27.0` |
| `WHATSAPP_BOOKING_TEMPLATE`, `WHATSAPP_TEMPLATE_LANGUAGE` | Approved template name and locale; default `booking_admin_notification` / `en_US` |

Generate each JWT secret separately in PowerShell with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Set `PORT` only if the host requires it; the server listens on the host-provided `PORT` or `5000` locally. Add SMTP variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) if booking emails should be sent.

Automatic admin WhatsApp notifications use Meta's Cloud API; create and get approval for a WhatsApp message template named `booking_admin_notification` (or set your approved template name in Render). Its body must accept ten text placeholders, in order: booking code, customer name, customer phone, package, boat, date and slot, passenger count, total amount, booking status, and payment status. Set the Meta access token, phone-number ID, and admin recipient in Render only. The admin recipient must have opted in to receive notifications. If these values are missing or the API/template rejects a message, the booking is still saved in the dashboard and the customer is shown the notification status.

Guest bookings require a name and phone number; email is optional. A phone number submitted to the chatbot is stored as a contact message in the Admin Dashboard and does not open WhatsApp. Configure the nullable-email migration above before deploying this version to an existing database.

After deployment, check `https://<YOUR-BACKEND-HOST>/api/health`. It should report `"database":"connected"`.

**Uploaded-image storage:** user/admin uploads currently go to `backend/uploads`. Many managed web hosts use ephemeral filesystems, so new uploads can disappear on restart/redeploy. Configure a persistent disk or object storage before relying on production uploads. Bundled files under `backend/uploads/seed` are part of the application.

### 4. Deploy the frontend to Vercel or Netlify

Import the same GitHub repository as a separate static-site project:

- Root directory: `frontend`
- Build command: `npm run build`
- Output/publish directory: `dist`
- Set `VITE_API_URL=https://<YOUR-BACKEND-HOST>/api`
- Set `VITE_ASSET_URL=https://<YOUR-BACKEND-HOST>`

`frontend/vercel.json` already rewrites SPA routes to `index.html`. For Netlify, configure an equivalent SPA fallback rewrite if the host does not infer it. Vite embeds `VITE_*` values into the build, so set these variables before building and redeploy after changing them.

Once the frontend has its final URL, set that exact origin as the backend's `FRONTEND_URL`, then redeploy the backend if needed. Verify the frontend, sign-in, a public API page, payments, and image uploads.

### 5. Verify the production build locally

```powershell
Set-Location C:\boatproject\frontend
npm install
npm run build
```
