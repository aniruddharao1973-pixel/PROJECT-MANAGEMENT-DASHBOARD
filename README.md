# KestrelHub — Enterprise Project Management Dashboard

**KestrelHub** is a full-stack, real-time enterprise Project Management & Document Control SaaS application built with **React**, **Tailwind CSS**, **Node.js (Express)**, **PostgreSQL**, and **Socket.io**.

It provides structured project workspaces for **Administrators**, **Tech Sales**, **Internal Departments**, and **Customer Organizations** with granular folder permissions, document version control, interactive PDF e-signatures, approval workflows, live notifications, and an automated audit trail.

---

## Screenshots

### Projects Workspace
![KestrelHub Projects Workspace](docs/screenshots/projects.png)

### Documents & List View
![KestrelHub Documents](docs/screenshots/documents.png)

### Document Viewer, E-Signature & Live Comments
![KestrelHub Document Viewer](docs/screenshots/document-viewer.png)

### Granular Folder Access Control
![KestrelHub Department Access Control](docs/screenshots/access-control.jpg)

### Enterprise Activity Log
![KestrelHub Activity Log](docs/screenshots/activity-log.png)

---

## Key Features

### 1. Role-Based Access Control (RBAC)
- **Admin & Tech Sales**: Full workspace oversight, customer & department management, project creation, folder permission governance, document review (Approve / Reject), and full Activity Log access.
- **Department Users**: Access to assigned projects, folder browsing based on department permissions, document uploads (queued for admin review), commenting, and e-signing when permitted.
- **Customer & Collaborator Users**: Dedicated client portal to view approved project deliverables, download permitted files, comment in real time, and apply digital signatures when enabled.

### 2. Email-First Authentication & Direct Onboarding
- Streamlined two-step sign-in flow: enter email to automatically detect existing accounts vs. newly provisioned accounts.
- Newly created Customer and Department accounts activate directly on first login by setting their own password securely (bcrypt-hashed, JWT-authenticated sessions).

### 3. Customers, Departments & Projects
- **Customer Directory**: Create, edit, and manage customer organizations with auto-generated Customer IDs, contact details, and linked project workspaces.
- **Departments & Teams**: Create internal departments, manage team members, and assign departments to specific projects.
- **Projects Workspace**: Search, filter by financial year, and switch between Grid and List views.

### 4. Structured Folders & Granular Access Control
- Automatic default folder seeding per project with nested subfolder support.
- Independent **Customer Access Control** and **Department Access Control** matrices per folder (`Available`, `Upload`, `View`, `Delete`, `Download`).

### 5. Document Management, Previews & Version History
- Multi-file drag-and-drop upload with file-type previews (**PDF**, **Images**, **Video**, **CSV**, **Excel**, and **inline Text Editor** with word/sentence/paragraph diff tracking).
- Full **Version History** modal with expandable change logs and chronological **Document Tracking** timelines.
- **Approval Workflow**: Department uploads enter `Pending Review` status; Admins/Tech Sales can **Approve** (publish to customer) or **Reject** directly inside the document viewer or version history.

### 6. Interactive PDF E-Signature Studio
- **Draw** (smooth high-DPI mouse/touch canvas with ink colors, stroke widths, undo, and auto-trimming) or **Type** (3 signature styles).
- Click anywhere on any PDF page to place, drag to reposition, resize with aspect-ratio lock, and apply multiple signatures with exact WYSIWYG coordinate mapping (`pdf-lib`), creating a new signed document version.
- Per-document **Signature Access** toggles for Customers and Departments.

### 7. Real-Time Auto-Sync, Comments & Notifications
- **Socket.io Auto-Sync**: Instant UI updates without page refresh across Documents, Folders, Subfolders, Projects, Customer Directory, Recycle Bins, Notifications, and Activity Log.
- **Live Document Comments**: Real-time threaded comments with typing indicators inside the document viewer.
- **Modern Notification Center**: Real-time unread badges, `All / Unread` tabs, category icons, mark-all-read, and click-to-navigate.

### 8. Enterprise Activity Log & Recycle Bin
- **Activity Log**: Tracks sign-ins, uploads, versions, signatures, approvals, rejections, deletions, restores, and organization/project/folder changes with **accurate IP address**, **browser/OS details**, and **automatic 2-month retention** (purges logs older than 2 months).
- **Recycle Bin**: Soft-delete recovery for documents and folders across Admin, Customer, Department, and Teams portals with restore and permanent delete controls.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router, Axios, Socket.io Client, `pdfjs-dist`, Lucide React, React Toastify
- **Backend**: Node.js (ESM), Express.js, PostgreSQL (`pg`), Socket.io, `pdf-lib`, Multer, JWT, Bcrypt

---

## Local Setup Guide

### Prerequisites
- **Node.js** v18+ (recommended v20+)
- **PostgreSQL** v14+
- **npm** v9+

### 1. Clone the Repository
```bash
git clone https://github.com/aniruddharao1973-pixel/PROJECT-MANAGEMENT-DASHBOARD.git
cd PROJECT-MANAGEMENT-DASHBOARD
```

### 2. Database Setup (PostgreSQL)
1. Create a PostgreSQL database (e.g., `project_management`):
   ```sql
   CREATE DATABASE project_management;
   ```
2. Run the base schema located in `backend/schema.sql`:
   ```bash
   psql -U postgres -d project_management -f backend/schema.sql
   ```

### 3. Configure Environment Variables

> **Security Note**: `.env` files are strictly ignored by `.gitignore` and must never be committed to version control.

#### Backend (`backend/.env`)
Create a file at `backend/.env` with the following variables:
```env
PORT=5000
NODE_ENV=development

# PostgreSQL Connection
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=project_management

# Authentication Secrets (use strong random strings)
JWT_SECRET=your_super_secret_jwt_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key

# Frontend URL (CORS)
FRONTEND_URL=http://localhost:5173
```

#### Frontend (`frontend/.env`)
Create a file at `frontend/.env` with the following variables:
```env
VITE_API_URL=http://localhost:5000
```

### 4. Install Dependencies & Run

#### Start the Backend Server
```bash
cd backend
npm install
npm run dev
```
The backend API and Socket.io server will start on `http://localhost:5000`.

#### Start the Frontend App
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend will be available at `http://localhost:5173`.

### 5. Production Build
```bash
cd frontend
npm run build
```

---

## Project Structure

```text
PROJECT MANAGEMENT DASHBOARD/
├── backend/
│   ├── controllers/       # Business logic (auth, admin, projects, folders, documents, notifications)
│   ├── middleware/        # JWT auth & resource authorization
│   ├── routes/            # Express API routes (including activityLogs.js)
│   ├── services/          # Folder seeder & notification services
│   ├── socket/            # Socket.io emitters & room handlers
│   ├── db.js              # PostgreSQL connection pool
│   ├── schema.sql         # Database schema
│   └── server.js          # Express + Socket.io entry point
├── frontend/
│   ├── src/
│   │   ├── api/           # Axios API hooks
│   │   ├── components/    # Reusable UI, modals, PDF viewer, signature studio, PageLoader
│   │   ├── context/       # Auth & Breadcrumb contexts
│   │   ├── layouts/       # Enterprise DashboardLayout shell
│   │   ├── pages/         # Admin, Customer, Department, Teams & Activity Log pages
│   │   └── socket/        # AutoRefreshSocket & useAutoSync hook
│   └── index.html
├── .gitignore
└── README.md
```
