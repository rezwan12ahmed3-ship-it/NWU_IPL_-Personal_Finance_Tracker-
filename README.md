# NWU_IPL_-Personal_Finance_Tracker-

A full-stack Personal Finance Tracker website designed to help users manage income, expenses, budgets, transactions, and financial summaries in one place.

The project includes a frontend user interface and a backend API built with Node.js, Express, and MySQL.

## Features

* User registration and login
* JWT-based authentication
* Password hashing using bcrypt
* Protected user routes
* Dashboard summary
* Add, view, edit, and delete transactions
* Track income and expenses
* Manage monthly budgets
* Category-wise expense tracking
* User profile update
* Change password
* MySQL database integration

## Technologies Used

### Frontend

* HTML
* CSS
* JavaScript

### Backend

* Node.js
* Express.js
* MySQL
* JWT
* bcryptjs
* dotenv
* cors
* helmet
* nodemon

## Project Structure

personal-finance-tracker-fullstack
│
├── backend
│   ├── src
│   │   ├── config
│   │   ├── controllers
│   │   ├── middleware
│   │   ├── routes
│   │   ├── utils
│   │   └── server.js
│   │
│   ├── .env.example
│   ├── package.json
│   ├── schema.sql
│   └── README.md
│
├── frontend
│   └── index.html
│
└── README.md


API Routes

Authentication


POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me

Transactions


GET    /api/transactions
POST   /api/transactions
PUT    /api/transactions/:id
DELETE /api/transactions/:id


Budgets

GET    /api/budgets
POST   /api/budgets
DELETE /api/budgets/:id


Dashboard


GET /api/dashboard/summary


User


PUT /api/users/profile
PUT /api/users/password


Sample Register Request
json
{
  "name": "Rezwan Ahmed",
  "email": "rezwan@example.com",
  "password": "12345678",
  "phone": "01700000000"
}


Sample Login Request

json
{
  "email": "rezwan@example.com",
  "password": "12345678"
}

Sample Transaction Request

json
{
  "transaction_date": "2026-02-22",
  "category": "Food",
  "description": "Grocery",
  "amount": 145,
  "type": "expense"
}


Sample Budget Request

{
  "category": "Food",
  "amount": 300,
  "month": "2026-02"
}


How to Use

1. Register a new account.
2. Login using your email and password.
3. Add income and expense records.
4. View dashboard summary.
5. Manage transactions.
6. Set monthly budgets.
7. Track spending by category.

Future Improvements

* Add charts and advanced reports
* Add export to PDF or Excel
* Add email verification
* Add forgot password feature
* Add mobile responsive improvements
* Add live deployment with online MySQL database

Author

Rezwan Ahmed

License

This project is for educational purposes.
