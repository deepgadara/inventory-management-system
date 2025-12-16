# Inventory Management

A Next.js 15 app for managing inventory, billing, wholesalers, and reports. Uses MySQL (via mysql2) and Tailwind CSS.

## Prerequisites
- Node.js 20+ and npm or pnpm
- MySQL server (XAMPP recommended on Windows)
- Git (optional)

## Quick Start (Windows)
1. Install [XAMPP] and ensure MySQL runs at `localhost:3306` with user `root` and no password (default). Adjust if different.
2. Create the database and tables:
   - Option A (SQL files): import `setup-database.sql` then `setup-reports.sql` (or `database/inventory_management.sql`) into MySQL.
   - Option B (manual): create a database named `inventory_management` and run the SQL files above.
3. Clone and install dependencies:
   ```bash
   git clone <repo-url> inventory-management
   cd inventory-management
   npm install
   # or: pnpm install
   ```
4. Configure environment (optional if using defaults): create `.env.local` in the project root if you changed MySQL creds.
   ```bash
   # .env.local
   MYSQL_HOST=localhost
   MYSQL_USER=root
   MYSQL_PASSWORD=
   MYSQL_DATABASE=inventory_management
   ```
5. Start the app:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

### Windows helper script
You can also double‑click `start-all.bat`. It will:
- Start XAMPP Apache and MySQL
- Run `npm run dev`
- Open the app in Chrome at http://localhost:3000

If XAMPP is not installed at `C:\xampp`, install it there or start MySQL yourself and run `npm run dev` manually.

## Linux / macOS
1. Ensure MySQL is running and reachable per your credentials.
2. Create the `inventory_management` database and apply SQL from `setup-database.sql` and `setup-reports.sql` (or import `database/inventory_management.sql`).
3. Install deps and run:
   ```bash
   npm install
   npm run dev
   ```
4. Set env vars in `.env.local` if not using defaults.

## Scripts
- `npm run dev`: start Next.js dev server
- `npm run build`: production build
- `npm run start`: start production server after build

## Database details
The app connects via `mysql2/promise` using `lib/db.ts` and these env vars:
- `MYSQL_HOST` (default `localhost`)
- `MYSQL_USER` (default `root`)
- `MYSQL_PASSWORD` (default empty)
- `MYSQL_DATABASE` (default `inventory_management`)

Note: Prisma is present but datasource is PostgreSQL and is not used by the app runtime. You can ignore Prisma unless you plan to migrate to it.

## Troubleshooting
- Port 3000 in use: stop other apps or change `PORT` when running: `PORT=3001 npm run dev` (Windows PowerShell: `$env:PORT=3001; npm run dev`).
- MySQL auth failures: verify credentials and that the DB exists; update `.env.local` accordingly.
- Missing tables: import the SQL from `setup-database.sql`, `setup-reports.sql`, or `database/inventory_management.sql`.
