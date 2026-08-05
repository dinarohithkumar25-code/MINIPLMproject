# MiniPLM – REST API Documentation

This document describes the REST API endpoints available in the MiniPLM system.

---

## Authentication & Headers

All protected endpoints require a JWT Bearer Token in the `Authorization` header:

```http
Authorization: Bearer <your_jwt_token>
```

---

## 1. Authentication Endpoints (`/api/auth`)

### `POST /api/auth/login`
Authenticates a user and returns a JWT token.
- **Request Body**: `{ "username": "admin", "password": "Password123!" }`
- **Response**: `{ "token": "...", "user": { ... } }`

### `POST /api/auth/register`
Registers a new user account.
- **Request Body**: `{ "username": "...", "email": "...", "password": "...", "first_name": "...", "last_name": "...", "role_id": 2 }`

### `GET /api/auth/profile`
Retrieves current user profile.

### `PUT /api/auth/profile`
Updates current user profile.

### `PUT /api/auth/change-password`
Changes current user password.

---

## 2. Product Management Endpoints (`/api/products`)

### `GET /api/products`
Fetch products with optional search and filtering parameters (`search`, `category`, `status`, `limit`, `offset`).

### `GET /api/products/:id`
Fetch single product by ID (e.g. `/api/products/PRD-0001`) along with linked documents, BOM items, total roll-up cost, ECRs, and audit history.

### `POST /api/products` (Requires Engineer or Admin)
Create a new product.

### `PUT /api/products/:id` (Requires Engineer or Admin)
Update an existing product.

### `DELETE /api/products/:id` (Requires Engineer or Admin)
Delete a product and cascade linked records.

---

## 3. Document Management & Version Control Endpoints (`/api/documents`)

### `GET /api/documents`
List documents with optional filters (`product_id`, `file_type`, `search`).

### `GET /api/documents/:id`
Get document details and full version revision history.

### `POST /api/documents/upload` (Multipart Form-Data)
Upload new engineering file (starts at Version 1.0).

### `POST /api/documents/:id/version` (Multipart Form-Data)
Replace file version (increments to V2.0, V3.0, etc.).

### `POST /api/documents/:id/restore/:versionId`
Restore previous version content as a new latest release.

### `GET /api/documents/:id/download`
Download engineering document file.

---

## 4. Bill of Materials Endpoints (`/api/bom`)

### `GET /api/bom`
Fetch BOM components with roll-up cost totals.

### `POST /api/bom`
Add new component item to product BOM.

### `PUT /api/bom/:id`
Update BOM component.

### `DELETE /api/bom/:id`
Delete BOM component.

---

## 5. Engineering Change Requests Endpoints (`/api/ecr`)

### `GET /api/ecr`
List ECRs with status and priority filters.

### `POST /api/ecr`
Submit new ECR.

### `PUT /api/ecr/:id/review` (Requires Manager or Admin)
Review, approve, or reject an ECR with mandatory comments.

---

## 6. Dashboard & Search Endpoints

### `GET /api/dashboard/metrics`
Retrieve executive dashboard KPI stats, charts datasets, and activity feeds.

### `GET /api/logs/search?q=term`
Global search indexing Products, Documents, BOM, ECRs, and Users.

### `GET /api/reports/data?type=product|revision|document|bom|ecr|user_activity`
Fetch structured dataset for PDF and Excel export generation.
