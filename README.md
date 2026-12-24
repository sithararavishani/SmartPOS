# SmartPOS – Business Management & POS System

![MERN Stack](https://img.shields.io/badge/Stack-MERN%20(React%20%2B%20Node)-green)
![React](https://img.shields.io/badge/React-18%20%2B%20Vite-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS%20v3-38B2AC?logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express.js-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20Refresh-000000?logo=jsonwebtokens)
![Backend Tests](https://img.shields.io/badge/Backend%20Tests-26%20passing-brightgreen)
![Frontend Tests](https://img.shields.io/badge/Frontend%20Tests-17%20passing-brightgreen)
![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088FF?logo=github-actions&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

**Next-Generation Retail Point of Sale & Business Management Platform**

SmartPOS unifies administrators, store managers, and cashiers into a streamlined, cross-platform retail ecosystem. It handles real-time POS billing, inventory and stock tracking, supplier purchases, customer loyalty, PDF invoicing, profit analytics, and system-wide audit logs with enterprise-grade security.

[Features](#-key-highlights) • [Architecture](#-system-architecture) • [Core Modules](#-core-modules) • [Tech Stack](#-technology-stack) • [Getting Started](#-getting-started) • [Testing](#-testing--quality-assurance) • [Screenshots](#-screenshots) • [Git Workflow](#-git-workflow--conventions)

---

## 🌐 Live Links & Demo

- **Frontend Live URL:** https://smart-pos-umber-psi.vercel.app
- **Backend API URL:** https://smartpos-lehn.onrender.com
- **Swagger API Docs:** https://smartpos-lehn.onrender.com/api/docs
- **Demo Video (60 sec):** _Coming soon_
- **Postman Collection:** [SmartPOS.postman_collection.json](SmartPOS.postman_collection.json)

### 🔑 Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@smartpos.com` | `Admin1234` |
| **Manager** | `manager@smartpos.com` | `Manager1234` |
| **Cashier** | `cashier@smartpos.com` | `Cashier1234` |

---

## ✨ Key Highlights

- 🧾 **Fast POS Billing Terminal:** Two-column POS with autofocus barcode scanner (`F1`), keyboard shortcuts (`F2` search, `F9` complete sale), searchable customer selector, live cart, discount/tax, loyalty points redemption, Cash/Card payment, and automatic stock deduction.
- 📦 **Real-Time Inventory & Purchases:** Product/category/supplier CRUD, multi-item purchase entry with auto stock increase, `StockLog` IN/OUT tracking, manual stock adjustment, and configurable low-stock alerts with email notifications.
- 💰 **Profit & Business Analytics:** Revenue, Cost of Goods Sold, Profit, and Margin % — overall, by product, and by category. Daily/Weekly/Monthly/Annually reports with custom date range filtering, cashier summaries, and top-selling products.
- 🧾 **Invoices & Exports:** Printable thermal (80mm) and A4 invoices, downloadable PDF invoices via `pdfkit`, and CSV exports for sales and products via `json2csv`.
- 🔐 **Enterprise Security & RBAC:** JWT access + refresh tokens, role-based access control (**Admin / Manager / Cashier**), Helmet security headers, rate limiting, input validation, and bcrypt password hashing.
- 📋 **Audit Logs & Settings:** System-wide audit trail (who did what), configurable default tax rate and currency.
- 🎨 **Modern SaaS UI:** Responsive Tailwind CSS interface with Dark/Light mode, Framer Motion landing page, skeleton loaders, and toast notifications.

---

## 🏗️ System Architecture

```mermaid
flowchart TB
  subgraph Client["Client Applications"]
    Web["Web Dashboard<br/>(React 18 + Vite + Tailwind v3)"]
  end
  subgraph Backend["Core Backend (Node.js + Express)"]
    API["REST API + JWT Security Gateway<br/>(Helmet · Rate Limit · Validator)"]
    Models["Mongoose ODM Models"]
    Services["Business Logic Layer<br/>(Controllers)"]
    Utils["Utils: PDF · CSV · Email · Audit"]
  end
  subgraph Data["Data & External Services"]
    DB[("MongoDB Atlas")]
    SMTP["Nodemailer SMTP<br/>(Low Stock Alerts)"]
  end
  Web -->|HTTPS / Axios + JWT| API
  API --> Services
  Services --> Models
  Models --> DB
  Services --> Utils
  Utils --> SMTP
  Services -->|pdfkit| PDF["PDF Invoice Stream"]
  Services -->|json2csv| CSV["CSV Export"]
  Services -->|AuditLog| Audit[("Audit Collection")]
```

---

## 🧩 Core Modules

| Module | Description | Primary Users |
|---|---|---|
| 🛒 **POS Billing** | Barcode scan, product search, searchable customer selector, live cart, discount/tax, loyalty redemption, Cash/Card payment, invoice generation | Cashier, Manager, Admin |
| 📦 **Inventory Management** | Products, categories, SKU/barcode, stock levels, min-stock thresholds, manual stock adjustment, `StockLog` | Admin, Manager |
| 🚚 **Supplier & Purchases** | Supplier directory, multi-item purchase orders, auto stock increase, purchase history | Admin, Manager |
| 👥 **Customer Management** | Customer profiles, purchase history, loyalty points auto-add & redemption | Admin, Manager, Cashier |
| 🧾 **Sales & Invoicing** | Sales history, refund/cancel with stock restore, printable thermal/A4 invoice, PDF download | Admin, Manager, Cashier |
| 📈 **Reports & Analytics** | Sales trend, profit & margin, profit by product/category, cashier summary, top products, low stock, CSV export | Admin, Manager |
| 🔍 **Audit & Settings** | System audit logs (who did what), default tax rate & currency settings | Admin |
| 🔐 **Auth & RBAC** | JWT + Refresh Tokens, role-based access control, rate limiting, password policy | All Roles |

---

## 🛠️ Technology Stack

### Frontend
- **React 18 + Vite** — fast SPA
- **Tailwind CSS v3** — responsive SaaS UI + Dark/Light mode
- **React Router v6** — protected & role-based routes
- **Axios** — API client with JWT interceptor + auto refresh
- **Recharts** — analytics charts
- **Framer Motion** — landing page animations
- **Lucide React** — icons
- **react-hot-toast** — notifications

### Backend
- **Node.js + Express.js**
- **Mongoose ODM** — MongoDB schemas & relations
- **JWT (Access + Refresh Tokens) + bcryptjs**
- **Helmet, express-rate-limit, express-validator**
- **pdfkit** (PDF invoices), **json2csv** (CSV exports), **nodemailer** (email alerts)
- **Swagger UI** (`/api/docs`)

### Database & Infrastructure
- **MongoDB Atlas** (production) + dedicated test database for tests
- **Docker + docker-compose** (`mongo`, `server`, `client`)
- **GitHub Actions CI** — backend tests + frontend build on push/PR

---

## 📁 Repository Structure

```text
SmartPOS/
├── .github/
│   └── workflows/
│       └── ci.yml                      # GitHub Actions CI (backend tests + frontend build)
├── server/
│   ├── config/
│   │   ├── db.js                       # MongoDB connection
│   │   └── swagger.js                  # Swagger API docs config
│   ├── models/                         # Mongoose schemas
│   │   ├── User.js, Category.js, Product.js, Supplier.js
│   │   ├── Purchase.js, StockLog.js, Customer.js, Sale.js
│   │   └── AuditLog.js, Setting.js
│   ├── middleware/
│   │   ├── authMiddleware.js           # protect, adminOnly, allowRoles
│   │   └── validateMiddleware.js       # express-validator rules
│   ├── controllers/                    # Business logic per module
│   ├── routes/                         # REST endpoints
│   ├── utils/
│   │   ├── generateToken.js            # JWT + refresh token
│   │   ├── logAudit.js                 # Audit helper
│   │   ├── sendLowStockEmail.js        # Nodemailer alert
│   │   └── backupDb.js                 # MongoDB backup script
│   ├── tests/                          # Jest + Supertest (7 suites, 26 tests)
│   ├── Dockerfile
│   ├── .env.example
│   └── index.js
├── client/
│   ├── public/
│   │   └── screenshots/                # README screenshots
│   ├── src/
│   │   ├── components/                 # Navbar, Sidebar, Layout, RoleRoute, ProtectedRoute, Pagination
│   │   ├── pages/                      # Landing, Login, Register, Dashboard, POS, Products, Categories,
│   │   │                               # Suppliers, Purchases, Customers, Sales, Reports, Invoice, Settings, AuditLogs
│   │   ├── context/                    # AuthContext, CartContext
│   │   ├── services/                   # api.js (Axios + interceptors)
│   │   ├── utils/                      # useDebounce
│   │   ├── __tests__/                  # Vitest + RTL (8 files, 17 tests)
│   │   └── test/setup.js
│   ├── Dockerfile
│   ├── vite.config.js
│   └── package.json
├── docker-compose.yml
├── SmartPOS.postman_collection.json
├── LICENSE
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended) & npm
- MongoDB Atlas account (or local MongoDB)
- Git
- (Optional) Docker Desktop for containerized setup

### 1. Clone the Repository
```bash
git clone https://github.com/sithararavishani/SmartPOS.git
cd SmartPOS
```

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
```

Configure `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>/smartpos?retryWrites=true&w=majority
MONGO_URI_TEST=mongodb+srv://<user>:<pass>@<cluster>/smartpos_test?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key
NODE_ENV=development
CLIENT_URL=http://localhost:5174
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
ALERT_EMAIL_TO=admin@smartpos.com
```

Run the API:
```bash
npm run dev
```
- API: `http://localhost:5000`
- Swagger Docs: `http://localhost:5000/api/docs`

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
- Web Dashboard: `http://localhost:5174`

### 4. Docker Compose (Optional)
```bash
docker compose up --build -d
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`

---

## 🧪 Testing & Quality Assurance

| Component | Framework | Command | Result |
|---|---|---|---|
| Backend API | Jest + Supertest | `cd server && npm test` | ✅ 26 passed (7 suites) |
| Frontend Web | Vitest + RTL | `cd client && npm test` | ✅ 17 passed (8 files) |
| Coverage (Backend) | Jest Coverage | `cd server && npm run test:coverage` | ~67% statements |
| Coverage (Frontend) | Vitest Coverage | `cd client && npm run test:coverage` | Run to generate |

### Coverage Highlights (Backend)
| Layer | Coverage |
|---|---|
| Models | 97.4% |
| Routes | 100% |
| Middleware | 93.7% |
| Controllers | 55.1% |
| **Overall** | **67.3%** |

---

## ⚙️ CI/CD Automation

Continuous Integration is orchestrated with **GitHub Actions** (`.github/workflows/ci.yml`). On every push and pull request:
- **Backend Job:** Installs dependencies and runs Jest + Supertest against a MongoDB service container.
- **Frontend Job:** Installs dependencies and validates the production build (`npm run build`).

---

## 🌿 Git Workflow & Conventions

### Branch Naming Patterns
| Scope | Pattern | Example |
|---|---|---|
| Core Backend | `feature/backend-*` | `feature/backend-reports` |
| POS & Sales | `feature/pos-*` | `feature/pos-barcode-scan` |
| Inventory | `feature/inventory-*` | `feature/inventory-low-stock` |
| Frontend UI | `feature/ui-*` | `feature/ui-dark-mode` |
| Bug Fixes | `fix/*` | `fix/auth-refresh-token` |

### Commit Message Standard
Follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat: add profit & margin report endpoints`
- `fix: resolve CORS origin for Vite dev port 5174`
- `docs: update README architecture and testing sections`
- `test: add Jest tests for sale refund flow`

### Branching Model
```text
main → Stable / Production-ready
└── dev → Integration branch
    └── developer-1 → Active development
```

---

## 👥 Roles & Permissions Matrix

| Feature / Action | Admin | Manager | Cashier |
|---|---|---|---|
| Dashboard (full stats + profit) | ✅ | ✅ | ❌ (own summary) |
| POS Billing | ✅ | ✅ | ✅ |
| Products (view / create / update / delete) | ✅ | ✅ | ❌ |
| Categories / Suppliers / Purchases | ✅ | ✅ | ❌ |
| Stock Adjustment | ✅ | ✅ | ❌ |
| Customers (view / add / edit) | ✅ | ✅ | ✅ |
| Customers (delete) | ✅ | ❌ | ❌ |
| Sales (view all) | ✅ | ✅ | ❌ (own only) |
| Sales Refund / Cancel | ✅ | ✅ | ❌ |
| Reports & Profit Analytics | ✅ | ✅ | ❌ |
| Settings (tax, currency) | ✅ | ✅ | ❌ |
| Audit Logs | ✅ | ❌ | ❌ |
| Swagger API Docs | ✅ | ✅ | ❌ |

---

## 📸 Screenshots

| Admin Dashboard | Manager Dashboard |
|---|---|
| ![Admin Dashboard](client/public/screenshots/dashboard-admin.png) | ![Manager Dashboard](client/public/screenshots/dashboard-manager.png) |

| POS Billing (Cashier) | Reports & Analytics |
|---|---|
| ![POS Billing](client/public/screenshots/pos-cashier.jpg) | ![Reports](client/public/screenshots/reports.jpg) |

---

## 🗺️ Roadmap

- [x] Authentication, roles & refresh tokens
- [x] Product, category, supplier, purchase, customer management
- [x] POS billing, invoice, refund
- [x] Reports, profit analytics, CSV export, PDF invoice
- [x] Low stock email alerts
- [x] Audit logs, settings, loyalty points
- [x] Dark mode, barcode scan, keyboard shortcuts
- [x] Swagger docs, MongoDB backup
- [x] Jest + Supertest backend tests (26)
- [x] Vitest + RTL frontend tests (17)
- [x] GitHub Actions CI
- [x] Docker + docker-compose
- [ ] Deploy backend (Render) & frontend (Vercel)
- [ ] Add live links & demo video

---

## 📄 License

This project is licensed under the **MIT License** – see the [LICENSE](LICENSE) file for details.

## ✍️ Author

**Sithara Ravishani**
- GitHub: [@sithararavishani](https://github.com/sithararavishani)
