# QAU Food Hub – University Food Ordering System

QAU Food Hub is a web-based food ordering system designed to simplify food ordering within a university campus. It provides students with a convenient way to explore campus food outlets, view available food items, add products to a cart, and place orders for pickup.

The system also provides dedicated dashboards for vendors and administrators to manage food products, orders, campus food outlets, and users.

---

## 1. Project Overview

Traditional food ordering at university cafeterias and food huts can involve waiting in queues and manually placing orders. QAU Food Hub aims to make this process more convenient through a centralized online platform.

The system connects three main types of users:

- **Students:** Browse food outlets, explore products, manage their cart, and place and track orders.
- **Vendors:** Manage their assigned food hut, products, product availability, and incoming orders.
- **Administrators:** Manage food huts, vendors, products, and orders through an administrative dashboard.

The application uses a centralized MongoDB database to store users, food outlets, products, carts, and orders.

## 2. Main Features

### Student Features
- Student registration and login.
- Browse available food huts.
- Explore food products and categories.
- View product details and prices.
- Add products to the shopping cart.
- Update product quantities.
- Remove individual cart items or clear the cart.
- Place food orders.
- View previously placed orders.
- Track order status.
- Cancel eligible orders.
- Secure access to student-specific functionality.

### Vendor Features
- Vendor login and authentication.
- Access a vendor dashboard.
- View the vendor's assigned food hut.
- View and manage products.
- Add new food products.
- Update existing product information.
- Delete products.
- Change product availability.
- View incoming orders.
- Update order statuses.

### Administrator Features
- Administrator login and authentication.
- View an administrative overview.
- Create, view, update, and delete food huts.
- Create and manage vendor accounts.
- Activate or deactivate vendors.
- Manage food products.
- Update product availability.
- View and manage orders.
- Update order statuses.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Web page structure |
| CSS3 | Styling and layout |
| JavaScript | Frontend functionality and API communication |
| Tailwind CSS | Responsive user interface styling |
| Node.js | Backend JavaScript runtime |
| Express.js | Server and REST API development |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| Express Session | User session management |
| Connect Mongo | MongoDB session storage |
| bcryptjs | Password hashing |
| dotenv | Environment variable management |
| Nodemon | Automatic server restarting during development |
| Git and GitHub | Version control and collaboration |

## 4. Project Architecture

The backend follows the **Model–View–Controller (MVC)** architectural pattern.

- **Models:** Define database schemas and interact with MongoDB.
- **Views:** HTML pages located in the `public` directory.
- **Controllers:** Handle application logic and process incoming requests.
- **Routes:** Define API endpoints and connect requests to controllers.
- **Middleware:** Protect routes and verify user authorization.
- **Config:** Contains database configuration and sample seed data.

## 5. Project Folder Structure

```text
food-ordering-system-srs/
│
├── config/
│   ├── db.js
│   └── seedData.js
│
├── controllers/
│   ├── authController.js
│   ├── catalogController.js
│   ├── cartController.js
│   ├── orderController.js
│   ├── vendorController.js
│   └── adminController.js
│
├── middleware/
│   ├── studentAuth.js
│   ├── vendorAuth.js
│   └── adminAuth.js
│
├── models/
│   ├── User.js
│   ├── Hut.js
│   ├── Product.js
│   ├── Cart.js
│   ├── Order.js
│   └── Counter.js
│
├── routes/
│   ├── authRoutes.js
│   ├── catalogRoutes.js
│   ├── cartRoutes.js
│   ├── orderRoutes.js
│   ├── vendorRoutes.js
│   └── adminRoutes.js
│
├── public/
│   ├── index.html
│   ├── about.html
│   ├── explore.html
│   ├── huts.html
│   ├── login.html
│   ├── signup.html
│   ├── cart.html
│   ├── checkout.html
│   ├── orders.html
│   ├── admin.html
│   ├── vendor.html
│   ├── style.css
│   ├── app.js
│   ├── data.js
│   ├── admin.js
│   └── vendor.js
│
├── Documentation/
│   ├── 01-Project-Planning/
│   ├── 02-Software Requirements Specification (SRS)/
│   ├── 03-Diagrams/
│   └── README.md
│
├── createAdmin.js
├── createVendor.js
├── seed.js
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## 6. Database Models

The application uses MongoDB with Mongoose schemas.

| Model | Description |
|---|---|
| User | Stores student, vendor, and administrator accounts. |
| Hut | Stores campus food hut information and vendor assignments. |
| Product | Stores food product information, prices, categories, and availability. |
| Cart | Stores each student's shopping cart and its items. |
| Order | Stores order details, purchased items, customer information, and order status. |
| Counter | Supports sequential order-number generation. |

### User Roles

The User model supports three roles:

- `student`
- `vendor`
- `admin`

Each role has access to its own protected functionality.

## 7. Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB server
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/msaadtx/food-ordering-system-srs.git
```

### Step 2: Open the Project Directory

```bash
cd food-ordering-system-srs
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project's root directory.

Add the following configuration:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
SESSION_SECRET=your_long_random_secret
```

Replace `your_mongodb_connection_string` with your actual MongoDB connection string.

Replace `your_long_random_secret` with a strong, private session secret.

**Important:** Never upload your `.env` file or expose your database credentials and session secret on GitHub.

### Step 5: Seed the Database

Run:

```bash
node seed.js
```

This inserts the initial food huts and sample food products into MongoDB. Existing records are preserved by the seed operation.

### Step 6: Create an Administrator Account

Run:

```bash
node createAdmin.js
```

Follow the terminal prompts to enter the administrator's name, ID, email, and password.

### Step 7: Create Vendor Accounts

Run:

```bash
node createVendor.js
```

Select an available food hut and enter the vendor's account information.

A vendor account is associated with one food hut.

### Step 8: Start the Application

For development:

```bash
npm run dev
```

Alternatively:

```bash
npm start
```

The server will run at:

```text
http://localhost:3000
```

Open the application in your browser:

```text
http://localhost:3000/index.html
```

Other pages can be accessed through their corresponding HTML paths, such as `/login.html` and `/signup.html`.

## 8. API Routes

The backend exposes REST API endpoints for authentication, product catalogs, shopping carts, orders, vendors, and administrators.

### Authentication Routes

Base URL: `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Register a student |
| POST | `/login` | Log in |
| GET | `/me` | Get the current user |
| POST | `/logout` | Log out |

### Catalog Routes

Base URL: `/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/products` | Retrieve products |
| GET | `/huts` | Retrieve food huts |

### Student Cart Routes

Base URL: `/api/cart`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Get the student's cart |
| POST | `/items` | Add an item |
| PATCH | `/items/:productId` | Update item quantity |
| DELETE | `/items/:productId` | Remove an item |
| DELETE | `/` | Clear the cart |

### Student Order Routes

Base URL: `/api/orders`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Retrieve student orders |
| POST | `/` | Place orders |
| PATCH | `/:id/cancel` | Cancel an order |

### Vendor Routes

Base URL: `/api/vendor`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/me` | Get vendor dashboard information |
| GET | `/orders` | Retrieve vendor orders |
| PATCH | `/orders/:id/status` | Update order status |
| GET | `/products` | Retrieve vendor products |
| POST | `/products` | Add a product |
| PUT | `/products/:id` | Update a product |
| PATCH | `/products/:id/availability` | Change product availability |
| DELETE | `/products/:id` | Delete a product |

### Administrator Routes

Base URL: `/api/admin`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/overview` | Retrieve administrative overview |
| GET | `/huts` | Retrieve food huts |
| POST | `/huts` | Create a food hut |
| PUT | `/huts/:id` | Update a food hut |
| DELETE | `/huts/:id` | Delete a food hut |
| GET | `/vendors` | Retrieve vendors |
| POST | `/vendors` | Create a vendor |
| PUT | `/vendors/:id` | Update a vendor |
| PATCH | `/vendors/:id/active` | Activate or deactivate a vendor |
| DELETE | `/vendors/:id` | Delete a vendor |
| GET | `/products` | Retrieve products |
| POST | `/products` | Create a product |
| PUT | `/products/:id` | Update a product |
| PATCH | `/products/:id/availability` | Change product availability |
| DELETE | `/products/:id` | Delete a product |
| GET | `/orders` | Retrieve orders |
| PATCH | `/orders/:id/status` | Update an order |

**Note:** Cart and student order routes require student authentication. Vendor and administrator routes require their respective role-based authentication middleware.

## 9. Order Management

The system supports an order-status workflow.

The available order statuses are:

1. Pending
2. Accepted
3. Preparing
4. Ready for Pickup
5. Completed
6. Rejected
7. Cancelled

Students can view their orders, while vendors and administrators can manage order statuses according to their permissions.

A student checkout can generate separate orders for different food huts.

## 10. Security and Access Control

The application includes:

- Password hashing using bcryptjs.
- Session-based authentication.
- MongoDB-backed session storage.
- Role-based route protection.
- Separate authentication middleware for students, vendors, and administrators.
- HTTP-only session cookies.
- Environment variables for sensitive configuration.

## 11. Project Documentation

The `Documentation/` directory contains the software engineering documentation and design materials.

It includes:

- Project planning and team task allocation.
- Project timeline and workflow.
- Software Requirements Specification (SRS).
- Background and problem statement.
- Project scope and technological review.
- Functional and non-functional requirements.
- System constraints and assumptions.
- Use-case descriptions.
- Testing documentation.
- Use-case diagrams.
- Class diagrams.
- Data Flow Diagrams (DFDs).
- Sequence diagrams.
- Activity diagrams.

## 12. Running and Development Notes

- Ensure MongoDB is running and accessible before starting the application.
- Configure the `.env` file before running the server or database scripts.
- Run the seed script before creating vendor accounts because vendors must be assigned to existing food huts.
- Use separate student, vendor, and administrator accounts to test role-specific functionality.
- Use `npm run dev` during development for automatic server restarting.
- Do not commit private credentials, database connection strings, or other secrets.

## 13. Team Project

**Project Name:** QAU Food Hub – University Food Ordering System

**Course:** Software Engineering

**Repository:** [Food Ordering System – GitHub](https://github.com/msaadtx/food-ordering-system-srs)

---

*QAU Food Hub is an academic software engineering project developed to demonstrate web application development, database management, MVC architecture, REST API design, authentication, authorization, and CRUD operations in a university food-ordering environment.*
