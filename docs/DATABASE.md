# MiniPLM – Database Architecture & Entity Relationship Documentation

MiniPLM uses a third-normal-form (3NF) relational database schema designed for high query efficiency, data integrity, strict foreign key constraints, cascading updates/deletions, and indexing.

---

## Entity Relationship Diagram (ERD Overview)

```
[roles] 1 --- < users > 1 --- < products > 1 --- < documents > 1 --- < document_versions >
                |                |                  |
                |                |--- < bill_of_materials >
                |                |
                |----------------|--- < engineering_change_requests > 1 --- < ecr_attachments >
                |
                |--- < activity_logs >
                |
                |--- < notifications >
```

---

## Database Tables & Schema Specifications

### 1. `roles`
Stores role permissions.
- `id` (INTEGER, PK, AUTOINCREMENT)
- `name` (TEXT, UNIQUE): 'Admin', 'Engineer', 'Manager', 'Viewer'
- `description` (TEXT)

### 2. `users`
System user accounts.
- `id` (INTEGER, PK, AUTOINCREMENT)
- `username` (TEXT, UNIQUE, NOT NULL)
- `email` (TEXT, UNIQUE, NOT NULL)
- `password_hash` (TEXT, NOT NULL): Bcrypt hashed string
- `first_name` (TEXT, NOT NULL)
- `last_name` (TEXT, NOT NULL)
- `role_id` (INTEGER, FK -> roles.id, ON DELETE RESTRICT)
- `department` (TEXT)
- `created_at` (DATETIME, DEFAULT CURRENT_TIMESTAMP)
- `updated_at` (DATETIME, DEFAULT CURRENT_TIMESTAMP)

### 3. `products`
Product master records.
- `id` (TEXT, PK): Formatted ID (e.g. `PRD-0001`)
- `name` (TEXT, NOT NULL)
- `description` (TEXT)
- `category` (TEXT, NOT NULL): Aerospace, Automotive, Electronics, Robotics, Medical, Energy
- `owner_id` (INTEGER, FK -> users.id, ON DELETE CASCADE)
- `status` (TEXT): 'Draft', 'In Review', 'Approved', 'Obsolete'
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

### 4. `documents`
Engineering document vault master table.
- `id` (TEXT, PK): Formatted ID (e.g. `DOC-0001`)
- `product_id` (TEXT, FK -> products.id, ON DELETE CASCADE)
- `name` (TEXT, NOT NULL)
- `description` (TEXT)
- `file_type` (TEXT): PDF, DOCX, XLSX, DWG, DXF, STEP, STL, PNG, JPG
- `file_path` (TEXT, NOT NULL)
- `uploaded_by` (INTEGER, FK -> users.id, ON DELETE CASCADE)
- `current_version` (TEXT, DEFAULT '1.0')
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

### 5. `document_versions`
Revision history table for document version control.
- `id` (INTEGER, PK, AUTOINCREMENT)
- `document_id` (TEXT, FK -> documents.id, ON DELETE CASCADE)
- `version_number` (TEXT, NOT NULL): e.g. '1.0', '2.0', '3.0'
- `file_path` (TEXT, NOT NULL)
- `uploaded_by` (INTEGER, FK -> users.id, ON DELETE CASCADE)
- `change_description` (TEXT)
- `file_size` (INTEGER)
- `created_at` (DATETIME)

### 6. `bill_of_materials`
Component parts breakdown and cost roll-up.
- `id` (INTEGER, PK, AUTOINCREMENT)
- `bom_number` (TEXT, NOT NULL): e.g. `BOM-PRD-0001-01`
- `product_id` (TEXT, FK -> products.id, ON DELETE CASCADE)
- `part_number` (TEXT, NOT NULL)
- `part_name` (TEXT, NOT NULL)
- `material` (TEXT, NOT NULL)
- `quantity` (REAL, DEFAULT 1.0)
- `unit` (TEXT, DEFAULT 'pcs')
- `supplier` (TEXT)
- `cost` (REAL, DEFAULT 0.00)
- `created_by` (INTEGER, FK -> users.id, ON DELETE CASCADE)
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

### 7. `engineering_change_requests`
ECR approval workflow.
- `id` (TEXT, PK): Formatted ID (e.g. `ECR-0001`)
- `title` (TEXT, NOT NULL)
- `product_id` (TEXT, FK -> products.id, ON DELETE CASCADE)
- `requested_by` (INTEGER, FK -> users.id, ON DELETE CASCADE)
- `assigned_to` (INTEGER, FK -> users.id, ON DELETE SET NULL)
- `reason` (TEXT, NOT NULL)
- `priority` (TEXT): 'Low', 'Medium', 'High', 'Critical'
- `status` (TEXT): 'Pending', 'Under Review', 'Approved', 'Rejected', 'Closed'
- `comments` (TEXT)
- `reviewed_by` (INTEGER, FK -> users.id, ON DELETE SET NULL)
- `reviewed_at` (DATETIME)
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

### 8. `ecr_attachments`
ECR linked documents.
- `id` (INTEGER, PK, AUTOINCREMENT)
- `ecr_id` (TEXT, FK -> engineering_change_requests.id, ON DELETE CASCADE)
- `document_id` (TEXT, FK -> documents.id, ON DELETE CASCADE)

### 9. `activity_logs`
System-wide audit logging.
- `id` (INTEGER, PK, AUTOINCREMENT)
- `user_id` (INTEGER, FK -> users.id, ON DELETE SET NULL)
- `action` (TEXT, NOT NULL)
- `module` (TEXT, NOT NULL)
- `details` (TEXT)
- `ip_address` (TEXT)
- `timestamp` (DATETIME, DEFAULT CURRENT_TIMESTAMP)

### 10. `notifications`
In-app user notifications.
- `id` (INTEGER, PK, AUTOINCREMENT)
- `user_id` (INTEGER, FK -> users.id, ON DELETE CASCADE)
- `title` (TEXT, NOT NULL)
- `message` (TEXT, NOT NULL)
- `type` (TEXT, DEFAULT 'info')
- `is_read` (INTEGER, DEFAULT 0)
- `created_at` (DATETIME)

---

## Database Indexing Strategy

To guarantee fast query speeds even with large datasets, indexes are created on:
- `idx_users_role`: `users(role_id)`
- `idx_products_owner`: `products(owner_id)`
- `idx_products_status`: `products(status)`
- `idx_documents_product`: `documents(product_id)`
- `idx_doc_versions_doc`: `document_versions(document_id)`
- `idx_bom_product`: `bill_of_materials(product_id)`
- `idx_ecr_product`: `engineering_change_requests(product_id)`
- `idx_ecr_status`: `engineering_change_requests(status)`
- `idx_logs_user`: `activity_logs(user_id)`
- `idx_notifications_user`: `notifications(user_id)`
