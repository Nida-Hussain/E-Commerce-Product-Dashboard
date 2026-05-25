# E-Commerce Product Dashboard (Admin Panel)

A modern, full-stack e-commerce product management dashboard with a premium UI built with React, TypeScript, Tailwind CSS, and shadcn/ui.

## Tech Stack

**Frontend:** React 18 + Vite + TypeScript + Tailwind CSS + shadcn/ui + Recharts + TanStack Query + React Hook Form + Zod + dnd-kit + Sonner

**Backend:** Node.js + Express + TypeScript + MongoDB (Mongoose) + JWT + Multer + Cloudinary

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account (for image uploads)

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# Backend: copy and edit .env
cp backend/.env.example backend/.env

# Frontend: copy and edit .env
cp frontend/.env.example frontend/.env
```

**Backend `.env`:**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce-dashboard
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CLIENT_URL=http://localhost:5173
```

### 3. Seed Database (Optional)

```bash
cd backend
npx tsx src/seed.ts
```

This creates an admin user and 15 sample products:
- **Email:** admin@example.com
- **Password:** password123

### 4. Run Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Features

- **Authentication:** JWT-based login with HttpOnly cookies
- **Dashboard:** Stats cards, area chart (monthly products), pie chart (categories), recent products
- **Products:** Grid/table views, search, category/status filters, sorting, pagination, bulk actions
- **Product Form:** Multi-field form, drag & drop image upload (up to 8), reorder, live preview
- **Dark/Light Mode:** Theme toggle with smooth transitions
- **Responsive:** Fully responsive from mobile to desktop
- **Stock Indicators:** Green (In Stock), Yellow (Low Stock), Red (Out of Stock)

## Project Structure

```
├── backend/
│   └── src/
│       ├── config/       # DB, Cloudinary, env config
│       ├── controllers/  # Auth & Product controllers
│       ├── middleware/    # Auth, upload, error handling
│       ├── models/       # Mongoose models
│       ├── routes/       # Express routes
│       └── server.ts     # Entry point
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── layout/   # Sidebar, Navbar, AppLayout
│       │   └── ui/       # shadcn/ui components
│       ├── context/      # Auth & Theme providers
│       ├── hooks/        # React Query hooks
│       ├── lib/          # API client, utilities
│       └── pages/        # Login, Dashboard, Products, ProductForm
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/products` | List products (search, filter, sort, paginate) |
| GET | `/api/products/stats` | Dashboard statistics |
| GET | `/api/products/categories` | Get categories |
| POST | `/api/products` | Create product (with images) |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| DELETE | `/api/products/bulk` | Bulk delete |

## Notes

- Image uploads require a Cloudinary account. Without it, products can still be created without images.
- The frontend proxies `/api` requests to `localhost:5000` via Vite's dev server proxy.
- For production, build the frontend (`npm run build`) and serve it with the backend or a static host.
