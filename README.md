# SmartPOS – Business Management & POS System

![MERN Stack](https://img.shields.io/badge/Stack-MERN-green)
![License](https://img.shields.io/badge/License-MIT-blue)
![CI](https://img.shields.io/badge/CI-GitHub%20Actions-blue)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED)

SmartPOS is a production-ready full-stack **Business Management & Point of Sale (POS) System** built with the MERN stack. It is designed for retail businesses to manage products, inventory, suppliers, purchases, sales, billing, PDF invoices, customers, loyalty points, audit logs, and analytics from a single platform.

---

## 🌐 Live Links & Demo

- **Frontend Live URL:** _Add Vercel deployment URL here_
- **Backend API URL:** _Add Render deployment URL here_
- **Demo Video (60 sec):** _Add Loom / YouTube / `client/public/demo.mp4` link here_
- **Postman Collection:** [SmartPOS.postman_collection.json](SmartPOS.postman_collection.json)

### 🔑 Test Credentials (Demo)

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@smartpos.com` | `Admin1234` |
| **Cashier** | `cashier@smartpos.com` | `Cashier1234` |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
  User["Browser (React + Vite + Tailwind)"] -->|HTTPS / Axios + JWT| API["Express.js REST API"]
  API -->|Helmet + Rate Limit + Validator| Auth["JWT + Refresh Token Auth"]
  API -->|Mongoose ODM| DB[("MongoDB")]
  API -->|pdfkit| PDF["PDF Invoice Stream"]
  API -->|json2csv| CSV["CSV Export"]
  API -->|nodemailer| Email["Low Stock Email Alerts"]
```

---

## 📌 Features

- **Authentication & Security:** JWT + Refresh Tokens, role-based access control (**Admin** & **Cashier**), `helmet` security headers, `express-rate-limit` brute-force protection, `express-validator` input & password-strength validation, and bcrypt password hashing.
- **POS Billing:** Fast two-column POS terminal with autofocus barcode scanner, product search, live cart, discount/tax calculation, Cash/Card payment, automatic stock deduction, loyalty points auto-add, and printable + downloadable PDF invoices (`pdfkit`).
- **Inventory & Purchases:** Product & category CRUD, supplier management, multi-item purchase entry with automatic stock increase, `StockLog` tracking, and low-stock email alerts (`nodemailer`).
- **Customers & Sales:** Customer CRUD, purchase history, loyalty points, and role-scoped sales management.
- **Reports & Audit Logs:** Recharts analytics, daily/weekly/monthly sales reports with custom date range filtering, cashier daily summary, CSV exports (`json2csv`), and system-wide `AuditLog` tracking.
- **UI/UX:** Responsive Tailwind CSS SaaS UI with Dark/Light mode toggle and Framer Motion landing page.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), Tailwind CSS, Framer Motion, Lucide Icons, Axios, React Router, Recharts |
| Backend | Node.js, Express.js, Helmet, Express Rate Limit, Express Validator |
| Database | MongoDB, Mongoose |
| Authentication | JWT (Access + Refresh Tokens), bcryptjs |
| Exports & Alerts | pdfkit, json2csv, nodemailer |
| Testing & CI | Jest, Supertest, GitHub Actions, Docker & Docker Compose |

---

## 🚀 Setup Instructions

### Option 1: Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/SmartPOS.git
   cd SmartPOS
   ```

2. **Backend Setup**
   ```bash
   cd server
   npm install
   cp .env.example .env
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd client
   npm install
   npm run dev
   ```

### Option 2: Docker Compose (Production-Ready)

```bash
docker compose up --build -d
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`

---

## 🧪 Running Tests

```bash
cd server
npm test
```

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## ✍️ Author

**Sithara Ravishani**
