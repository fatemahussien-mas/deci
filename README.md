# 🛒 E-Commerce Full-Stack Application

A modern, educational full-stack e-commerce project demonstrating end-to-end web development with JavaScript across the entire stack.

---

## 📝 Project Description
This project is a fully-functional e-commerce web application featuring a client-side frontend, an Express-based API server, and a MongoDB database. It serves as an educational blueprint for learning:
- **Full-Stack Communication:** How a frontend client communicates with a backend API via REST.
- **Persistent Shopping Carts:** Guest visitor tracking using cookies and UUIDs without requiring authentication.
- **Database Architecture:** CRUD operations, schema validation, indexing, and data denormalization for invoice immutability in MongoDB using Mongoose.

### Key Features
- **Dynamic Catalog:** Browse products, view descriptions, prices, and images.
- **Persistent Cart:** Add, update quantities, or remove items from the cart. Cart state is maintained across browser restarts via cookie-stored visitor IDs.
- **Secure Checkout:** Submit order details with customer information and shipping addresses.
- **Order Immutability:** Uses data denormalization to snapshot product prices and details at checkout, protecting historical orders from future catalog modifications.

---

## 🛠 Tech Stack
The application uses JavaScript across all layers of the stack:

| Layer | Technologies | Description |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JS | Structure, style, and dynamic DOM rendering via the native Fetch API. |
| **Backend** | Node.js, Express.js | Event-driven runtime and flexible API router/middleware management. |
| **Database** | MongoDB, Mongoose | NoSQL document storage with Schema validation and object-document mapping. |
| **Supporting Libraries** | `dotenv`, `cors`, `cookie-parser`, `uuid` | Config management, Cross-Origin Resource Sharing, cookie manipulation, and UUID generation. |

---

## ⚙️ Installation

Follow these steps to set up the project locally:

### 1. Prerequisites
Ensure you have the following installed on your system:
- **Node.js** (v18 or higher)
- **MongoDB Server** (v6.0 or higher)

### 2. Clone and Install Dependencies
Navigate to the project root directory and run:
```bash
npm install
```

### 3. Configure Environment Variables
Create a file named `.env` in the root of the project:
```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
```

---

## 🚀 Run Commands

You can manage the application lifecycle using the following commands:

### Running MongoDB
Before running the application, make sure your MongoDB instance is running.

#### Option A: Running as a Windows Service (Requires Administrator PowerShell/CMD)
```powershell
# Start MongoDB service
net start MongoDB

# Check service status
Get-Service MongoDB
```

#### Option B: Manual Startup (Without Windows Service)
```powershell
& "C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe" --dbpath ".\db_data" --port 27017 --logpath ".\mongod_startup.log"
```

### Application Commands

| Command | Action | Description |
| :--- | :--- | :--- |
| `npm run seed` | Seed Database | Populates MongoDB with standard starter products. |
| `npm start` | Start Server | Launches the production-ready Express API server on the configured port. |
| `npm run dev` | Start Development | Runs the application server. |

#### Automatic Startup Script (Windows)
You can also run the pre-configured PowerShell script which automatically checks, starts the MongoDB service, and starts the server:
```powershell
.\start.ps1
```

Once running, access the storefront in your web browser at:
`http://localhost:3000`

---

## 🏗 Core Architecture & Design Decisions

### 1. Cart Persistence Flow
The application uses middleware to automatically assign a unique ID (`visitorId`) to every browser session using cookies. This allows guest users to maintain their shopping carts across page reloads and browser sessions.

```
Browser                                                  Express Server
  │                                                           │
  │─── 1. Sends HTTP Request (No cookies) ───────────────────▶│
  │                                                           │ (Visitor ID Middleware)
  │                                                           │ Generates uuid: "v_xyz123"
  │                                                           │ Set-Cookie: visitorId=v_xyz123
  │◀── 2. Sends HTTP Response ────────────────────────────────│
  │
(Cookie is stored locally in Browser jar)
  │
  │─── 3. Sends HTTP Request (Cookie: visitorId=v_xyz123) ───▶│
  │                                                           │ Reads Cookie from headers
  │                                                           │ Uses "v_xyz123" to load cart
  │◀── 4. Sends HTTP Response ────────────────────────────────│
```

### 2. Mongoose Schemas & Denormalization
- **Visitor Cart:** Carts map a unique indexed `visitorId` to an array of embedded product item documents.
- **Order Invoices:** When an order is placed, product prices and details are snapshot (denormalized) into the Order document. This ensures that changes to the product catalog do not affect historical orders.
