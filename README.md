# Personal Finance Tracker — Working Full-Stack Website

This version connects the Figma-based frontend with the Node.js + Express + MySQL backend.

## What works

- Register new user
- Login with JWT token
- Protected dashboard
- Dashboard totals from database
- Add, view, edit amount, delete transactions
- Search transactions
- Add and delete budgets
- Budget spent/remaining/status from database
- Profile update
- Change password
- Logout

## Run the project

### 1. Create MySQL database

```bash
cd backend
mysql -u root -p < schema.sql
```

### 2. Install backend packages

```bash
npm install
```

### 3. Create environment file

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Then edit `.env` and add your MySQL password:

```env
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=personal_finance_tracker
JWT_SECRET=your_long_secret_key
```

### 4. Start the website

```bash
npm run dev
```

Open this in your browser:

```txt
http://localhost:5000
```

The frontend is served from the backend, so you do not need Live Server.

## API health check

```txt
http://localhost:5000/api/health
```

If it says database connected, the project is ready.
