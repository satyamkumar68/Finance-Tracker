# 💰 Finance Tracker

A modern personal finance dashboard built with **React**, **Recharts**, and **Tailwind CSS v4**. Track transactions, manage budgets, analyze spending, and monitor accounts — all in a sleek dark-mode UI.

![Dashboard Preview](https://img.shields.io/badge/React-19-blue?logo=react) ![Vite](https://img.shields.io/badge/Vite-7-purple?logo=vite) ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-blue?logo=tailwindcss)

---

## ✨ Features

- **📊 Dashboard** — KPI cards (balance, income, expenses, savings rate), area/bar/pie charts, recent transactions
- **💸 Transactions** — Add, edit, delete with search, sort, filter, and pagination
- **🎯 Budgets** — Create categories with limits, animated progress bars, color-coded spending alerts
- **📈 Analytics** — 12-month income vs expenses trend, category breakdown, savings over time
- **🏦 Accounts** — Manage multiple accounts, inter-account transfers, net worth tracker
- **🌍 Multi-Currency** — 12 currencies (USD, EUR, GBP, INR, JPY, CNY, AUD, CAD, BRL, KRW, CHF, AED) with locale-aware formatting
- **💾 Persistent Data** — All data saved to `localStorage` and survives page refreshes
- **📱 Responsive** — Full mobile support with adaptive navigation

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)

### Run the Project

**Option 1 — Double-click:**
```
run.bat
```

**Option 2 — Terminal:**
```bash
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🏗️ Project Structure

```
├── components/
│   ├── Icons.jsx              # SVG icon components
│   └── ui/
│       ├── Card.jsx           # Reusable card component
│       └── KPICard.jsx        # Dashboard KPI card
├── data/
│   └── seedData.js            # Demo data generators
├── state/
│   ├── financeReducer.js      # Reducer (all actions)
│   └── FinanceContext.jsx     # React Context + localStorage
├── utils/
│   └── helpers.js             # Utilities + currency list
├── views/
│   ├── DashboardView.jsx      # Dashboard with charts
│   ├── TransactionsView.jsx   # Transaction CRUD + filters
│   ├── BudgetsView.jsx        # Budget management
│   ├── AnalyticsView.jsx      # Analytics charts
│   └── AccountsView.jsx       # Accounts + transfers
├── App.jsx                    # Root with FinanceProvider
├── FinanceTracker.jsx         # Layout shell + navigation
├── index.css                  # Global styles + animations
├── index.html                 # Entry point
├── vite.config.js             # Vite + Tailwind config
└── run.bat                    # One-click launcher
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **React 19** | UI components & state management |
| **Recharts** | Charts & data visualization |
| **Tailwind CSS 4** | Utility-first styling |
| **Vite 7** | Build tool & dev server |

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

---

## 📄 License

ISC
