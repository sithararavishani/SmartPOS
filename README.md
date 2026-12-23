# SmartPOS – Business Management & POS System

![MERN Stack](https://img.shields.io/badge/Stack-MERN-green)
![License](https://img.shields.io/badge/License-MIT-blue)
![Status](https://img.shields.io/badge/Status-In%20Development-orange)

SmartPOS is a full-stack **Business Management & Point of Sale (POS) System** built with the MERN stack. It is designed for retail businesses to manage products, inventory, suppliers, purchases, sales, billing, invoices, customers, and analytics from a single platform.

---

## 📌 Features

### 🔐 Authentication & Authorization
- JWT-based Login / Register / Logout
- Role-based access control (**Admin** & **Cashier**)
- Password hashing with bcrypt

### 📊 Admin Dashboard
- Sales overview (today, weekly, monthly)
- Total products, customers, low-stock alerts
- Recent sales and quick actions

### 📦 Product & Inventory Management
- Add / Edit / Delete / View products
- Category management
- **Stock In / Stock Out** logging
- **Low Stock Alerts** (configurable minimum stock level)
- Barcode-based product search

### 🚚 Supplier & Purchase Management
- Supplier CRUD (name, contact, address)
- Purchase entry with multiple items
- Auto stock increase on purchase
- Purchase history

### 🧾 Sales & Billing Management
- Fast POS billing interface
- Search products by name or barcode
- Cart with quantity, discount, and tax
- Payment methods: **Cash / Card**
- Auto stock deduction on sale
- **Printable Invoice Generation** (PDF / browser print)

### 👥 Customer Management
- Customer CRUD
- Customer purchase history

### 📈 Reports & Analytics
- Daily / Weekly / Monthly sales reports
- **Daily Cashier Sales Summary**
- Top-selling products
- Low-stock report
- Sales charts (Recharts)

### 🔗 REST API Integration
- Clean RESTful API built with Express.js
- Frontend consumes API via Axios
- Protected routes with JWT middleware

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Tailwind CSS, Axios, React Router, Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Invoice / PDF | pdfkit, react-to-print |
| Barcode | html5-qrcode / react-barcode |
| Deployment | Vercel (Frontend), Render (Backend), MongoDB Atlas |

---

## 📁 Project Structure

```text
SmartPOS/
├── server/
│   ├── config/          # Database connection
│   ├── models/          # Mongoose schemas
│   ├── middleware/      # Auth & role middleware
│   ├── controllers/     # Business logic
│   ├── routes/          # API endpoints
│   ├── utils/           # Helper functions
│   ├── .env.example
│   ├── package.json
│   └── index.js
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       │   └── admin/
│       ├── context/
│       ├── services/
│       ├── utils/
│       ├── App.js
│       └── index.js
├── .gitignore
├── LICENSE
└── README.md
```

---

## 🚀 Setup Instructions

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
   npm start
   ```

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## ✍️ Author

**Sithara Ravishani**
