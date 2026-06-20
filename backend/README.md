# Personal Finance Tracker Backend

This is a Node.js + Express + MySQL backend for the Personal Finance Tracker website.

## Features

- Register and login with JWT authentication
- Password hashing with bcrypt
- Protected routes
- User profile update
- Change password
- Add, view, edit and delete transactions
- Budget create/update/list/delete
- Dashboard summary: total income, total expense, balance, monthly report and category-wise expense

## Setup

### 1. Install MySQL

Create the database and tables by running the SQL file:

```bash
mysql -u root -p < schema.sql
```

You can also open MySQL Workbench, create a new SQL tab, paste `schema.sql`, and run it.

### 2. Install backend packages

```bash
cd backend
npm install
```

### 3. Create `.env`

Copy `.env.example` and rename it to `.env`.

Then update your database password:

```env
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=personal_finance_tracker
JWT_SECRET=your_long_secret_key
```

### 4. Run the backend

```bash
npm run dev
```

Backend will run on:

```txt
http://localhost:5000
```

Check health:

```txt
http://localhost:5000/api/health
```

## API Routes

### Auth

```txt
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

Register body:

```json
{
  "name": "Rezwan Ahmed",
  "email": "rezwan@example.com",
  "password": "12345678",
  "phone": "01700000000"
}
```

Login body:

```json
{
  "email": "rezwan@example.com",
  "password": "12345678"
}
```

For protected routes, send the token:

```txt
Authorization: Bearer YOUR_TOKEN_HERE
```

### Transactions

```txt
GET    /api/transactions
POST   /api/transactions
PUT    /api/transactions/:id
DELETE /api/transactions/:id
```

Transaction body:

```json
{
  "transaction_date": "2026-02-22",
  "category": "Food",
  "description": "Grocery",
  "amount": 145,
  "type": "expense"
}
```

### Budgets

```txt
GET    /api/budgets?month=2026-02
POST   /api/budgets
DELETE /api/budgets/:id
```

Budget body:

```json
{
  "category": "Food",
  "amount": 300,
  "month": "2026-02"
}
```

### Dashboard

```txt
GET /api/dashboard/summary
```

### User

```txt
PUT /api/users/profile
PUT /api/users/password
```
