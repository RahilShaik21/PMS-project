# Prescription Management System (PMS)

A full-stack Prescription Management System built with React, Spring Boot, and MySQL, featuring role-based access, prescription lifecycle management, version history, and audit logging.

> **Local Application Notice:** This application is configured to run locally (`localhost`) for development and academic demonstration. It is not deployed to a public cloud server.

---

## Documentation & Visual Outputs

- [Project Report](docs/PMS_Project_Report.docx)
- [Project Presentation](docs/PMS_Project_Presentation.pptx)
- UI, build, and API verification captures are stored in [`report-screenshots/`](report-screenshots/).

---

## Problem Statement & Proposed Solution

### Problem Statement
Paper-based prescriptions and mutable clinical database rows introduce critical safety and traceability gaps: illegible instructions, undocumented dosage modifications that erase prior therapy history, and weak access boundaries that expose prescribing controls or patient records to unauthorized users.

### Proposed Solution
PMS enforces a state-driven clinical workflow with strict server-side authorization:
- **Controlled Lifecycle State Machine:** Prescriptions move strictly through `DRAFT`, `FINALIZED`, and `CANCELLED` states.
- **Non-Destructive Version Snapshots:** Finalized prescriptions are never overwritten in place. Amending a finalized order requires a clinical amendment reason and appends a new immutable `PrescriptionVersion` (`v2`, `v3`, ...), keeping all earlier versions intact.
- **Irreversible Cancellation & No Permanent Deletion:** Cancelling an order requires a non-empty clinical reason and locks the record permanently. `DELETE /api/prescriptions/{id}` is always rejected at the service layer.
- **Automated Audit Trail:** Authentication attempts, account provisioning, patient demographic updates, and prescription lifecycle transitions are recorded chronologically in the `audit_logs` table.

---

## Project Objectives

1. Enforce strict **role-based and record-level access control** across Admin, Doctor, and Patient accounts using Spring Security and stateless JWT tokens.
2. Eliminate silent edits to finalized clinical instructions via **immutable version snapshotting**.
3. Standardize prescription authoring with structured fields: diagnosis, medication name, strength, dosage, route, frequency, duration, and instructions.
4. Maintain end-to-end **non-repudiation audit logging** with actor email, role, action, target entity, details, and timestamp.
5. Separate **clinical authority** (Doctors) from **operational administration** (Admins) and **read-only medication viewing** (Patients).

---

## Technologies Used

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, JavaScript (ES6+), CSS3 |
| **Backend** | Java 21+, Spring Boot 3.3.5, Spring Security, Spring Data JPA, Jakarta Bean Validation |
| **Database** | MySQL 8.0 (runtime persistence), H2 in-memory database (automated tests) |
| **Security** | Stateless JWT (`HmacSHA256`), BCrypt password hashing (`BCryptPasswordEncoder`) |
| **Build & Tooling** | Maven (`backend/mvnw.cmd`), npm (`frontend/package.json`) |

---

## Roles & Implemented Features

### Admin (`ADMIN`)
- Provisions Doctor and Patient accounts (`POST /api/admin/accounts`) with temporary initial credentials and `mustChangePassword = true`.
- Manages patient demographic metadata and active doctor–patient assignments (`PUT /api/patients/{id}`).
- Views system-wide dashboard summaries, patient registry, prescriptions, version history, and chronological audit logs (`GET /api/audit`).
- **Restricted:** Cannot create, edit drafts, finalize, amend, or cancel clinical prescriptions.

### Doctor (`DOCTOR`)
- Views only patients actively assigned via `doctor_patient_assignments` (`GET /api/patients`).
- Creates prescriptions as `DRAFT` or directly `FINALIZED` (`POST /api/prescriptions`).
- Updates `DRAFT` prescriptions (`PUT /api/prescriptions/{id}/draft`) and finalizes drafts (`POST /api/prescriptions/{id}/finalize`).
- Amends finalized prescriptions (`POST /api/prescriptions/{id}/amend`) with a mandatory `amendmentReason`, generating a new version snapshot while preserving previous versions.
- Cancels prescriptions (`POST /api/prescriptions/{id}/cancel`) with a mandatory `cancellationReason`.

### Patient (`PATIENT`)
- Read-only portal to view personal profile, active/historical prescriptions (`GET /api/prescriptions`), medication details, prescribing physician info, and full version history (`GET /api/prescriptions/{id}/versions`).
- **Restricted:** Can access only their own records; cannot view other patients' prescriptions or modify any clinical order.

---

## Prescription Lifecycle & Audit Logging

```text
  [Create] ──(saveAsDraft=true)──▶ DRAFT ──(updateDraft / finalize)──▶ FINALIZED
     │                               │                                    │  ▲
     │                               └──(cancel + reason)──▶ CANCELLED ◀──┘  │
     │                                                       (Terminal)      │
     └──────────────────────────(saveAsDraft=false)──────────────────────────┴──(amend + reason = new version vN+1)
```

- **State & Ownership Checks:** `PrescriptionService` validates physician assignment before creation, verifies prescribing doctor ownership before edits/amendments/cancellations, and rejects draft updates on finalized records or amendments on cancelled records.
- **Audit Events Logged:** `LOGIN_SUCCESS`, `LOGIN_FAILED`, `PASSWORD_CHANGED`, `ACCOUNT_PROVISIONED`, `PATIENT_RECORD_UPDATED`, `PRESCRIPTION_DRAFT_CREATED`, `PRESCRIPTION_DRAFT_UPDATED`, `PRESCRIPTION_FINALIZED`, `PRESCRIPTION_AMENDED`, `PRESCRIPTION_CANCELLED`, and `ILLEGAL_DELETE_ATTEMPT`.

---

## Project Folder Structure

```text
PMS-project/
├── backend/
│   ├── src/main/java/com/example/pms/
│   │   ├── PmsApplication.java
│   │   ├── config/          # SecurityConfig.java, DataInitializer.java (@Profile("dev"))
│   │   ├── controller/      # Auth, AdminAccount, Audit, Dashboard, Doctor, Patient, Prescription
│   │   ├── dto/             # Request & response DTOs with validation annotations
│   │   ├── entity/          # User, Doctor, Patient, DoctorPatientAssignment, Prescription, PrescriptionVersion, AuditLog
│   │   ├── exception/       # GlobalExceptionHandler & custom domain exceptions
│   │   ├── repository/      # Spring Data JPA repositories
│   │   ├── security/        # JwtTokenProvider, JwtAuthenticationFilter, UserPrincipal, CustomUserDetailsService
│   │   └── service/         # AuthService, DoctorService, PatientService, PrescriptionService, DashboardService, AuditService
│   ├── src/main/resources/application.yml
│   ├── src/test/
│   │   ├── java/com/example/pms/
│   │   │   ├── PmsApplicationTests.java
│   │   │   ├── AuthorizationTests.java
│   │   │   └── PrescriptionLifecycleTests.java
│   │   └── resources/application.yml
│   ├── .env.example
│   ├── mvnw.cmd
│   ├── pom.xml
│   └── setup_mysql.sql
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/             # client.js, authService.js, patientService.js, prescriptionService.js, ...
│   │   ├── assets/
│   │   ├── components/      # Sidebar, AccountProvisioningModal, PatientFormModal, PrescriptionFormModal, CancelModal, ...
│   │   ├── data/            # demoData.js (shared date/age helpers and fallback constants)
│   │   ├── pages/           # LoginPage, DashboardPage, PatientsPage, PrescriptionsPage, PrescriptionDetailPage, ProfilePage, RegistrationInfoPage
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js       # Proxies /api requests to http://localhost:8080
├── docs/
│   ├── PMS_Project_Report.docx
│   └── PMS_Project_Presentation.pptx
├── report-screenshots/      # Application screens, build outputs, and API JSON captures
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Java JDK 21 or newer** (`java -version`)
- **Node.js 18+ and npm** (`node -v`, `npm -v`)
- **MySQL Server 8.0** running locally on port `3306`

---

## MySQL Database Configuration

1. Review `backend/setup_mysql.sql` and replace `'change_this_password'` with your chosen local MySQL password:
   ```sql
   CREATE DATABASE IF NOT EXISTS pms_db
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;

   CREATE USER IF NOT EXISTS 'pms_user'@'localhost' IDENTIFIED BY 'change_this_password';
   GRANT ALL PRIVILEGES ON pms_db.* TO 'pms_user'@'localhost';
   FLUSH PRIVILEGES;
   ```
2. Run the script as MySQL root:
   ```powershell
   mysql -u root -p < backend/setup_mysql.sql
   ```
3. Hibernate creates and updates tables automatically (`spring.jpa.hibernate.ddl-auto: update`) when the backend starts.

---

## Secure Development Configuration

Do **not** commit `.env` files, database passwords, or JWT signing secrets.

1. Copy the environment template:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
2. Update `backend/.env` with your local credentials:
   - `DB_PASSWORD` — password you set for `pms_user`
   - `APP_JWT_SECRET` — random secret key (32+ characters recommended for HMAC-SHA256)
   - `APP_INITIAL_ADMIN_PASSWORD`, `APP_DEMO_DOCTOR_PASSWORD`, `APP_DEMO_PATIENT_PASSWORD`, `APP_DEMO_SAMPLE_PASSWORD` — passwords used only by `DataInitializer` when `SPRING_PROFILES_ACTIVE=dev`

`backend/src/main/resources/application.yml` imports `optional:file:.env[.properties]` automatically when launched from `backend/`. You can alternatively pass these values as OS environment variables.

---

## Running the Application Locally

### 1. Build & Start the Backend (Spring Boot)

```powershell
cd backend
.\mvnw.cmd clean package -DskipTests
$env:SPRING_PROFILES_ACTIVE = "dev"
java -jar target\pms-backend-1.0.0.jar
```

The REST API starts on `http://localhost:8080`.
- When `SPRING_PROFILES_ACTIVE=dev` and the corresponding env/`.env` passwords are set, `DataInitializer` idempotently seeds `admin@pms-clinic.org`, `doctor@pms-clinic.org`, `patient@pms-clinic.org`, and sample clinical records.

### 2. Install & Start the Frontend (React + Vite)

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Requests to `/api/*` are proxied by Vite (`frontend/vite.config.js`) to `http://localhost:8080`.

To generate a production frontend bundle:

```powershell
cd frontend
npm run build
```

---

## Testing Instructions

Backend tests use an isolated **H2 in-memory database** (`backend/src/test/resources/application.yml`), so MySQL does not need to be running during tests:

```powershell
cd backend
.\mvnw.cmd test
```

Implemented test classes:
- `PmsApplicationTests` — verifies the Spring application context loads cleanly.
- `AuthorizationTests` — verifies valid login, invalid password rejection, rejection of hardcoded bypass attempts, admin prescribing restriction, and patient record ownership isolation.
- `PrescriptionLifecycleTests` — verifies draft creation/editing, unassigned doctor rejection, finalization locking, amendment version preservation (`v1` untouched alongside `v2`), mandatory cancellation reason, irreversibility of cancellation, and permanent deletion rejection.

---

## Security Notes & Limitations

- **Password & Token Security:** Passwords are stored using `BCryptPasswordEncoder`. Authentication uses stateless HMAC-SHA256 JWTs (`Authorization: Bearer <token>`); if `APP_JWT_SECRET` is omitted locally, `JwtTokenProvider` generates an ephemeral per-process key (existing tokens invalidate on restart).
- **Authorization Enforcement:** Frontend UI hiding (e.g., hiding Doctor buttons from Patients) is purely cosmetic; all authorization and ownership checks are independently enforced on the Spring Boot backend (`SecurityConfig`, `@PreAuthorize`, `PatientService`, `PrescriptionService`).
- **Academic Scope / Limitations:**
  - Configured for **local HTTP development** (`localhost`); production deployment requires HTTPS/TLS, externalized secret management, and disabling `ddl-auto: update` in favor of schema migrations.
  - Clinical drug-interaction checking, allergy alerts, pharmacy dispensing integration, and multi-factor authentication are outside v1.0 scope.
  - CSRF protection is disabled because the API uses stateless Bearer JWT headers rather than browser session cookies; `sessionStorage` is used on the client for the active session token.
