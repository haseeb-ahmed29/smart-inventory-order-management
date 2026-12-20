# Smart Inventory & Order Management System (MERN Stack)

A full-stack **Smart Inventory & Order Management System** built with MongoDB, Express.js, React.js (Vite + Tailwind CSS), and Node.js. It features two dedicated role-based panels (**Admin Panel** and **Customer/User Panel**), a collapsible sidebar dashboard, Cloudinary image uploads, and complete **Nodemailer SMTP email integration**.

## Key Features

### Admin Panel
- **Dashboard & Analytics:** Live counts of registered users, available products, total orders, pending/completed/cancelled orders, sales revenue stats, visual status breakdown, and low-stock alerts.
- **Product Management (CRUD):** Add, view, update, delete, search, filter by category/stock, upload images via Multer + Cloudinary, and export inventory to CSV.
- **Category Management (CRUD):** Create, view, edit, and delete product categories with live product counts.
- **Order Management:** View all customer orders, filter by status tabs, inspect full order details & printable invoice, update status (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`) with automatic stock restoration and customer email notifications, and export orders to CSV.
- **User Management:** View registered users, inspect individual user details & order history, activate/deactivate accounts, and delete accounts.

### User / Customer Panel
- **Authentication & Security:** Signup with SMTP email verification link, JWT login, Forgot Password & Reset Password emails, and password change notifications.
- **Product Browsing:** Search by name, filter by category, sort by price/name, and inspect full product details.
- **Shopping Cart & Order Placement:** Add to cart, adjust quantities within stock limits, enter shipping info, place orders with automatic inventory deduction, and receive itemized confirmation emails.
- **Order History & Tracking:** View past orders, visual order progress stepper, printable receipt/invoice, and cancel `Pending` orders.
- **Profile Management:** Update name, phone, shipping address, and change password.

### SMTP Email Notifications (Nodemailer)
1. Account Verification Link on Signup
2. Verification Success Confirmation
3. Forgot Password Reset Link
4. Password Change / Reset Notification
5. Itemized Order Confirmation Email
6. Real-Time Order Status Update Email

## Tech Stack
- **Frontend:** React.js (Vite), Tailwind CSS, React Router v6, Axios, Lucide Icons, React Hot Toast
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt.js, Nodemailer, Multer, Cloudinary
- **Deployment:** Vercel (Serverless API + React SPA)

## Vercel Deployment

This repository deploys the frontend and API together from one Vercel project. Set the project's **Root Directory** to the repository root (leave it blank), keep **Include files outside the root directory** enabled, and connect the `main` branch. The root `vercel.json` installs both app dependencies, builds the Vite frontend, publishes `frontend/dist`, routes `/api/*` to the Express function in `api/index.js`, and sends other page paths to the SPA.

Add the backend values from `backend/.env` to the Vercel **Production** environment. Set `NODE_ENV=production` and `CLIENT_URL=https://smart-inventory-zeta.vercel.app`; do not add `PORT`. Production always calls the same-origin `/api`; `VITE_API_URL` is only used for local development. Never commit either `.env` file.

## Local Installation & Execution

### 1. Clone the Repository
```bash
git clone <your-github-repo-url>
cd smart-inventory-order-management
```

### 2. Backend Setup
```bash
cd backend
npm install
# Configure your credentials inside backend/.env
npm run seed   # Creates default Admin, Demo User, Categories & Sample Products
npm run dev    # Runs on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
# Verify VITE_API_URL=http://localhost:5000/api in frontend/.env
npm run dev    # Runs on http://localhost:5173
```

## Default Seeded Credentials (`npm run seed`)
- **Admin Panel:** `admin@smartinventory.com` / `Admin@123`
- **User Panel:** `user@smartinventory.com` / `User@123`
