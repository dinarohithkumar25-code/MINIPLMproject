# MiniPLM – End-User Manual & Operational Guide

Welcome to **MiniPLM**, the centralized Product Lifecycle Management system engineered for Small and Medium Enterprises.

---

## 1. System Navigation Overview

MiniPLM features an industrial slate/blue dashboard interface with:
- **Left Navigation Sidebar**: Quick access to Dashboard, Products, Documents, BOM, Engineering Changes, Reports, Activity Logs, User Management, and Profile.
- **Top Header**: Global Search bar, In-App Notification Bell, and User Profile menu.
- **Breadcrumb Navigation**: Shows your current position within the system hierarchy.

---

## 2. Roles & Permissions Guide

MiniPLM enforces Role-Based Access Control (RBAC):

| Feature / Module | Admin | Engineer | Manager | Viewer |
| :--- | :---: | :---: | :---: | :---: |
| Executive Dashboard | Read | Read | Read | Read |
| Products | Full (CRUD) | Full (CRUD) | Read | Read |
| Document Vault | Full (CRUD) | Full (Upload/Replace) | Read | Read |
| Bill of Materials (BOM) | Full (CRUD) | Full (CRUD) | Read | Read |
| Engineering Changes (ECR) | Full (Approve) | Submit Request | Review & Approve | Read |
| Download PDF/Excel Reports | Yes | Yes | Yes | Yes |
| Activity Logs & User Management | Full | No | Activity Logs | No |

---

## 3. Product Lifecycle Management (Module 3)

1. Navigate to **Products**.
2. Click **+ Add Product** to create a new product definition.
3. Fill in Product Name, Category (Aerospace, Automotive, Electronics, etc.), Description, and Status (Draft -> In Review -> Approved -> Obsolete).
4. Click on any **Product ID** (e.g. `PRD-0001`) to open the comprehensive **Product Detail Page**, displaying all linked CAD documents, BOM component cost roll-ups, and ECR approval history.

---

## 4. Document Management & Automated Versioning (Modules 4 & 5)

1. Navigate to **Documents**.
2. Click **Upload Engineering File** to add a file (PDF, DWG, STEP, STL, DOCX, XLSX, PNG, JPG). The document starts at **Version 1.0**.
3. To update a drawing or 3D model, click **Versions** on the target document and click **Replace with New Version**. The system automatically generates **Version 2.0**, **3.0**, etc., while archiving all previous file revisions.
4. If a revision needs to be rolled back, click **Restore This Version** to make any archived revision the active latest release.

---

## 5. Bill of Materials & Sourcing (Module 6)

1. Navigate to **Bill of Materials**.
2. View component parts, materials, quantities, suppliers, unit costs, and **automatic total cost roll-up calculations**.
3. Click **Export Excel** to download formatted BOM spreadsheets or **Print BOM** for clean physical printouts.

---

## 6. Engineering Change Request Workflow (Module 7)

1. **Submission (Engineer)**: Click **Submit ECR**, choose the target product, define priority (Low, Medium, High, Critical), attach supporting drawings, and submit.
2. **Review & Approval (Manager/Admin)**: Open the ECR details, review justification, choose decision status (**Approved** / **Rejected** / **Under Review**), enter mandatory approval comments, and submit. The engineer is notified automatically.

---

## 7. Reports & Export Engine (Module 10)

1. Navigate to **Reports**.
2. Select desired report type (Product Catalog, Revision History, Document Inventory, BOM Costing, ECR Summary, or Audit Trail).
3. Click **Download Excel (.xlsx)** or **Download PDF (.pdf)** for instant download.
