# MiniPLM – Installation & Deployment Guide

This document provides step-by-step instructions for setting up, running, and deploying MiniPLM locally or in a production server environment.

---

## Prerequisites

1. **Node.js**: Version 18.0.0 or higher (Tested with Node.js v24.19.0 LTS).
2. **Package Manager**: `npm` (included with Node.js).
3. **Database** (Optional for production):
   - **Default/Active**: SQLite3 (embedded, zero-configuration out-of-the-box).
   - **Production Alternatives**: PostgreSQL (v13+) or MySQL (v8.0+).

---

## Local Setup Instructions

### 1. Clone & Setup Backend
```bash
cd backend

# Install backend dependencies
npm install

# Run database schema migration & seed 20 Users, 30 Products, 100 Docs, 50 BOMs, 20 ECRs
npm run seed

# Start the Express backend API server (runs on http://localhost:5000)
npm start
```

### 2. Setup & Run Frontend
Open a new terminal window:
```bash
cd frontend

# Install frontend dependencies (React, Vite, Tailwind CSS, Recharts, jsPDF, SheetJS)
npm install

# Start Vite development server (runs on http://localhost:3000)
npm run dev
```

---

## Database Migration to PostgreSQL / MySQL

If deploying to a dedicated relational database server:

- **PostgreSQL**: Execute `backend/src/database/postgres_schema.sql` on your PostgreSQL database instance.
- **MySQL**: Execute `backend/src/database/mysql_schema.sql` on your MySQL instance.

---

## Environment Variables Configuration

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
NODE_ENV=production
JWT_SECRET=mini_plm_super_secret_jwt_key_2026
```

---

## Verification & Health Check

After launching the backend server, test the health check endpoint:

```bash
curl http://localhost:5000/api/health
```

Expected JSON response:
```json
{
  "status": "OK",
  "message": "MiniPLM Backend Server Active",
  "timestamp": "2026-08-05T20:30:00.000Z"
}
```
