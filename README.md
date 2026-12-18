# StockPulse – Smart Inventory Management System

A MERN-stack inventory management application designed to help businesses manage products, monitor stock levels, track inventory movements, manage suppliers, and organize purchase orders through a centralized dashboard.

## 📌 Project Overview

StockPulse is a full-stack inventory management system built using MongoDB, Express.js, React.js, and Node.js.

The application helps businesses maintain accurate inventory records, monitor stock availability, identify low-stock products, and manage day-to-day inventory operations.

It also supports user authentication and separate workspaces so that each user can manage their own inventory independently.

## 🎯 Problem Statement

Managing inventory manually can lead to:

- Incorrect stock records.
- Difficulty tracking stock-in and stock-out activities.
- Delayed identification of low-stock products.
- Disorganized supplier and purchase order information.
- Limited visibility into inventory performance.

## 💡 Solution

StockPulse provides a centralized web application that simplifies inventory operations through product management, stock tracking, supplier management, purchase orders, inventory history, and reporting.

## ✨ Key Features

### 📊 Dashboard
- Centralized inventory overview.
- Quick access to important inventory information.
- Summary of stock-related activities.

### 📦 Product Management
- Add, view, update, and manage products.
- Maintain product details and SKU information.
- Track available quantities and minimum stock levels.

### 🔄 Stock Management
- Record stock-in and stock-out operations.
- Update product quantities.
- Maintain inventory movement records.

### ⚠️ Low-Stock Alerts
- Identify products that reach or fall below their minimum stock levels.
- Monitor inventory that requires replenishment.

### 🚚 Supplier Management
- Add and manage supplier information.
- Maintain supplier contact details.
- Associate suppliers with purchase orders.

### 📋 Purchase Order Management
- Create and manage purchase orders.
- Associate orders with suppliers and products.
- Track purchase order information and status.

### 📜 Inventory History
- Maintain a record of stock movements.
- View previous inventory transactions.
- Track changes in stock quantities.

### 📈 Inventory Reports
- View inventory-related reports.
- Export supported inventory data to CSV.

### 🔐 Authentication and Security
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication using HTTP-only cookies.
- Protected API endpoints.
- Authentication rate limiting and request-origin protection.

### 👥 Multi-User Workspace Isolation
- Each user has an independent inventory workspace.
- Users can access only their own products, suppliers, purchase orders, and stock movements.
- Database queries are scoped to the authenticated user.
- Compound unique indexes help enforce user-specific product SKU and supplier email uniqueness.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcrypt |
| API | REST API |
| Styling | CSS |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Development Assistance | AI-assisted development tools |

## 🏗️ System Architecture

StockPulse follows a client-server architecture.

1. **Frontend:** React provides the user interface and communicates with the backend.
2. **Backend:** Node.js and Express.js handle API requests, authentication, and business logic.
3. **Database:** MongoDB Atlas stores user accounts and inventory-related records.
4. **Authentication:** JWT-based sessions protect private application routes and API endpoints.

```text
             User
              |
              v
       React Frontend
              |
              v
       Express REST API
              |
       Authentication
              |
              v
        Mongoose ODM
              |
              v
        MongoDB Atlas
```

## 🔒 Data Security and User Isolation

The application implements user-level data separation.

- Inventory records are associated with their respective user accounts.
- Protected routes require authentication.
- Database operations use the authenticated user's ID.
- Product SKU uniqueness is enforced per user.
- Supplier email uniqueness is enforced per user.
- Existing inventory records were migrated and verified against their respective user accounts.

## 📸 Application Screenshots

The following screenshots demonstrate the main features and user interface of StockPulse.

### 1. Dashboard

![StockPulse Dashboard](screenshots/Dashboard.png)

### 2. Product Management

![StockPulse Products](screenshots/Products.png)

### 3. Stock Movements

![Stock Movements](screenshots/Stock_movements.png)

### 4. Supplier Management

![StockPulse Suppliers](screenshots/Suppliers.png)

### 5. Inventory History

![Inventory History](screenshots/Inventory_history.png)

### 6. Low-Stock Alerts

![Low Stock Alerts](screenshots/Low_stock_alerts.png)

### 7. Purchase Orders

![Purchase Orders](screenshots/Purchase_orders.png)

### 8. Inventory Reports

![Inventory Reports](screenshots/Inventory_reports.png)

## 🚀 Live Application

- **Frontend:** https://stock-pulse-mern.vercel.app/
- **Backend:** https://stockpulse-api-z71q.onrender.com
- **GitHub Repository:** https://github.com/Manasvi2k/StockPulse-MERN

## 💻 Local Installation and Setup

Follow these steps to run StockPulse on your local machine.

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Manasvi2k/StockPulse-MERN.git
cd StockPulse-MERN
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using the provided `.env.example` as a reference.

Configure the required environment variables with your own values. Do not commit your `.env` file.

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory using `client/.env.example` as a reference.

Configure the backend API URL as required.

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🧪 Testing and Verification

The backend API tests were executed successfully.

**Test results:**
- Total tests: 5
- Passed: 5
- Failed: 0

The tests cover:

- Backend health check and database connection.
- Rejection of unauthenticated protected API requests.
- Registration validation.
- Login validation.
- Authentication requirements for account endpoints.

Additional manual verification was performed for multi-user workspace isolation to confirm that users cannot view one another's inventory records.

## 📁 Project Structure

```text
StockPulse-MERN/
│
├── client/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── scripts/
│   ├── test/
│   ├── .env.example
│   └── package.json
│
├── screenshots/
│   ├── Dashboard.png
│   ├── Products.png
│   ├── Stock_movements.png
│   ├── Suppliers.png
│   ├── Inventory_history.png
│   ├── Low_stock_alerts.png
│   ├── Purchase_orders.png
│   └── Inventory_reports.png
│
└── README.md
```

## 📚 Learning Outcomes

Developing StockPulse provided practical experience in:

- Building a full-stack MERN application.
- Developing REST APIs using Node.js and Express.js.
- Designing MongoDB schemas and database relationships.
- Implementing authentication and authorization.
- Managing user-specific data and workspace isolation.
- Integrating frontend and backend applications.
- Testing backend APIs.
- Deploying applications using Vercel and Render.
- Using Git and GitHub for version control.
- Debugging and improving a real-world application.

## 🔮 Future Enhancements

- Advanced inventory analytics and visualizations.
- Automated purchase order notifications.
- Barcode scanning and product identification.
- Enhanced reporting and downloadable reports.
- Additional role-based access controls.
- More comprehensive automated testing.

## 👩‍💻 Development

StockPulse was developed as a practical full-stack project to apply software development concepts to a real-world inventory management problem.

AI-assisted development tools were used as supplementary aids during implementation, debugging, and documentation. The project was tested and verified through API tests and manual application workflows.

## 📄 License

This project is currently intended for educational and portfolio demonstration purposes.