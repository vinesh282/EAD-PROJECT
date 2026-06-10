# ExpenseTracker 💰

<p align="center">
  <strong>A full-stack personal finance management web app built with the MERN stack</strong>
</p>

<p align="center">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" /> 
  <img alt="Express" src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" /> 
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" /> 
  <img alt="NodeJS" src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" /> 
  <img alt="TailwindCSS" src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" /> 
  <img alt="JWT" src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=JSON%20web%20tokens&logoColor=white" /> 
  <img alt="License" src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" />
</p>

---

## 📋 Table of Contents

- [About The Project](#about-the-project)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Database Setup](#database-setup-mongodb-atlas)
  - [Environment Variables](#environment-variables)
  - [Installation & Running](#installation--running)
- [API Endpoints](#api-endpoints)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

---

## 📝 About The Project

ExpenseTracker is a polished, full-stack personal finance web application built with the MERN stack. It helps users track income and expenses, set budgets, manage recurring transactions, and get a clear, visual overview of their financial health.

Designed for individuals who want a simple but powerful tool to manage day-to-day finances, ExpenseTracker supports multi-currency preferences, real-time budget alerts, search and filter capabilities, Excel exporting for bookkeeping, and in-app notifications to keep users informed.

What makes ExpenseTracker useful is its combination of quick data entry, real-time visualizations (category breakdowns and trends), and automation for recurring transactions and budget monitoring. The app is optimized for responsiveness and provides a smooth UX with modern tooling like Tailwind CSS and Framer Motion.

---

## ✨ Features

- 🔐 **User Authentication**  
  JWT-based secure login and registration with bcrypt password hashing. Remember me option with localStorage/sessionStorage token management.

- 📊 **Interactive Dashboard**  
  Real-time overview of total balance, monthly income, monthly expenses, and savings rate. Recent transactions and category breakdown charts powered by Recharts.

- 💰 **Income Management**  
  Add, edit, delete, and track all income sources. Filter by date range, category, and amount. Export income data to Excel with one click.

- 💸 **Expense Management**  
  Full CRUD for expenses with category tracking. Filter and search expenses. Export to Excel. Automatic budget alert triggering on new expense entry.

- 🎯 **Budget Goals & Alerts**  
  Set monthly budget limits per expense category. Visual progress bars with color-coded status (safe/warning/exceeded). Alert banner shown across all pages when budget thresholds are hit.

- 🔄 **Recurring Transactions**  
  Mark any income or expense as recurring (daily/weekly/monthly). System automatically processes due transactions on app load. Manage all recurring transactions from a dedicated page.

- 🌍 **Multi-Currency Support**  
  Support for 9 currencies: PKR, USD, EUR, GBP, AED, SAR, INR, CAD, AUD. All amounts converted and displayed in user's preferred currency. Currency preference saved per user account.

- 🔔 **Notifications Center**  
  In-app notification bell with unread count badge. Automatic notifications for budget warnings, exceeded budgets, and recurring transaction processing. Mark as read, delete, and clear all functionality.

- 🔍 **Search & Filter Transactions**  
  Global search with Ctrl+K shortcut. Filter transactions by description, category, date range, and amount range. Sort by newest, oldest, highest, or lowest amount. Paginated results.

- 📁 **Excel Export**  
  Download income or expense data as formatted Excel files using ExcelJS. Includes all transaction details with proper column formatting.

- 👤 **User Profile Management**  
  Edit profile name and email. Change password with current password verification. Preferred currency selection. Account details display.

- 📱 **Fully Responsive**  
  Works seamlessly on desktop, tablet, and mobile devices. Collapsible sidebar with smooth Framer Motion animations.

---

## 🛠️ Tech Stack

### Frontend

| Category | Technology | Purpose |
|---|---|---|
| Frontend Library | React 18 | UI Library |
| Build Tool | Vite | Build Tool & Dev Server |
| Styling | Tailwind CSS | Utility-First Styling |
| Routing | React Router v6 | Client-Side Routing |
| HTTP Client | Axios | HTTP Client with Interceptors |
| Charts | Recharts | Charts & Data Visualization |
| Animations | Framer Motion | Animations & Transitions |
| Icons | Lucide React | Icon Library |
| Toasts | react-hot-toast | Toast Notifications |
| Dates | date-fns | Date Formatting & Utilities |

### Backend

| Category | Technology | Purpose |
|---|---|---|
| Runtime | Node.js | Runtime Environment |
| Framework | Express.js | Web Framework |
| Database | MongoDB | NoSQL Database |
| ODM | Mongoose | MongoDB ODM |
| Auth | JSON Web Token | Authentication |
| Hashing | bcryptjs | Password Hashing |
| Networking | cors | Cross-Origin Resource Sharing |
| Config | dotenv | Environment Variables |
| Excel | ExcelJS | Excel File Generation |
| Dev Tooling | nodemon | Development Auto-Restart |

---

## 📁 Project Structure
```text
expense-tracker/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── user.controller.js
│   │   ├── income.controller.js
│   │   ├── expense.controller.js
│   │   ├── dashboard.controller.js
│   │   ├── budget.controller.js
│   │   ├── recurring.controller.js
│   │   ├── notification.controller.js
│   │   └── currency.controller.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Income.js
│   │   ├── Expense.js
│   │   ├── Budget.js
│   │   ├── RecurringTransaction.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── user.routes.js
│   │   ├── income.routes.js
│   │   ├── expense.routes.js
│   │   ├── dashboard.routes.js
│   │   ├── budget.routes.js
│   │   ├── recurring.routes.js
│   │   ├── notification.routes.js
│   │   ├── currency.routes.js
│   │   └── search.routes.js
│   ├── utils/
│   │   ├── dateFilter.js
│   │   ├── currencyRates.js
│   │   ├── notificationHelper.js
│   │   └── recurringHelper.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axiosInstance.js
│   │   ├── components/
│   │   │   ├── AddTransactionModal.jsx
│   │   │   ├── BudgetAlertBanner.jsx
│   │   │   ├── CategoryBreakdown.jsx
│   │   │   ├── ChangePasswordModal.jsx
│   │   │   ├── CurrencySelector.jsx
│   │   │   ├── GlobalSearchModal.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── NotificationBell.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── RecurringModal.jsx
│   │   │   ├── SearchFilterBar.jsx
│   │   │   ├── SetBudgetModal.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── SkeletonRow.jsx
│   │   │   ├── StatsCard.jsx
│   │   │   └── TransactionItem.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── CurrencyContext.jsx
│   │   │   └── NotificationContext.jsx
│   │   ├── pages/
│   │   │   ├── BudgetPage.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ExpensePage.jsx
│   │   │   ├── IncomePage.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── NotificationsPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── RecurringPage.jsx
│   │   │   └── Signup.jsx
│   │   ├── utils/
│   │   │   └── helpers.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites ✅

Verify installations:

```bash
node --version
npm --version
git --version
```

**Required:**
- Node.js v18 or higher
- npm v9 or higher
- MongoDB Atlas account (free tier works)
- Git

---

### Database Setup (MongoDB Atlas)

#### Step 1: Create MongoDB Atlas Account
- Go to https://www.mongodb.com/cloud/atlas
- Sign up for a free account

#### Step 2: Create a New Cluster
- Click "Build a Database"
- Choose FREE tier (M0 Sandbox)
- Select your preferred cloud provider and region
- Click "Create Cluster"

#### Step 3: Create Database User
- Go to Database Access in left sidebar
- Click "Add New Database User"
- Choose Password authentication
- Set username and strong password
- Set role to "Atlas admin"
- Click "Add User"

#### Step 4: Whitelist Your IP Address
- Go to Network Access in left sidebar
- Click "Add IP Address"
- Click "Allow Access From Anywhere" (for development)  
  OR add your specific IP address
- Click "Confirm"

#### Step 5: Get Connection String
- Go to Database → Connect
- Choose "Connect your application"
- Select Driver: Node.js, Version: 5.5 or later
- Copy the connection string
- Replace `<password>` with your database user password
- Replace `<dbname>` with: `expensetracker`
- Your final string looks like:
```
mongodb+srv://username:password@cluster.mongodb.net/expensetracker
```

---

### Environment Variables

#### Backend (.env)
Create a `.env` file in the `backend` folder:

```bash
PORT=5000
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=your_super_secret_jwt_key_here
```

**Variable Explanations:**

| Variable   | Description                          | Example                    |
|------------|--------------------------------------|----------------------------|
| PORT       | Port the backend server runs on      | 5000                       |
| MONGO_URI  | MongoDB Atlas connection string      | mongodb+srv://...          |
| JWT_SECRET | Secret key for JWT token signing     | anyRandomSecureString      |

#### Frontend (.env)
Create a `.env` file in the `frontend` folder:

```bash
VITE_API_BASE_URL=http://localhost:5000
```

---

### Installation & Running

#### Step 1: Clone the repository
```bash
git clone https://github.com/yourusername/expense-tracker.git
cd expense-tracker
```

#### Step 2: Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in `backend` folder with the variables shown above.

```bash
npm run dev
```

✅ Backend running on http://localhost:5000

#### Step 3: Frontend Setup (open new terminal)
```bash
cd frontend
npm install
```

Create `.env` file in `frontend` folder with:
```bash
VITE_API_BASE_URL=http://localhost:5000
```

```bash
npm run dev
```

✅ Frontend running on http://localhost:5173

#### Step 4: Open in browser
```
http://localhost:5173
```

---

## 🔌 API Endpoints

### AUTH ROUTES (`/api/users`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | /register | No | Register new user |
| POST | /login | No | Login user |
| GET | /me | Yes | Get current user |
| PUT | /profile | Yes | Update profile |
| PUT | /password | Yes | Change password |

### INCOME ROUTES (`/api/income`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | /add | Yes | Add income |
| GET | /get | Yes | Get all incomes |
| PUT | /update/:id | Yes | Update income |
| DELETE | /delete/:id | Yes | Delete income |
| GET | /download | Yes | Export to Excel |
| GET | /overview | Yes | Income overview stats |

### EXPENSE ROUTES (`/api/expense`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | /add | Yes | Add expense |
| GET | /get | Yes | Get all expenses |
| PUT | /update/:id | Yes | Update expense |
| DELETE | /delete/:id | Yes | Delete expense |
| GET | /download | Yes | Export to Excel |
| GET | /overview | Yes | Expense overview stats |

### DASHBOARD ROUTES (`/api/dashboard`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | / | Yes | Get full dashboard data |

### BUDGET ROUTES (`/api/budget`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | /set | Yes | Set/update budget |
| GET | /get | Yes | Get all budgets |
| DELETE | /delete/:id | Yes | Delete budget |
| GET | /alerts | Yes | Get budget alerts |

### RECURRING ROUTES (`/api/recurring`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | /create | Yes | Create recurring |
| GET | /get | Yes | Get all recurring |
| PUT | /update/:id | Yes | Update recurring |
| DELETE | /delete/:id | Yes | Delete recurring |
| PATCH | /toggle/:id | Yes | Toggle active/inactive |
| POST | /process | Yes | Process due transactions |

### NOTIFICATION ROUTES (`/api/notifications`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | /get | Yes | Get all notifications |
| PATCH | /read/:id | Yes | Mark one as read |
| PATCH | /read-all | Yes | Mark all as read |
| DELETE | /delete/:id | Yes | Delete notification |
| DELETE | /clear-all | Yes | Clear all notifications |

### CURRENCY ROUTES (`/api/currency`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | /list | No | Get all currencies |
| PUT | /update | Yes | Update user currency |
| GET | /rates | No | Get exchange rates |

### SEARCH ROUTES (`/api/search`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | / | Yes | Global search |

---

## 📸 Screenshots

> 📸 Screenshots coming soon. 
> 
> To add your own: take screenshots of each page and add them to a `/screenshots` folder, then reference them here.

**Placeholder links for:**
- Dashboard
- Income Page
- Expense Page
- Budget Page
- Recurring Transactions
- Notifications
- Profile Page

---

## 🤝 Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Repository
```bash
git clone https://github.com/yourusername/expense-tracker.git
cd expense-tracker
git checkout -b feature/AmazingFeature
```

2. Commit your Changes
```bash
git commit -m 'Add some AmazingFeature'
```

3. Push to the Branch
```bash
git push origin feature/AmazingFeature
```

4. Open a Pull Request

Please follow conventional commits and add sensible unit/integration tests for any backend changes. For frontend improvements, follow existing component patterns and keep styling consistent with Tailwind utility classes.

---

## 📄 License

MIT License © 2026 Vanesh Kumar

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: the above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

---

<p align="center">
Made with ❤️ by Vanesh Kumar
<br/>
⭐ Star this repo if you found it helpful!
</p>