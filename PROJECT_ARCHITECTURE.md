# SkillForge Lite - Project Documentation
*Version 1.0 — Architecture, Features, and Pipelines*

---

## 1. Project Overview
**SkillForge Lite** is a high-performance, minimalist Learning Management System (LMS) designed for streamlined education delivery. It provides a "zero bloat" environment focusing purely on core functionality: secure user authentication, structured course creation, student enrollment management, progress tracking, and real-time live session synchronization via Jitsi Meet.

---

## 2. Technology Stack
*   **Frontend**: React.js with Vite, styled with Tailwind CSS (Vanilla CSS & minimalist utility classes). Framer Motion is used for micro-animations and smooth transitions.
*   **Backend**: Python with FastAPI. Picked for high-performance async processing and automated API documentation (Swagger UI).
*   **Database**: SQLite/PostgreSQL managed synchronously via SQLAlchemy ORM.
*   **Authentication**: JSON Web Tokens (JWT) & bcrypt password hashing via OAuth2PasswordBearer.
*   **Live Sessions**: Direct API integration with Jitsi Meet (Open Source) for instant, secure, and free communication rooms without API key overhead.

---

## 3. Core Features & Functional Requirements

### Instructor / Super Admin Role
*   **Course Architect**: Create, edit, and sequence courses into Modules and Content Items (Lessons, Videos).
*   **Student CRM Matrix**: Bulk-admit students via CSV/Excel or manage entries manually. The system automatically creates accounts, hashes passwords, and enrolls them into specific assigned targets.
*   **Live Broadcast Scheduler**: A graphical calendar interface (react-big-calendar) where instructors define live sessions. The system automatically provisions a Jitsi Meet secure link available to enrolled students.
*   **Status Toggles**: Suspend or activate students instantly via the dashboard.

### Student Role
*   **Progress Dashboard**: View real-time aggregated metrics on course completion, watch time, and active enrollments.
*   **Course Player**: A deeply-focused video/content player with sidebar navigation showing active modules. Allows seamless progression and automated tracking of completed items.
*   **Live Session Sync**: Immediate access to `Instant Join` links for upcoming live classes provisioned by their instructors.

---

## 4. Backend Pipelines & Routing Topology

The FastAPI backend uses the `/api/v1/` prefix for all operational routes.

### Auth & User Provisioning
*   `POST /api/v1/login`: Accepts `username` and `password`. Validates credentials and returns an encrypted JWT `access_token` containing user role and email.
*   `POST /api/v1/admin/admit-student`: Takes `AdmitStudentRequest`. Triggers the user creation pipeline, hashes the temp password, creates an `Enrollment` record, and returns the transparent temporary password back to the instructor payload.
*   `POST /api/v1/admin/bulk-admit`: Takes a multipart `UploadFile` (CSV/XLSX), parsing it in-memory via Pandas to systematically trigger user creation and enrollment in batches.

### Data Hydration & Fetching
*   `GET /api/v1/student/dashboard`: Highly-aggregated endpoint that dynamically calculates completed content items versus total mandatory items locally to generate progress percentages without heavy frontend lifting.
*   `GET /api/v1/courses`: Fetches course catalogues. Differentiates logic automatically by JWT role (Instructors see their authored content, Students see published/enrolled content).

### Instant Broadcasts (Jitsi Integration)
*   `POST /api/v1/meetings`: Uses Python's `uuid` and `re` modules to sanitize the session title, generate a complex cryptographic hash, and bind it to Jitsi Meet's root DNS, yielding an instantly viable WebRTC room URL stored securely in the local database.

---

## 5. Database Architecture

The system uses SQLAlchemy ORM to manage relational integrity. Below is the strict layout of the models:

### Table: `users`
Core identity table governing both Instructors and Students.
*   `id` (Integer, PK)
*   `email` (String, Unique)
*   `phone_number` (String, Nullable)
*   `full_name` (String)
*   `hashed_password` (String)
*   `role` (String) — *e.g., 'instructor', 'student'*
*   `status` (String) — *e.g., 'Active', 'Suspended'*
*   `temp_password` (String, Nullable)

### Table: `courses`
Represents top-level learning categories.
*   `id` (Integer, PK)
*   `title` (String)
*   `description` (String)
*   `price` (Integer)
*   `image_url` (String, Nullable)
*   `is_published` (Boolean)
*   `is_finalized` (Boolean)
*   `instructor_id` (Integer, FK -> users.id)

### Table: `modules`
Structural organizers belonging to Courses.
*   `id` (Integer, PK)
*   `title` (String)
*   `order` (Integer)
*   `course_id` (Integer, FK -> courses.id)

### Table: `content_items`
Individual learning assets belonging to Modules.
*   `id` (Integer, PK)
*   `title` (String)
*   `type` (String) — *e.g., 'video', 'pdf', 'quiz'*
*   `content` (String, Nullable) — *Asset URL / CDN Link*
*   `duration` (Integer, Nullable)
*   `is_mandatory` (Boolean)
*   `order` (Integer)
*   `module_id` (Integer, FK -> modules.id)

### Table: `enrollments`
Bridge table connecting Students to Courses for access authorization.
*   `id` (Integer, PK)
*   `user_id` (Integer, FK -> users.id)
*   `course_id` (Integer, FK -> courses.id)
*   `enrolled_at` (DateTime)
*   `enrollment_type` (String)
*   `expiry_date` (DateTime, Nullable)

### Table: `lesson_progress`
Tracks granular progress of an individual Student on a specific Content Item.
*   `id` (Integer, PK)
*   `user_id` (Integer, FK -> users.id)
*   `content_item_id` (Integer, FK -> content_items.id)
*   `completed_at` (DateTime)

### Table: `meetings`
Stores scheduled synchronization sessions linked to Courses and Instructors.
*   `id` (Integer, PK)
*   `course_id` (Integer, FK -> courses.id)
*   `title` (String)
*   `agenda` (Text, Nullable)
*   `start_time` (DateTime)
*   `duration_minutes` (Integer)
*   `link` (String, Nullable) — *e.g., Jitsi Meet absolute URL*
*   `instructor_id` (Integer, FK -> users.id)
