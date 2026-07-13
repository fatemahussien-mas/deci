# 🛒 E-Commerce Full-Stack Application

> **An educational full-stack e-commerce project** designed to teach the fundamentals of web development — from the browser to the database — using JavaScript throughout the entire stack.

---

## 📑 Table of Contents

- [Project Overview](#-project-overview)
- [What You Will Learn](#-what-you-will-learn)
- [Tech Stack Deep Dive](#-tech-stack-deep-dive)
- [Database Schema Design & Architecture Decisions](#-database-schema-design--architecture-decisions)
- [Cart Persistence via Visitor Cookies](#-cart-persistence-via-visitor-cookies)
- [Understanding MongoDB CRUD Operations (Mongoose)](#-understanding-mongodb-crud-operations-mongoose)
- [Understanding HTTP Protocol](#-understanding-http-protocol)
- [Client-Side vs Server-Side: The Full Cycle](#-client-side-vs-server-side-the-full-cycle)
- [Backend Libraries In-Depth](#-backend-libraries-in-depth)
- [Project Architecture](#-project-architecture)
- [Detailed File Structure](#-detailed-file-structure)
- [API Endpoints Reference](#-api-endpoints-reference)
- [Setup & Installation](#-setup--installation)

---

## 🎯 Project Overview

This project is a **complete e-commerce web application** that allows users to:

- Browse a catalog of products
- View product details (name, price, description, image)
- Add products to a shopping cart
- Persist the cart even if the browser is closed and reopened
- Modify quantities or remove items from the cart dynamically
- Checkout by inputting customer and shipping information
- View an order confirmation screen thanking the customer

It demonstrates the **full request-response lifecycle** of a modern web application: the user interacts with a webpage (client), which sends HTTP requests to a server (backend API), which queries a database (MongoDB), processes the data, and sends a response back to be rendered in the browser.

---

## 📚 What You Will Learn

| Concept | Description |
|---|---|
| **Full-Stack Architecture** | How a frontend (client) communicates with a backend (server) through APIs |
| **RESTful API Design** | How to design HTTP endpoints following REST conventions |
| **HTTP Protocol & Cookies** | How browsers and servers exchange data using requests, responses, and session persistence |
| **MVC Pattern** | Model-View-Controller separation of concerns |
| **NoSQL Databases** | How MongoDB stores and retrieves document-based data |
| **ODM (Object-Document Mapping)** | How Mongoose maps JavaScript objects to MongoDB documents |
| **Data Denormalization** | Snapshotting dynamic catalog data (like product prices) at checkout to keep historical orders immutable |
| **Fetch API & DOM** | Making dynamic HTTP requests and rendering HTML elements on the fly |

---

## 🧱 Tech Stack Deep Dive

### Languages

- **JavaScript**: Application logic on both client and server (Browser + Node.js)
- **HTML**: Page structure and semantic markup
- **CSS**: Visual styling and layout

### Runtime & Platform

#### Node.js
**Node.js** is a JavaScript runtime environment built on Chrome's V8 engine. It allows running JavaScript directly on a computer or server, enabling networking, filesystem operations, and HTTP serving.

#### npm (Node Package Manager)
The default package manager for Node.js. It manages the installing, updating, and removing of third-party libraries (packages) listed under dependencies in `package.json`.

### Backend Framework

#### Express.js (v4.19)
A minimal, flexible web framework for Node.js. It handles routes mapping, middleware chains (CORS, JSON parsing, cookies), and requests/responses flow.

### Database & ODM

#### MongoDB
A NoSQL, document-oriented database. Instead of rows/columns, data is stored as JSON-like documents.

#### Mongoose (v8.5)
An Object-Document Mapper (ODM) that provides schema validation, model structures, and query builders for MongoDB.

### Supporting Libraries

- **dotenv**: Loads configuration values (database URI, PORT) from a private `.env` file into `process.env`.
- **cors**: Handles Cross-Origin Resource Sharing, allowing browser pages hosted on different domains to query the API.
- **cookie-parser**: Parses cookies sent in request headers and attaches them to `req.cookies`.
- **uuid**: Generates universally unique identifiers (UUIDs) for tracking guest visitors.

---

## 🗄 Database Schema Design & Architecture Decisions

In a database, data models must be carefully designed to reflect business requirements, performance needs, and data integrity constraints. Let's analyze the schemas of this application and why they were built this way.

### 1. Products Schema (`models/product.js`)

```javascript
const productSchema = new mongoose.Schema({
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    price: { type: Number, required: [true, 'Product price is required'], min: 0 },
    description: { type: String, required: [true, 'Description is required'] },
    category: { type: String, required: [true, 'Category is required'] },
    image: { type: String, required: [true, 'Image URL is required'] }
}, { timestamps: true });
```

#### Rationale:
- **`trim: true`**: Removes accidental leading/trailing whitespaces when inserting names (e.g. `" Laptop "` becomes `"Laptop"`).
- **`min: 0`**: A price can never be negative. This constraint is checked at the application layer by Mongoose before sending data to MongoDB.
- **`image` as a String**: Stores the URL link of the image. It is extremely inefficient to store binary image files directly inside MongoDB documents (limit of 16MB per document). We store the URL and host images on external CDNs or static folders.

---

### 2. Cart Schema (`models/cart.js`)

```javascript
const cartItemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: [1, 'Quantity cannot be less than 1'], default: 1 }
});

const cartSchema = new mongoose.Schema({
    visitorId: { type: String, required: true, unique: true, index: true },
    items: [cartItemSchema]
}, { timestamps: true });
```

#### Rationale:
- **`visitorId` with Index and Unique Constraints**:
  - `unique: true` ensures that a visitor has exactly one active cart.
  - `index: true` instructs MongoDB to build a index tree for this field. When querying `Cart.findOne({ visitorId })`, MongoDB finds the document in O(log N) operations instead of scanning every document in the database (O(N)).
- **Embedded Sub-documents (`items`)**:
  - The items are stored directly inside the cart document as an array of sub-documents (`cartItemSchema`). This is called **Embedding** (or nesting).
  - Since a cart usually contains few items, embedding avoids SQL-like JOIN queries. Retrieving the cart fetches all items instantly in a single query.
- **References (`ref: 'Product'`)**:
  - The `product` field stores only the `ObjectId` of the product. This keeps the cart lightweight. When rendering the cart, we call `.populate('items.product')` to join the product name, price, and image details dynamically.

---

### 3. Order / Checkout Schema (`models/order.js`)

```javascript
const orderItemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 }
});

const orderSchema = new mongoose.Schema({
    visitorId: { type: String, required: true, index: true },
    customer: {
        fullName: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true }
    },
    shippingAddress: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
        country: { type: String, required: true }
    },
    items: [orderItemSchema],
    totalAmount: { type: Number, required: true, min: 0 },
    status: { type: String, required: true, default: 'Pending', enum: ['Pending', 'Confirmed', 'Shipped', 'Delivered'] }
}, { timestamps: true });
```

#### Rationale & The Power of Data Denormalization:
- **Data Snapshotting (Denormalization)**:
  - In `orderItemSchema`, we explicitly save `name` and `price` alongside the `product` reference. Why?
  - E-commerce catalog prices change over time. If a product costs $99 today and the customer buys it, their invoice must show $99 forever. If the product price is updated to $120 next month in the catalog, a lookup query would fetch the new price, corrupting historical order history. By duplicating (snapshotting) the price and name at the exact moment of checkout, we preserve data integrity.
- **Embedded Customer & Address details**:
  - Customer information and shipping address are embedded inside the order. This makes the order document self-contained. It is a snapshot of where the package should be sent at checkout time, even if the customer updates their default profile address later.

---

## 🍪 Cart Persistence via Visitor Cookies

A common requirement for e-commerce stores is to keep shopping carts persistent for guest users who do not have accounts. We solve this using **HTTP Cookies** and **UUIDs**.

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

### Flow Walkthrough:

1. **Visitor ID Middleware**:
   In `index.js`, we define a custom Express middleware that runs on every request:
   - It reads `req.cookies.visitorId`.
   - If it does not exist, it means this is a new browser session. The server generates a unique UUID using `uuidv4()`.
   - It sets this ID in the response headers using `res.cookie('visitorId', id, { maxAge: 1 year, httpOnly: true })`.
   - The visitor ID is attached to `req.visitorId` for subsequent route handlers to use.
2. **Persistence**:
   The browser automatically stores the cookie. Every future HTTP request to the server will append this cookie in the `Cookie` request header. Even if the user closes the browser or reboots their machine, the cookie survives for up to a year, allowing the server to retrieve their specific cart document from MongoDB.

---

## 🔧 Understanding MongoDB CRUD Operations (Mongoose)

Let's dissect the core CRUD operations inside the codebase to see how they map to MongoDB actions.

### 1. Create (C)
To insert a new document, we use `.create()` or `.save()`.

* **Example 1: Creating a Product Catalog item (`productController.js`)**
  ```javascript
  const product = await Product.create(req.body);
  ```
  This instantiates a new Product document, validates it against the schema, and saves it to the database.

* **Example 2: Checkout / Placing an Order (`orderController.js`)**
  ```javascript
  const order = await Order.create({
      visitorId: req.visitorId,
      customer,
      shippingAddress,
      items: orderItems,
      totalAmount
  });
  ```
  Creates an order record in the `orders` collection, snapshotting prices and billing details.

### 2. Read (R)
Reading data relies on `.find()` (for arrays) or `.findOne()` (for single matches).

* **Example 1: Fetching all products (`productController.js`)**
  ```javascript
  const products = await Product.find({});
  ```
  Queries the database for all documents inside the `products` collection matching the filter `{}` (empty filter matches everything).

* **Example 2: Fetching the cart with Joined product info (`cartController.js`)**
  ```javascript
  const cart = await Cart.findOne({ visitorId: req.visitorId }).populate('items.product');
  ```
  Queries the `carts` collection for a document where the `visitorId` matches the visitor's cookie. `.populate('items.product')` acts as a JOIN, fetching the detailed product data for each item's product ID.

### 3. Update (U)
Updating records is done via query-and-save, or direct atomic operators.

* **Example 1: Updating quantity of an item in the cart (`cartController.js`)**
  ```javascript
  const cart = await Cart.findOne({ visitorId });
  const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);
  cart.items[itemIndex].quantity = qty;
  await cart.save();
  ```
  Here, we retrieve the cart, manipulate the embedded JavaScript array, and call `.save()`. Mongoose tracks modifications to the array and updates only the modified items in MongoDB.

* **Example 2: Adding a product to cart (`cartController.js`)**
  ```javascript
  if (itemIndex > -1) {
      cart.items[itemIndex].quantity += qty;
  } else {
      cart.items.push({ product: productId, quantity: qty });
  }
  await cart.save();
  ```
  This is a hybrid create/update operation. If the product is already in the cart, we increment the quantity (Update). Otherwise, we push a new object into the items array (Create).

### 4. Delete (D)
Deleting can mean deleting an entire document, or pulling an item out of an array.

* **Example 1: Removing an item from the cart array (`cartController.js`)**
  ```javascript
  cart.items = cart.items.filter(item => item.product.toString() !== productId);
  await cart.save();
  ```
  We delete the specific product from the embedded items array by filtering it out, then save the document.

* **Example 2: Emptying the cart after checkout (`orderController.js`)**
  ```javascript
  cart.items = [];
  await cart.save();
  ```
  Resets the array to empty, removing all items.

* **Example 3: Deleting a product from the catalog (`productController.js`)**
  ```javascript
  const product = await Product.findByIdAndDelete(req.params.id);
  ```
  Removes the product document from the database using its unique `_id`.

---

## 🌐 Understanding HTTP Protocol

### What is HTTP?
HTTP (HyperText Transfer Protocol) is the protocol defining how messages are formatted and transmitted between browser (client) and server.

HTTP follows a **request-response model**:
1. Client sends an **HTTP Request**
2. Server processes request
3. Server returns an **HTTP Response**

### Request/Response Components

* **Method**: Action to perform (`GET` to fetch, `POST` to create, `PUT` to update, `DELETE` to remove).
* **Headers**: Meta-information like `Content-Type: application/json` or `Cookie: visitorId=...`.
* **Body**: JSON data payload.
* **Status Code**: Response indicator (`200 OK`, `201 Created`, `400 Bad Request`, `404 Not Found`, `500 Server Error`).

---

## 🔄 Client-Side vs Server-Side: The Full Cycle

### The Lifecycle Flow

1. **Static Delivery**: The browser requests `/` and receives the static HTML, CSS, and Client JS.
2. **Client Fetching**: Client JavaScript triggers `fetch('/api/products')` (GET request).
3. **Routing**: Express routes the request to `productController.js`.
4. **Database Query**: Mongoose queries MongoDB for all products.
5. **JSON Return**: Express sends a `200` status response with JSON array.
6. **DOM Rendering**: Client JS loops through JSON and updates the webpage layout dynamically.

---

## 📦 Backend Libraries In-Depth

- **Express**: Creates server instance, routes, static file serving, and middleware integration.
- **Mongoose**: Controls connection, Schemas, models validation, and Query functions.
- **dotenv**: Parses configuration files and stores keys inside `process.env`.
- **cookie-parser**: Converts request headers cookie string into `req.cookies` object.

---

## 🏗 Project Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                      │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────────────┐ │
│  │index.html│  │style.css │  │ JavaScript (Fetch API)     │ │
│  │  (View)  │  │ (Styles) │  │ loadProducts(), loadCart() │ │
│  └──────────┘  └──────────┘  └────────────────────────────┘ │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP Requests/Responses & Cookies
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                     SERVER (Node.js + Express)               │
│                                                              │
│  index.js (Entry Point & Cookie Middleware)                  │
│     │                                                        │
│     ├── routes/                                              │
│     │   ├── productroutes.js  ──▶  controller/               │
│     │   ├── cartroutes.js     ──▶  productController.js      │
│     │   └── orderroutes.js    ──▶  cartController.js         │
│     │                              orderController.js        │
│     │                                    │                   │
│     │                                    ▼                   │
│     │                              models/                   │
│     │                              product.js                │
│     │                              cart.js                   │
│     │                              order.js                  │
│     │                                    │                   │
│     └── db/connect.js ─────────▶   MongoDB Database          │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Detailed File Structure

- `index.js`: Sets up Express middleware, visitor cookies, and API endpoints.
- `index.html`: Dynamic HTML layout with product lists, cart edit controls, and checkout forms.
- `style.css`: Stylesheet formatting page design, quantity items, and checkout layout.
- `seed.js`: Database seeder to inject sample items.
- `package.json`: Project manifest defining libraries like `cookie-parser` and `uuid`.
- `db/connect.js`: Exposes the database connection function.
- `models/`: Definess schemas for Products, Cart (visitor tracking), and Orders (immutable invoice copies).
- `controller/`: Handles business rules, cart array updates, database reads, and checkout snapshots.
- `routes/`: Express routers specifying HTTP method URL bindings.

---

## 📡 API Endpoints Reference

### Products API
- `GET /api/products`: Retrieve all products
- `POST /api/products`: Add product
- `PUT /api/products/:id`: Edit product
- `DELETE /api/products/:id`: Delete product

### Cart API
- `GET /api/cart`: Read active visitor cart
- `POST /api/cart`: Add product item to cart
- `PUT /api/cart/:productId`: Update quantity of item
- `DELETE /api/cart/:productId`: Remove product item from cart

### Orders API
- `POST /api/orders`: Place order (validates details, snapshots catalog prices, clears cart)

---

## 🚀 Setup & Installation

### المتطلبات الأساسية
- **Node.js** v18 أو أحدث
- **MongoDB Server 6+** (مثبّت كـ Windows Service)

---

### 1. تثبيت الحزم

```bash
npm install
```

---

### 2. تهيئة متغيرات البيئة

تأكد من وجود ملف `.env` في جذر المشروع بالمحتوى التالي:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
```

---

### 3. تشغيل MongoDB

#### الطريقة الأولى — تشغيل MongoDB Service (الأسهل، Windows)

> ⚠️ يتطلب تشغيل PowerShell/CMD **كمسؤول (Run as Administrator)**

```powershell
# بدء الخدمة
net start MongoDB

# للتحقق أنها تعمل
Get-Service MongoDB
```

أو عبر npm script (**يحتاج صلاحيات Admin**):

```bash
npm run db:start
```

#### الطريقة الثانية — تشغيل مباشر (بدون Service)

إذا لم يكن MongoDB مثبّتاً كـ Service، شغّله مباشرةً:

```powershell
# Windows — تشغيل mongod يدوياً
& "C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe" `
    --dbpath ".\db_data" `
    --port 27017 `
    --logpath ".\mongod_startup.log"
```

---

### 4. تعبئة قاعدة البيانات (Seed)

```bash
npm run seed
```

---

### 5. تشغيل السيرفير

#### الطريقة الاعتيادية

```bash
npm start
```

#### تشغيل MongoDB + السيرفير معاً (Admin فقط)

```bash
# npm script واحد يشغل DB ثم السيرفير
npm run dev
```

#### أو عبر الـ PowerShell Script

```powershell
# انقر بزر الماوس الأيمن > Run with PowerShell
.\start.ps1
```

> **ملاحظة:** يقوم `start.ps1` بـ:
> 1. التحقق من حالة MongoDB Service
> 2. تشغيله إذا كان متوقفاً
> 3. تشغيل `node index.js` تلقائياً بعده

---

### 6. فتح التطبيق

```
http://localhost:3000
```

---

### ملخص الأوامر

| الأمر | الوظيفة |
|---|---|
| `npm run db:start` | تشغيل MongoDB Service فقط (يحتاج Admin) |
| `npm run dev` | تشغيل DB + السيرفير معاً (يحتاج Admin) |
| `npm start` | تشغيل السيرفير فقط (DB يجب أن يكون شغّالاً) |
| `npm run seed` | تعبئة قاعدة البيانات بالمنتجات |
| `.\start.ps1` | PowerShell script يشغل DB ثم السيرفير |
