# MiniPLM – Product Lifecycle Management System for SMEs

MiniPLM is a full-stack, enterprise-grade Product Lifecycle Management web application designed specifically for Small and Medium Enterprises (SMEs). It centralizes product data, engineering documents, Bills of Materials (BOM), automated version control, engineering change requests (ECR), system activity logging, downloadable reports, and real-time notifications with role-based access control (RBAC).

---

## Key Modules Implemented

- **Module 1 – User Authentication & RBAC**: User registration, login, logout, password hashing (bcryptjs), forgot password, change password, profile management, and RBAC roles (**Admin**, **Engineer**, **Manager**, **Viewer**).
- **Module 2 – Executive Industrial Dashboard**: KPI stat cards, Recharts data visualizations (category breakdown, ECR workflow statuses), recently uploaded documents, recently modified products, and recent audit activity feed.
- **Module 3 – Product Management**: Complete CRUD operations, auto-generated Product IDs (`PRD-0001`), category & status management ('Draft', 'In Review', 'Approved', 'Obsolete'), search/filter, and product detail view with linked documents, BOM, and ECR history.
- **Module 4 – Document Management**: Upload engineering files (PDF, DOCX, XLSX, DWG, DXF, STEP, STL, PNG, JPG), file validation, download, preview, and delete.
- **Module 5 – Automated Document Version Control**: Starts at Version 1.0; replacement creates V2.0, V3.0, etc., while preserving full revision history. Features version comparison, content restoration to new revisions, and active version marking.
- **Module 6 – Bill of Materials (BOM)**: BOM component management, part numbers, materials, quantities, units, suppliers, unit costs, automatic roll-up total product cost calculation, export to Excel (XLSX), and print view.
- **Module 7 – Engineering Change Request (ECR)**: Workflow for Engineers to submit ECRs with priority, problem description, and document attachments; Manager workflow to review, approve, reject, and add comments.
- **Module 8 – Activity Log & Audit Trail**: System-wide immutable event logging tracking user, action, module, payload details, IP address, and timestamp.
- **Module 9 – Global Search & Advanced Filters**: Top header search bar indexing across Products, Documents, BOM items, ECRs, and Users.
- **Module 10 – Reports & Export Engine**: Downloadable PDF and Excel reports for Products, Revisions, Documents, BOMs, ECRs, and User Activity.
- **Module 11 – Normalized Database Schema**: SQLite runtime database with foreign keys, indexes, and full migration scripts for PostgreSQL and MySQL.
- **Module 12 – Industrial UI/UX Design**: Modern dark theme with slate/navy/blue color palette, responsive sidebar navigation, breadcrumbs, data tables with sorting, and toast popups.
- **Module 13 – Security**: Password hashing, JWT token authentication, role guard middleware, parameterized SQL query protection, file type verification, and audit logging.
- **Module 14 – Notification System**: In-app notification bell center notifying users when products, documents, or ECRs are updated or reviewed.
- **Module 15 – Sample Data Seeder**: Pre-populated database with **20 Users, 30 Products, 100 Documents, 50 BOM items, and 20 ECRs**.
- **Module 16 – Comprehensive Deliverables**: Source code, migration scripts, installation guide, API docs, database docs, user manual, and README.

---

## Project Structure

```
new project/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── documentController.js
│   │   │   ├── bomController.js
│   │   │   ├── ecrController.js
│   │   │   ├── dashboardController.js
│   │   │   ├── logController.js
│   │   │   ├── reportController.js
│   │   │   └── notificationController.js
│   │   ├── database/
│   │   │   ├── schema.sql
│   │   │   ├── postgres_schema.sql
│   │   │   ├── mysql_schema.sql
│   │   │   └── seed.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   ├── rbacMiddleware.js
│   │   │   └── uploadMiddleware.js
│   │   ├── routes/
│   │   └── server.js
│   ├── uploads/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── docs/
│   ├── INSTALLATION.md
│   ├── DATABASE.md
│   ├── API_DOCUMENTATION.md
│   └── USER_MANUAL.md
└── README.md
```

---

## Sample Credentials

All pre-seeded user accounts use the default password: **`Password123!`**

- **Admin**: `admin` / `admin@miniplm.com`
- **Manager**: `manager_sarah` / `sarah.connor@miniplm.com`
- **Engineer**: `eng_john` / `john.doe@miniplm.com`
- **Viewer**: `viewer_tom` / `tom.hanks@miniplm.com`

---

## Quick Start

1. Start Backend Server:
   ```bash
   cd backend
   npm start
   ```
2. Start Frontend Server:
   ```bash
   cd frontend
   npm run dev
   ```
3. Open browser at `http://localhost:3000`.
