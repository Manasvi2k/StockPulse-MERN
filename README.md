# StockPulse – Smart Inventory Management System

## Project Overview

StockPulse is a MERN stack-based web application designed to help businesses manage inventory operations, track stock movements, monitor low-stock products, organize suppliers, manage purchase orders, and review inventory reports.

The application provides a centralized dashboard for monitoring inventory information and managing day-to-day stock operations. It also implements user authentication and independent user workspaces to ensure that each user can manage their own inventory records securely.

The main objective of StockPulse is to simplify inventory management, improve stock visibility, reduce manual tracking efforts, and provide a structured way to manage inventory operations.

## Key Features

### 1. Dashboard
- Displays an overview of inventory activities.
- Provides quick access to important inventory information.
- Shows stock-related summaries.
- Helps users monitor overall inventory status.

### 2. Product Management
- Add and manage inventory products.
- Store product names, SKU information, quantities, and minimum stock levels.
- Update and maintain product details.
- Enforce unique product SKUs within each user's workspace.

### 3. Stock Management
- Record stock-in operations.
- Record stock-out operations.
- Update product quantities based on stock movements.
- Maintain inventory transaction records.
- Support inventory quantity tracking.

### 4. Low-Stock Alerts
- Identify products that reach or fall below their minimum stock levels.
- Display products that require replenishment.
- Help users monitor inventory shortages.
- Support better stock planning.

### 5. Supplier Management
- Add and manage supplier information.
- Store supplier contact details.
- Maintain supplier records.
- Enforce supplier email uniqueness within each user's workspace.

### 6. Purchase Order Management
- Create purchase orders associated with suppliers.
- Include products and quantities in purchase orders.
- Manage purchase order information and status.
- Organize inventory replenishment activities.

### 7. Inventory History
- Maintain records of stock-in and stock-out transactions.
- Track inventory movement information.
- Store related product and transaction details.
- Provide visibility into previous inventory activities.

### 8. Inventory Reports
- Display inventory-related reporting information.
- Review inventory summaries.
- Export supported inventory information to CSV.
- Help users understand current stock conditions.

### 9. User Authentication
- Support user registration and login.
- Authenticate users through JWT-based sessions.
- Hash passwords using bcrypt.
- Protect private application routes and API endpoints.
- Support secure logout functionality.

### 10. Multi-User Workspace Isolation
- Provide independent inventory workspaces for registered users.
- Associate inventory records with their respective user accounts.
- Restrict users to accessing their own products, suppliers, purchase orders, and stock movements.
- Apply user-specific database queries.
- Maintain user-level data separation.

## Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas
- Mongoose

### Authentication and Security
- JSON Web Token (JWT)
- bcrypt
- HTTP-only cookies
- CORS
- Express Rate Limit
- Request-origin protection
- Protected API routes

### Development and Testing Tools
- Visual Studio Code
- Git
- GitHub
- Postman
- Node.js testing tools
- AI-assisted development tools

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- MongoDB Atlas – Database hosting

## Application Architecture

StockPulse follows a structured client-server architecture.

**Frontend:** React provides the user interface and communicates with backend REST APIs.

**Backend:** Node.js and Express.js handle API requests, authentication, validation, and inventory business logic.

**Database:** MongoDB stores user accounts, products, suppliers, purchase orders, and stock movement records.

**Authentication:** JWT-based authentication using HTTP-only cookies protects private application operations.

**Data Isolation:** User-specific database queries ensure that inventory information remains separated between accounts.

```text
                  User
                   |
                   v
             React Frontend
                   |
                   v
             Express REST API
                   |
          Authentication Layer
                   |
                   v
             Business Logic
                   |
                   v
              Mongoose ODM
                   |
                   v
              MongoDB Atlas
```

## Database Design and Data Isolation

StockPulse uses MongoDB collections to organize inventory information.

The main data models include:

| Model | Purpose |
|---|---|
| User | Stores registered user accounts |
| Product | Stores product and stock information |
| Supplier | Stores supplier information |
| PurchaseOrder | Stores purchase order details |
| StockMovement | Maintains stock-in and stock-out history |

### User-Level Data Isolation

The application implements user-specific inventory ownership.

- Each inventory record is associated with a user account.
- Protected API routes identify the authenticated user.
- Database queries are scoped using the authenticated user's ID.
- Users cannot access inventory records belonging to other users.
- Compound unique indexes enforce product SKU uniqueness and supplier email uniqueness per user.

Existing inventory records were migrated to their respective user accounts and verified to ensure that ownership information was maintained.

## Project Structure

```text
StockPulse-MERN/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── assets/
│   │   └── ...
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── server.js
│   │   └── ...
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

## Application Screenshots

The following screenshots demonstrate the major modules and user interface of StockPulse.

### 1. Dashboard Overview

![StockPulse Dashboard](screenshots/Dashboard.png)

### 2. Product Management

![Product Management](screenshots/Products.png)

### 3. Stock Movements

![Stock Movements](screenshots/Stock_movements.png)

### 4. Supplier Management

![Supplier Management](screenshots/Suppliers.png)

### 5. Inventory History

![Inventory History](screenshots/Inventory_history.png)

### 6. Low-Stock Alerts

![Low Stock Alerts](screenshots/Low_stock_alerts.png)

### 7. Purchase Order Management

![Purchase Orders](screenshots/Purchase_orders.png)

### 8. Inventory Reports

![Inventory Reports](screenshots/Inventory_reports.png)

## Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- MongoDB Atlas account or local MongoDB instance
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

Create a `.env` file inside the `server` folder using `server/.env.example` as a reference.

Configure the required environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Use your own secure credentials and the variable names required by the application. Never upload the `.env` file to GitHub.

Start the backend:

```bash
npm start
```

The backend runs at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` folder using `client/.env.example` as a reference.

Configure the frontend API URL according to the backend configuration.

Start the frontend:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

### 4. Backend Testing

Open the server directory and run:

```bash
npm test
```

### 5. Frontend Development Build

Open the client directory and run:

```bash
npm run build
```

## API Modules

The backend provides REST API functionality for the application's inventory operations.

| Module | API Prefix |
|---|---|
| Authentication | `/api/auth` |
| Products | `/api/products` |
| Suppliers | `/api/suppliers` |
| Purchase Orders | `/api/purchase-orders` |
| Stock Management | `/api/stock` |
| Inventory History | `/api/history` |

The API endpoints are protected where authentication is required.

*Note: API prefixes should be checked against the current backend route definitions before documenting additional endpoints.*

## Authentication and Security

StockPulse implements several security mechanisms to protect user accounts and inventory data.

- JWT-based authentication.
- Password hashing using bcrypt.
- HTTP-only authentication cookies.
- Protected API routes.
- User-specific resource ownership checks.
- CORS configuration.
- Request-origin protection.
- Authentication rate limiting.
- Environment variables for sensitive configuration.
- User-scoped database queries.

These mechanisms help prevent unauthorized access and maintain separation between individual user workspaces.

## Testing and Validation

Backend API testing was performed to verify important authentication and application behaviors.

### Automated Test Results

| Test Case | Result |
|---|---|
| Backend health check and database connection | Passed |
| Unauthenticated protected API request rejection | Passed |
| Invalid registration name validation | Passed |
| Invalid login validation | Passed |
| Account endpoint without a session | Passed |

**Test Summary:**
- Total tests: 5
- Passed: 5
- Failed: 0

### Manual Verification

The following workflows were also verified:

- Existing inventory data remained available to its original user.
- A separate user account started with an independent workspace.
- A product created by one user was not visible to another user.
- User-specific inventory ownership was verified after migration.

## AI-Assisted Development – Code0

Code0, a VS Code extension, was used as an AI-assisted development tool during the development, debugging, and review of StockPulse.

The tool supported development activities involving backend implementation, authentication, database management, API security, and testing.

### Activity 1: Backend Architecture and API Development

**Task:** Develop and review the backend structure and API functionality.

**How Code0 Helped:**
- Assisted with reviewing backend code organization.
- Supported implementation and debugging of Express.js API functionality.
- Helped examine request handling and validation.
- Assisted in identifying potential backend improvements.

### Activity 2: Authentication and Security Review

**Task:** Implement and review secure user authentication.

**How Code0 Helped:**
- Assisted with JWT-based authentication implementation.
- Reviewed password hashing using bcrypt.
- Examined HTTP-only cookie-based authentication.
- Helped review protected API routes and security controls.

### Activity 3: Database Design and Multi-User Workspace Isolation

**Task:** Review database ownership and ensure that users can access only their own inventory records.

**How Code0 Helped:**
- Assisted with reviewing MongoDB models and user ownership fields.
- Examined user-specific database queries.
- Helped identify potential data-isolation issues.
- Supported review of compound unique indexes for products and suppliers.

**Independent Verification:**
- Reviewed database model changes.
- Executed the workspace migration script.
- Verified inventory ownership for separate user accounts.
- Tested that one user's newly created product was not visible to another user.

### Activity 4: API Testing and Validation

**Task:** Review backend API behavior and authentication-related test coverage.

**How Code0 Helped:**
- Assisted with reviewing API test cases.
- Examined authentication and input-validation behavior.
- Helped identify areas requiring additional automated testing.
- Supported debugging of backend issues.

**Independent Verification:**
- Executed the backend test suite.
- Verified that all five available automated tests passed.
- Reviewed the health-check and authentication test results.

### Activity 5: Deployment and Production Preparation

**Task:** Prepare the application for deployment and improve project configuration.

**How Code0 Helped:**
- Assisted with reviewing deployment configuration.
- Examined environment variable configuration.
- Supported preparation of environment example files.
- Assisted with reviewing backend security and production-readiness improvements.

**Outcome:**

Code0 served as a supplementary development assistant during implementation and review. Its suggestions were evaluated against the project source code and verified through available testing and manual application workflows.

## Current Limitations

- Automated backend testing currently covers selected authentication and health-check scenarios rather than every application module.
- Frontend automated component and integration testing can be expanded.
- Additional validation can be introduced across inventory operations.
- Reporting and analytics capabilities can be enhanced.
- More comprehensive audit logging can be introduced.
- Additional role-based permissions can be implemented.

## Future Enhancements

- Introduce comprehensive automated backend API tests.
- Add frontend component and integration testing.
- Implement barcode scanning for product identification.
- Add automated low-stock notifications.
- Improve inventory forecasting and analytics.
- Introduce advanced role-based access controls.
- Enhance downloadable reports.
- Add supplier performance analytics.
- Improve audit logging and inventory activity monitoring.

## Conclusion

StockPulse provides a centralized inventory management solution for managing products, stock movements, suppliers, purchase orders, low-stock alerts, and inventory reports.

The application demonstrates how MERN stack technologies can be used to build a practical full-stack business application with authentication, database management, REST API integration, and user-level data isolation.

The project provided practical experience in developing and deploying a full-stack application, implementing secure authentication, designing database models, testing APIs, and managing source code through Git and GitHub.

## Live Application

**Frontend:** https://stock-pulse-mern.vercel.app/

**Backend:** https://stockpulse-api-z71q.onrender.com

**GitHub Repository:** https://github.com/Manasvi2k/StockPulse-MERN

## Development Status

StockPulse is deployed and available for demonstration. Development and improvements are ongoing.
