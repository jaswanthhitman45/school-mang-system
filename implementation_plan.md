# School ERP — Software Architecture Document

> **Version**: 2.0 | **Stack**: React + TypeScript · Node.js + Express + TypeScript · MongoDB + Mongoose · Redis  
> **Scale**: Single school, ~1000 students  
> **Active Roles**: Admin, Teacher, Principal  
> **Future Roles**: Parent, Accountant, Receptionist (no student login ever)

---

# Part 1 — Foundation

---

## 1. Executive Summary

A focused School Management ERP to digitize daily operations for a single school. The system manages students, teachers, attendance, fees, exams, homework, events, and WhatsApp notifications — all built with **TypeScript** end-to-end.

**Design Principles:**

| Principle | How |
|---|---|
| **Simple & Practical** | Build what's needed now, design interfaces for what's next |
| **TypeScript everywhere** | Shared types between frontend & backend where possible |
| **Modular** | Each domain is a folder with its own routes, controller, service, model |
| **Audit-ready** | Every mutation logs who did what and when |

**Stack:**

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| State | TanStack Query + Zustand |
| Backend | Node.js + Express + TypeScript |
| Database | MongoDB + Mongoose (with TS interfaces) |
| Cache | Redis (dashboard caching, rate limiting) |
| Queue | BullMQ (WhatsApp, notifications, reports) |
| Auth | Passport.js + JWT |
| Files | AWS S3 / Cloudinary (images), local disk (MVP) |
| WhatsApp | WhatsApp Business API via provider (e.g., Wati, Interakt) |

---

## 2. Requirements

### Functional (MVP)

- Admin/Principal/Teacher login with JWT
- Academic year, class, section setup
- Student admission, profile, promotion
- Teacher profiles with class/subject assignments
- Parent info (stored on student — no parent login)
- Daily attendance by teacher → WhatsApp to absent parents
- Fee structure, installments, payment recording, reminders
- Event creation with photo gallery
- Admin & teacher dashboards
- WhatsApp automation for attendance, fees, events

### Functional (Phase 2)

- Exam & marks entry, report cards
- Homework management
- Timetable management
- Advanced reports with PDF/Excel export
- Notification center

### Functional (Phase 3 — Future)

- Parent portal (read-only: attendance, fees, homework)
- Accountant & Receptionist roles
- Online fee payment (Razorpay)
- Mobile app (React Native)
- Library, transport modules

### Non-Functional

| Requirement | Target |
|---|---|
| API Response | < 300ms (p95) |
| Concurrent Users | ~50 (teachers + admin logging in at same time) |
| Data Retention | 7 years financial, 5 years academic |
| Backup | Daily automated |
| Browser | Chrome, Edge, Firefox (latest 2) |

---

## 3. User Roles & RBAC

### Active Roles

```
Admin       → Full access. Can do everything.
Principal   → Full read access + most write access. Cannot manage system settings or delete users.
Teacher     → Scoped to assigned classes only. Marks attendance, views students.
```

### Permission Model

Permissions are simple strings: `module:action`

```typescript
// types/permissions.ts

export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: 'dashboard:view',

  // Students
  STUDENTS_CREATE: 'students:create',
  STUDENTS_READ: 'students:read',
  STUDENTS_UPDATE: 'students:update',
  STUDENTS_DELETE: 'students:delete',
  STUDENTS_PROMOTE: 'students:promote',

  // Teachers
  TEACHERS_CREATE: 'teachers:create',
  TEACHERS_READ: 'teachers:read',
  TEACHERS_UPDATE: 'teachers:update',
  TEACHERS_DELETE: 'teachers:delete',

  // Attendance
  ATTENDANCE_MARK: 'attendance:mark',
  ATTENDANCE_EDIT: 'attendance:edit',
  ATTENDANCE_VIEW: 'attendance:view',
  ATTENDANCE_REPORTS: 'attendance:reports',

  // Fees
  FEES_MANAGE: 'fees:manage',
  FEES_COLLECT: 'fees:collect',
  FEES_VIEW: 'fees:view',
  FEES_REPORTS: 'fees:reports',

  // Events & Gallery
  EVENTS_MANAGE: 'events:manage',
  EVENTS_VIEW: 'events:view',
  GALLERY_MANAGE: 'gallery:manage',

  // Settings
  SETTINGS_MANAGE: 'settings:manage',

  // Users
  USERS_MANAGE: 'users:manage',

  // WhatsApp
  WHATSAPP_SEND: 'whatsapp:send',
  WHATSAPP_VIEW: 'whatsapp:view',

  // Reports
  REPORTS_VIEW: 'reports:view',

  // Exams (Phase 2)
  EXAMS_MANAGE: 'exams:manage',
  MARKS_ENTRY: 'marks:entry',
  RESULTS_VIEW: 'results:view',

  // Homework (Phase 2)
  HOMEWORK_MANAGE: 'homework:manage',
  HOMEWORK_VIEW: 'homework:view',

  // Timetable (Phase 2)
  TIMETABLE_MANAGE: 'timetable:manage',
  TIMETABLE_VIEW: 'timetable:view',
} as const;
```

### Role → Permission Mapping

| Permission | Admin | Principal | Teacher |
|---|---|---|---|
| `dashboard:view` | ✅ | ✅ | ✅ |
| `students:create` | ✅ | ✅ | ❌ |
| `students:read` | ✅ (all) | ✅ (all) | ✅ (assigned classes) |
| `students:update` | ✅ | ✅ | ❌ |
| `students:delete` | ✅ | ❌ | ❌ |
| `students:promote` | ✅ | ✅ | ❌ |
| `teachers:create` | ✅ | ❌ | ❌ |
| `teachers:read` | ✅ | ✅ | ✅ (self) |
| `teachers:update` | ✅ | ❌ | ❌ |
| `teachers:delete` | ✅ | ❌ | ❌ |
| `attendance:mark` | ✅ | ❌ | ✅ (assigned) |
| `attendance:edit` | ✅ | ✅ | ✅ (same day, own) |
| `attendance:view` | ✅ | ✅ | ✅ (assigned) |
| `attendance:reports` | ✅ | ✅ | ❌ |
| `fees:manage` | ✅ | ❌ | ❌ |
| `fees:collect` | ✅ | ❌ | ❌ |
| `fees:view` | ✅ | ✅ | ❌ |
| `fees:reports` | ✅ | ✅ | ❌ |
| `events:manage` | ✅ | ✅ | ❌ |
| `events:view` | ✅ | ✅ | ✅ |
| `gallery:manage` | ✅ | ✅ | ❌ |
| `settings:manage` | ✅ | ❌ | ❌ |
| `users:manage` | ✅ | ❌ | ❌ |
| `whatsapp:send` | ✅ | ✅ | ❌ |
| `whatsapp:view` | ✅ | ✅ | ❌ |
| `reports:view` | ✅ | ✅ | ❌ |

**Teacher Scope:** Teachers only see/act on classes & sections they are assigned to. This is enforced at the service layer — the middleware checks the role, and the service filters data by `teacherAssignments`.

---

## 4. Authentication Architecture

### 4.1 Flow

```
Login:
  POST /api/auth/login { username, password }
  → Validate credentials (bcrypt)
  → Generate accessToken (JWT, 1 hour)
  → Generate refreshToken (stored in DB + HttpOnly cookie)
  → Return { user, accessToken }

Every API call:
  Authorization: Bearer <accessToken>
  → passport-jwt middleware verifies
  → Attaches user to req.user
  → Permission middleware checks req.user.role against required permission

Token Refresh:
  POST /api/auth/refresh (cookie carries refreshToken)
  → Validate refreshToken from DB
  → Issue new accessToken + new refreshToken (rotation)
  → Revoke old refreshToken

Logout:
  POST /api/auth/logout
  → Revoke refreshToken from DB
  → Clear cookie
```

### 4.2 Token Design

| Token | Location | Lifetime |
|---|---|---|
| Access Token | Response body → stored in memory (Zustand) | 1 hour |
| Refresh Token | HttpOnly Secure cookie + DB | 7 days |

**Access Token Payload:**
```typescript
interface JWTPayload {
  sub: string;        // userId
  role: 'admin' | 'teacher' | 'principal';
  iat: number;
  exp: number;
}
```

> [!NOTE]
> Permissions are NOT in the JWT. They are resolved from the role on each request. This avoids stale permissions if a role's permissions change.

### 4.3 Password Reset

```
1. POST /api/auth/forgot-password { phone }
2. Generate 6-digit OTP → store hashed in DB (10 min expiry)
3. Send OTP via WhatsApp
4. POST /api/auth/verify-otp { phone, otp }
5. Return short-lived resetToken (5 min)
6. POST /api/auth/reset-password { resetToken, newPassword }
7. Invalidate all refresh tokens for user
```

### 4.4 Passport.js Strategies

```typescript
// Two strategies:
// 1. LocalStrategy — for login (username + password)
// 2. JwtStrategy — for protecting routes (Bearer token)

// Middleware chain for protected routes:
// authenticate('jwt') → authorize('students:read') → controller
```

### 4.5 Security Measures

| Measure | Implementation |
|---|---|
| Password hash | bcrypt, 12 salt rounds |
| Brute force | Rate limit: 5 attempts / 15 min per IP |
| Account lock | After 10 fails → lock 30 min |
| Token rotation | Old refresh token invalidated on use |
| Secure cookies | `HttpOnly`, `Secure`, `SameSite=Strict` |
| Token signing | HS256 with strong secret (MVP), RS256 (production) |

---

## 5. Module Architecture

### Module Pattern

Every module follows the same structure:

```
modules/
  students/
    student.model.ts       # Mongoose schema + TypeScript interface
    student.controller.ts  # HTTP handlers (thin)
    student.service.ts     # Business logic
    student.routes.ts      # Express router
    student.validation.ts  # Zod schemas
    student.types.ts       # TypeScript types/interfaces
```

### Module List & Dependencies

```mermaid
graph TD
    AUTH[Auth] --> USERS[Users]
    SETTINGS[Settings] --> AY[Academic Years]
    SETTINGS --> CLS[Classes & Sections]
    SETTINGS --> SUB[Subjects]
    STUDENTS[Students] --> CLS
    STUDENTS --> AY
    TEACHERS[Teachers] --> USERS
    TEACHERS --> CLS
    TEACHERS --> SUB
    ATTENDANCE[Attendance] --> STUDENTS
    ATTENDANCE --> TEACHERS
    ATTENDANCE --> CLS
    FEES[Fees] --> STUDENTS
    FEES --> CLS
    FEES --> AY
    EVENTS[Events] --> GALLERY[Gallery]
    WHATSAPP[WhatsApp] --> ATTENDANCE
    WHATSAPP --> FEES
    WHATSAPP --> EVENTS
    DASHBOARD[Dashboard] --> STUDENTS
    DASHBOARD --> ATTENDANCE
    DASHBOARD --> FEES
```

### Module Details

#### Auth Module
- **Responsibilities:** Login, logout, token refresh, password reset
- **Collections:** `users`, `refreshTokens`
- **APIs:** `POST /login`, `POST /refresh`, `POST /logout`, `POST /forgot-password`, `POST /reset-password`

#### Settings Module
- **Responsibilities:** School info, academic years, classes, sections, subjects
- **Collections:** `schoolSettings`, `academicYears`, `classes`, `sections`, `subjects`
- **APIs:** CRUD for each entity
- **Note:** This is the first thing configured after deployment

#### Student Module
- **Responsibilities:** Admission, profiles, promotion, transfer, search
- **Collections:** `students`
- **APIs:** CRUD + promote + transfer + search
- **Lifecycle:** `Admission → Active → Promoted / Transferred / Alumni / Inactive`
- **Parent data** is embedded in the student document (father, mother, guardian fields + WhatsApp number). No separate parent collection until Phase 3 parent portal.
- **Future:** Separate `parents` collection when parent login is needed

#### Teacher Module
- **Responsibilities:** Teacher profiles, class/subject assignments
- **Collections:** `teachers`, `teacherAssignments`
- **APIs:** CRUD + assignments

#### Attendance Module
- **Responsibilities:** Daily attendance, reports, notifications
- **Collections:** `attendance`
- **APIs:** Mark, edit, view, reports
- **Workflow:** Teacher → selects class → marks attendance → submit → WhatsApp to absent students' parents

#### Fees Module
- **Responsibilities:** Fee structure, installments, payments, reminders
- **Collections:** `feeStructures`, `feeInstallments`, `feePayments`
- **APIs:** Structure CRUD, payment recording, reports

#### Events & Gallery Module
- **Responsibilities:** Events, photo/video galleries
- **Collections:** `events`, `mediaItems`
- **APIs:** Event CRUD, media upload, gallery view

#### WhatsApp Module
- **Responsibilities:** Message templates, queue management, delivery tracking
- **Collections:** `whatsappTemplates`, `whatsappLogs`
- **APIs:** Send, logs, template management

#### Dashboard Module
- **Responsibilities:** KPI aggregation for admin/teacher dashboards
- **Collections:** None (queries other collections + Redis cache)
- **APIs:** `GET /dashboard/admin`, `GET /dashboard/teacher`

#### Reports Module (Phase 2)
- **Responsibilities:** Generate PDF/Excel reports
- **Collections:** `reportJobs` (async tracking)
- **APIs:** Request report, download report

#### Exams & Marks Module (Phase 2)
- **Collections:** `exams`, `examMarks`, `gradeScales`

#### Homework Module (Phase 2)
- **Collections:** `homework`

#### Timetable Module (Phase 2)
- **Collections:** `timetables`

---

# Part 2 — Database Design

---

## 6. Database Design

> [!IMPORTANT]
> **Base fields on every collection** (not repeated below):
> ```typescript
> {
>   createdAt: Date;    // Mongoose timestamps
>   updatedAt: Date;    // Mongoose timestamps
>   createdBy: ObjectId; // ref: users
>   updatedBy: ObjectId; // ref: users
>   isDeleted: boolean;  // soft delete, default false
> }
> ```

---

### 6.1 `users`

**Purpose:** Login credentials for Admin, Teacher, Principal.

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | PK |
| `username` | String | unique, required, lowercase, trimmed |
| `email` | String | optional, lowercase |
| `password` | String | bcrypt hash, required, select: false |
| `role` | String | enum: `admin`, `teacher`, `principal` |
| `firstName` | String | required |
| `lastName` | String | required |
| `phone` | String | required |
| `avatar` | String | URL |
| `isActive` | Boolean | default: true |
| `lastLogin` | Date | |
| `loginAttempts` | Number | default: 0 |
| `lockUntil` | Date | null if not locked |
| `passwordChangedAt` | Date | |

**Indexes:**
- `{ username: 1 }` — unique
- `{ role: 1, isActive: 1 }`
- `{ phone: 1 }`

**Why separate from teachers?** A user is a login identity. A teacher is a profile with academic assignments. Admin/Principal don't have teacher profiles. Keeping them separate lets us add Parent/Accountant users later without touching the teacher model.

---

### 6.2 `refreshTokens`

**Purpose:** Track active sessions for token refresh & revocation.

| Field | Type | Rules |
|---|---|---|
| `userId` | ObjectId | ref: users |
| `token` | String | hashed |
| `deviceInfo` | String | user agent |
| `ipAddress` | String | |
| `expiresAt` | Date | TTL index — auto-deletes |
| `isRevoked` | Boolean | default: false |

**Indexes:**
- `{ token: 1 }`
- `{ userId: 1 }`
- `{ expiresAt: 1 }` — TTL

---

### 6.3 `schoolSettings`

**Purpose:** Single document for school configuration.

| Field | Type | Rules |
|---|---|---|
| `schoolName` | String | required |
| `logo` | String | URL |
| `address` | Object | `{ line1, city, state, pincode }` |
| `phone` | String | |
| `email` | String | |
| `board` | String | enum: CBSE, ICSE, State, Other |
| `currentAcademicYear` | ObjectId | ref: academicYears |
| `attendanceEditWindowHours` | Number | default: 24 |
| `feeReminderDaysBefore` | Number[] | default: [7, 3, 1] |
| `finePerDay` | Number | default: 0 |
| `whatsappEnabled` | Boolean | default: false |

**Indexes:** None (single document).

---

### 6.4 `academicYears`

**Purpose:** Academic sessions. All data is scoped to an academic year.

| Field | Type | Rules |
|---|---|---|
| `name` | String | required (e.g., "2025-26") |
| `startDate` | Date | required |
| `endDate` | Date | required |
| `isCurrent` | Boolean | only one can be true |
| `status` | String | enum: `active`, `completed` |

**Indexes:**
- `{ isCurrent: 1 }`
- `{ status: 1 }`

---

### 6.5 `classes`

**Purpose:** Grade levels (Nursery, LKG, UKG, Class 1–12).

| Field | Type | Rules |
|---|---|---|
| `name` | String | required (e.g., "Class 10") |
| `displayOrder` | Number | for sorting (0=Nursery, 1=LKG, etc.) |
| `academicYearId` | ObjectId | ref: academicYears |
| `isActive` | Boolean | default: true |

**Indexes:**
- `{ academicYearId: 1, displayOrder: 1 }`
- `{ name: 1, academicYearId: 1 }` — unique compound

---

### 6.6 `sections`

**Purpose:** Divisions within a class (A, B, C).

| Field | Type | Rules |
|---|---|---|
| `name` | String | required ("A", "B") |
| `classId` | ObjectId | ref: classes, required |
| `classTeacherId` | ObjectId | ref: teachers |
| `capacity` | Number | |
| `academicYearId` | ObjectId | ref: academicYears |
| `isActive` | Boolean | default: true |

**Indexes:**
- `{ classId: 1, name: 1, academicYearId: 1 }` — unique compound
- `{ classTeacherId: 1 }`

---

### 6.7 `subjects`

**Purpose:** Master subject list.

| Field | Type | Rules |
|---|---|---|
| `name` | String | required ("Mathematics") |
| `code` | String | unique ("MATH") |
| `type` | String | enum: `core`, `elective`, `language`, `activity` |
| `isActive` | Boolean | default: true |

**Indexes:**
- `{ code: 1 }` — unique

---

### 6.8 `students`

**Purpose:** Core student data. Parent info is embedded (no parent login needed yet).

| Field | Type | Rules |
|---|---|---|
| `admissionNo` | String | unique, required |
| `firstName` | String | required |
| `lastName` | String | required |
| `dateOfBirth` | Date | required |
| `gender` | String | enum: `male`, `female`, `other` |
| `photo` | String | URL |
| `bloodGroup` | String | optional |
| `category` | String | enum: `general`, `obc`, `sc`, `st`, `ews` |
| `religion` | String | |
| `nationality` | String | default: "Indian" |
| `aadhaarNo` | String | optional, encrypted at rest |
| `address` | Object | `{ line1, line2, city, state, pincode }` |
| `currentClassId` | ObjectId | ref: classes |
| `currentSectionId` | ObjectId | ref: sections |
| `academicYearId` | ObjectId | ref: academicYears |
| `rollNumber` | Number | |
| `admissionDate` | Date | required |
| `status` | String | enum: `active`, `inactive`, `transferred`, `alumni` |
| `father` | Object | `{ name, phone, email, occupation }` |
| `mother` | Object | `{ name, phone, email, occupation }` |
| `guardian` | Object | `{ name, phone, relation }` |
| `whatsappNo` | String | **primary contact for all WhatsApp messages** |
| `previousSchool` | Object | `{ name, class }` |
| `medicalInfo` | Object | `{ conditions, allergies }` |
| `documents` | Array | `[{ type, title, fileUrl, uploadedAt }]` |
| `promotionHistory` | Array | `[{ fromClass, toClass, fromYear, toYear, date, type }]` |

**Indexes:**
- `{ admissionNo: 1 }` — unique
- `{ currentClassId: 1, currentSectionId: 1, academicYearId: 1 }` — class roster
- `{ status: 1 }`
- `{ whatsappNo: 1 }`
- `{ firstName: "text", lastName: "text", admissionNo: "text", "father.name": "text" }` — text search
- `{ rollNumber: 1, currentClassId: 1, currentSectionId: 1, academicYearId: 1 }` — unique compound

**Why parent data is embedded:** For a 1000-student school without parent login, embedding keeps queries simple — one read to get student + parent contact. When parent portal is added, we extract to a `parents` collection and add a `parentId` reference.

---

### 6.9 `teachers`

**Purpose:** Teacher profiles (linked to users for login).

| Field | Type | Rules |
|---|---|---|
| `userId` | ObjectId | ref: users, unique, required |
| `employeeId` | String | unique |
| `dateOfBirth` | Date | |
| `gender` | String | |
| `qualification` | String | |
| `specialization` | String | |
| `experience` | Number | years |
| `joiningDate` | Date | |
| `phone` | String | |
| `address` | Object | |
| `photo` | String | URL |
| `status` | String | enum: `active`, `inactive`, `resigned` |

**Indexes:**
- `{ userId: 1 }` — unique
- `{ employeeId: 1 }` — unique
- `{ status: 1 }`

---

### 6.10 `teacherAssignments`

**Purpose:** Maps which teacher teaches what subject in which class-section.

| Field | Type | Rules |
|---|---|---|
| `teacherId` | ObjectId | ref: teachers, required |
| `classId` | ObjectId | ref: classes, required |
| `sectionId` | ObjectId | ref: sections, required |
| `subjectId` | ObjectId | ref: subjects, required |
| `academicYearId` | ObjectId | ref: academicYears, required |

**Indexes:**
- `{ teacherId: 1, academicYearId: 1 }` — teacher's assignments
- `{ classId: 1, sectionId: 1, academicYearId: 1 }` — who teaches this class
- `{ teacherId: 1, classId: 1, sectionId: 1, subjectId: 1, academicYearId: 1 }` — unique compound

**This is the core of teacher scoping.** When a teacher logs in, we query this collection to know which classes they can access.

---

### 6.11 `attendance`

**Purpose:** One record per student per day.

| Field | Type | Rules |
|---|---|---|
| `studentId` | ObjectId | ref: students, required |
| `classId` | ObjectId | ref: classes, required |
| `sectionId` | ObjectId | ref: sections, required |
| `academicYearId` | ObjectId | ref: academicYears |
| `date` | Date | required (date only) |
| `status` | String | enum: `present`, `absent`, `late`, `halfDay`, `leave` |
| `remarks` | String | |
| `markedBy` | ObjectId | ref: users |
| `markedAt` | Date | |
| `editedBy` | ObjectId | |
| `editedAt` | Date | |
| `editReason` | String | |
| `notificationSent` | Boolean | default: false |

**Indexes:**
- `{ studentId: 1, date: 1 }` — **unique** (one record per student per day)
- `{ classId: 1, sectionId: 1, date: 1 }` — daily class view
- `{ date: 1, status: 1 }` — daily reports

**Editing Rules:**
- Teacher: can edit only their own markings, same day only
- Admin: can edit any day within `attendanceEditWindowHours`
- Every edit stores `editedBy`, `editedAt`, `editReason`

---

### 6.12 `feeStructures`

**Purpose:** Defines fee amounts for a class per academic year.

| Field | Type | Rules |
|---|---|---|
| `name` | String | required ("Annual Fee 2025-26") |
| `academicYearId` | ObjectId | ref: academicYears |
| `classId` | ObjectId | ref: classes |
| `totalAmount` | Number | required |
| `components` | Array | `[{ name: "Tuition", amount: 50000 }]` |
| `installmentCount` | Number | required |
| `installmentSchedule` | Array | `[{ number: 1, amount: 15000, dueDate: Date }]` |
| `finePerDay` | Number | overrides school setting |
| `isActive` | Boolean | default: true |

**Indexes:**
- `{ classId: 1, academicYearId: 1 }` — unique compound

---

### 6.13 `feeInstallments`

**Purpose:** Per-student installment tracking. Auto-created when student is admitted or fee structure is applied.

| Field | Type | Rules |
|---|---|---|
| `studentId` | ObjectId | ref: students |
| `feeStructureId` | ObjectId | ref: feeStructures |
| `academicYearId` | ObjectId | ref: academicYears |
| `installmentNo` | Number | |
| `amount` | Number | base amount |
| `dueDate` | Date | |
| `discountAmount` | Number | default: 0 |
| `discountReason` | String | |
| `fineAmount` | Number | auto-calculated |
| `netAmount` | Number | computed: amount - discount + fine |
| `paidAmount` | Number | default: 0 |
| `balance` | Number | computed: net - paid |
| `status` | String | enum: `upcoming`, `due`, `overdue`, `partial`, `paid` |
| `lastReminderSent` | Date | |

**Indexes:**
- `{ studentId: 1, academicYearId: 1 }` — student's fees
- `{ status: 1, dueDate: 1 }` — overdue/due queries
- `{ studentId: 1, feeStructureId: 1, installmentNo: 1 }` — unique compound

---

### 6.14 `feePayments`

**Purpose:** Immutable payment records. Never edited — only cancelled.

| Field | Type | Rules |
|---|---|---|
| `receiptNo` | String | auto-generated, unique ("REC-2526-0001") |
| `studentId` | ObjectId | ref: students |
| `installmentId` | ObjectId | ref: feeInstallments |
| `amount` | Number | required, positive |
| `paymentDate` | Date | |
| `paymentMode` | String | enum: `cash`, `upi`, `cheque`, `bankTransfer`, `online` |
| `transactionId` | String | for UPI/online |
| `chequeNo` | String | |
| `bankName` | String | |
| `remarks` | String | |
| `collectedBy` | ObjectId | ref: users |
| `isCancelled` | Boolean | default: false |
| `cancellationReason` | String | |
| `cancelledBy` | ObjectId | |
| `cancelledAt` | Date | |

**Indexes:**
- `{ receiptNo: 1 }` — unique
- `{ studentId: 1, paymentDate: -1 }` — payment history
- `{ paymentDate: 1 }` — daily collection
- `{ installmentId: 1 }`

---

### 6.15 `events`

**Purpose:** School events.

| Field | Type | Rules |
|---|---|---|
| `title` | String | required |
| `description` | String | |
| `type` | String | enum: `cultural`, `sports`, `academic`, `ptm`, `holiday`, `celebration`, `other` |
| `startDate` | Date | required |
| `endDate` | Date | |
| `venue` | String | |
| `targetClasses` | ObjectId[] | empty = all classes |
| `coverImage` | String | URL |
| `status` | String | enum: `upcoming`, `ongoing`, `completed`, `cancelled` |
| `notifyParents` | Boolean | default: true |
| `media` | Array | `[{ type: 'image'|'video', url, thumbnailUrl, caption }]` |

**Indexes:**
- `{ startDate: -1, status: 1 }`

**Why no separate gallery/mediaItems collection?** For a school this size, event media embedded as an array is simpler and sufficient. If media grows large (>1000 photos per event), extract to a separate collection later.

---

### 6.16 `whatsappTemplates`

**Purpose:** Pre-approved message templates.

| Field | Type | Rules |
|---|---|---|
| `name` | String | unique ("attendance_absent") |
| `category` | String | enum: `attendance`, `fee`, `event`, `announcement`, `emergency` |
| `body` | String | template with `{{variableName}}` |
| `variables` | String[] | ordered variable names |
| `externalTemplateId` | String | ID from WhatsApp provider |
| `isActive` | Boolean | default: true |

**Indexes:**
- `{ name: 1 }` — unique
- `{ category: 1, isActive: 1 }`

---

### 6.17 `whatsappLogs`

**Purpose:** Delivery tracking for every WhatsApp message sent.

| Field | Type | Rules |
|---|---|---|
| `phone` | String | required |
| `templateName` | String | |
| `variables` | Object | actual values sent |
| `category` | String | what triggered it |
| `providerMessageId` | String | for webhook status updates |
| `status` | String | enum: `queued`, `sent`, `delivered`, `read`, `failed` |
| `errorMessage` | String | |
| `retryCount` | Number | default: 0 |
| `sourceModule` | String | "attendance", "fees", etc. |
| `sourceId` | ObjectId | reference to triggering record |

**Indexes:**
- `{ phone: 1, createdAt: -1 }`
- `{ status: 1, createdAt: -1 }`
- `{ providerMessageId: 1 }`

---

### 6.18 `auditLogs`

**Purpose:** Who did what, when. Immutable.

| Field | Type | Rules |
|---|---|---|
| `userId` | ObjectId | ref: users |
| `userName` | String | denormalized for fast reads |
| `action` | String | `create`, `update`, `delete`, `login`, `logout` |
| `module` | String | "students", "fees", etc. |
| `documentId` | ObjectId | affected document |
| `changes` | Object | `{ field: { from, to } }` |
| `ipAddress` | String | |
| `timestamp` | Date | |

**Indexes:**
- `{ module: 1, documentId: 1 }` — document history
- `{ userId: 1, timestamp: -1 }` — user activity
- `{ timestamp: -1 }` — recent activity

---

### 6.19 Phase 2 Collections (Design now, implement later)

#### `exams`
| Field | Type |
|---|---|
| `name` | String |
| `type` | enum: `unitTest`, `midTerm`, `finalTerm` |
| `academicYearId` | ObjectId |
| `classIds` | ObjectId[] |
| `subjects` | `[{ subjectId, maxMarks, passingMarks, examDate }]` |
| `status` | enum: `scheduled`, `ongoing`, `completed`, `resultPublished` |

#### `examMarks`
| Field | Type |
|---|---|
| `examId` | ObjectId |
| `studentId` | ObjectId |
| `subjectId` | ObjectId |
| `marksObtained` | Number |
| `maxMarks` | Number |
| `grade` | String (computed) |
| `isAbsent` | Boolean |

#### `homework`
| Field | Type |
|---|---|
| `title` | String |
| `description` | String |
| `classId` | ObjectId |
| `sectionId` | ObjectId |
| `subjectId` | ObjectId |
| `teacherId` | ObjectId |
| `dueDate` | Date |
| `attachments` | `[{ fileName, fileUrl }]` |
| `status` | enum: `active`, `closed` |

#### `timetables`
| Field | Type |
|---|---|
| `classId` | ObjectId |
| `sectionId` | ObjectId |
| `academicYearId` | ObjectId |
| `isActive` | Boolean |
| `slots` | `[{ day, periodNumber, startTime, endTime, subjectId, teacherId, room }]` |

---

### Collection Count Summary

| Phase | Collections | Count |
|---|---|---|
| **MVP** | users, refreshTokens, schoolSettings, academicYears, classes, sections, subjects, students, teachers, teacherAssignments, attendance, feeStructures, feeInstallments, feePayments, events, whatsappTemplates, whatsappLogs, auditLogs | **18** |
| **Phase 2** | + exams, examMarks, homework, timetables, reportJobs | **23** |
| **Phase 3** | + parents (extracted), gradeScales + future modules | **25+** |

---

### 6.20 Entity Relationship Diagram

```
                        ┌──────────────────┐
                        │   schoolSettings  │
                        │                  │
                        │ currentAcademicYear──┐
                        └──────────────────┘   │
                                               ▼
┌──────────┐        ┌──────────────────┐    ┌──────────────┐
│  users   │───────→│    teachers      │    │ academicYears │
│          │ userId │                  │    │              │
│ role:    │        │ employeeId       │    └──────┬───────┘
│ admin    │        │ status           │           │
│ teacher  │        └────────┬─────────┘           │
│ principal│                 │                     │
└──────────┘                 │ teacherId           │ academicYearId
     │                       ▼                     ▼
     │              ┌──────────────────┐    ┌──────────────┐
     │              │teacherAssignments│    │   classes     │
     │              │                  │←───│              │
     │              │ classId          │    │ displayOrder  │
     │              │ sectionId        │    └──────┬───────┘
     │              │ subjectId        │           │ classId
     │              │ academicYearId   │           ▼
     │              └──────────────────┘    ┌──────────────┐
     │                                     │   sections    │
     │                                     │              │
     │                                     │ classTeacher │
     │                                     └──────┬───────┘
     │                                            │
     │              ┌─────────────────────────────┘
     │              │ classId + sectionId
     │              ▼
     │       ┌──────────────┐
     │       │   students    │
     │       │              │
     │       │ admissionNo  │
     │       │ father{}     │    (embedded parent data)
     │       │ mother{}     │
     │       │ whatsappNo   │
     │       │ documents[]  │    (embedded docs)
     │       │ promotionHistory[] │
     │       └──────┬───────┘
     │              │ studentId
     │              ├────────────────────────┐
     │              ▼                        ▼
     │       ┌──────────────┐        ┌──────────────┐
     │       │  attendance   │        │feeInstallments│
     │       │              │        │              │
     │       │ date         │        │ installmentNo │
     │       │ status       │        │ amount       │
     │       │ markedBy ────┼──→     │ dueDate      │
     │       └──────────────┘  users │ status       │
     │                               └──────┬───────┘
     │                                      │ installmentId
     │       ┌──────────────┐               ▼
     │       │  events       │        ┌──────────────┐
     │       │              │        │  feePayments  │
     │       │ media[]      │        │              │
     │       │ targetClasses│        │ receiptNo    │
     │       └──────────────┘        │ paymentMode  │
     │                               │ collectedBy──┼──→ users
     │       ┌──────────────┐        └──────────────┘
     │       │feeStructures │
     │       │              │──→ classes + academicYears
     │       │ components[] │
     │       │ schedule[]   │
     │       └──────────────┘
     │
     │       ┌──────────────┐        ┌──────────────┐
     └──────→│  auditLogs   │        │ whatsappLogs │
             │              │        │              │
             │ module       │        │ templateName │
             │ changes{}    │        │ status       │
             └──────────────┘        └──────────────┘
                                            ▲
                                     ┌──────────────┐
                                     │whatsappTemplates│
                                     │              │
                                     │ body         │
                                     │ variables[]  │
                                     └──────────────┘

     ┌──────────────┐
     │ refreshTokens │
     │              │
     │ userId ──────┼──→ users
     │ expiresAt    │    (TTL)
     └──────────────┘

     ┌──────────────┐
     │   subjects    │
     │              │
     │ code (unique)│
     │ type         │
     └──────────────┘
```

**Data Flow Between Modules:**

| Source Action | Triggers | Target |
|---|---|---|
| Student admitted | Auto-generate fee installments | feeInstallments |
| Attendance marked "absent" | Queue WhatsApp message | whatsappLogs |
| Fee overdue (cron check) | Queue reminder WhatsApp | whatsappLogs |
| Event created with `notifyParents` | Queue WhatsApp to targeted classes | whatsappLogs |
| Any data mutation | Log change | auditLogs |
| Fee payment recorded | Update installment status | feeInstallments |
| Academic year changed | Cascade to classes/sections | classes, sections |

---

# Part 3 — API, Architecture & System Design

---

## 7. API Design

### Base URL: `/api/v1`

### Auth APIs

| Method | Endpoint | Auth | Permission | Description |
|---|---|---|---|---|
| POST | `/auth/login` | ❌ | — | Login |
| POST | `/auth/refresh` | Cookie | — | Refresh token |
| POST | `/auth/logout` | ✅ | — | Logout |
| POST | `/auth/forgot-password` | ❌ | — | Request OTP |
| POST | `/auth/verify-otp` | ❌ | — | Verify OTP |
| POST | `/auth/reset-password` | Token | — | Reset password |
| PUT | `/auth/change-password` | ✅ | — | Change own password |

### Settings APIs

| Method | Endpoint | Permission | Description |
|---|---|---|---|
| GET | `/settings/school` | `dashboard:view` | Get school settings |
| PUT | `/settings/school` | `settings:manage` | Update school settings |
| GET | `/academic-years` | `dashboard:view` | List academic years |
| POST | `/academic-years` | `settings:manage` | Create academic year |
| PUT | `/academic-years/:id` | `settings:manage` | Update |
| PATCH | `/academic-years/:id/set-current` | `settings:manage` | Set as current |
| GET | `/classes` | `dashboard:view` | List classes |
| POST | `/classes` | `settings:manage` | Create class |
| PUT | `/classes/:id` | `settings:manage` | Update |
| GET | `/sections` | `dashboard:view` | List (filter by classId) |
| POST | `/sections` | `settings:manage` | Create section |
| PUT | `/sections/:id` | `settings:manage` | Update |
| GET | `/subjects` | `dashboard:view` | List subjects |
| POST | `/subjects` | `settings:manage` | Create subject |
| PUT | `/subjects/:id` | `settings:manage` | Update |

### Student APIs

| Method | Endpoint | Permission | Description |
|---|---|---|---|
| POST | `/students` | `students:create` | Admit student |
| GET | `/students` | `students:read` | List (paginated, filterable) |
| GET | `/students/:id` | `students:read` | Get profile |
| PUT | `/students/:id` | `students:update` | Update profile |
| DELETE | `/students/:id` | `students:delete` | Soft delete |
| PATCH | `/students/:id/status` | `students:update` | Change status |
| POST | `/students/promote` | `students:promote` | Bulk promote |
| GET | `/students/search` | `students:read` | Text search |
| POST | `/students/:id/documents` | `students:update` | Upload document |

**Query params for GET /students:**
```
?classId=&sectionId=&academicYearId=&status=active&search=&page=1&limit=50&sortBy=rollNumber&order=asc
```

### Teacher APIs

| Method | Endpoint | Permission | Description |
|---|---|---|---|
| POST | `/teachers` | `teachers:create` | Create (also creates user) |
| GET | `/teachers` | `teachers:read` | List |
| GET | `/teachers/:id` | `teachers:read` | Get profile |
| PUT | `/teachers/:id` | `teachers:update` | Update |
| DELETE | `/teachers/:id` | `teachers:delete` | Soft delete |
| GET | `/teachers/:id/assignments` | `teachers:read` | Get assignments |
| PUT | `/teachers/:id/assignments` | `teachers:update` | Set assignments |
| POST | `/teachers/:id/reset-password` | `users:manage` | Reset their password |

### Attendance APIs

| Method | Endpoint | Permission | Description |
|---|---|---|---|
| POST | `/attendance` | `attendance:mark` | Mark for class (bulk) |
| GET | `/attendance` | `attendance:view` | Get by class+section+date |
| PUT | `/attendance/:id` | `attendance:edit` | Edit single record |
| GET | `/attendance/student/:studentId` | `attendance:view` | Student's history |
| GET | `/attendance/report/daily` | `attendance:reports` | Daily summary |
| GET | `/attendance/report/monthly` | `attendance:reports` | Monthly report |
| GET | `/attendance/report/class` | `attendance:reports` | Class-wise report |

**POST /attendance body (bulk mark):**
```typescript
{
  classId: string;
  sectionId: string;
  date: string;         // "2025-07-15"
  records: Array<{
    studentId: string;
    status: 'present' | 'absent' | 'late' | 'halfDay' | 'leave';
    remarks?: string;
  }>;
}
```

### Fee APIs

| Method | Endpoint | Permission | Description |
|---|---|---|---|
| POST | `/fees/structures` | `fees:manage` | Create fee structure |
| GET | `/fees/structures` | `fees:view` | List structures |
| PUT | `/fees/structures/:id` | `fees:manage` | Update |
| POST | `/fees/structures/:id/apply` | `fees:manage` | Generate installments for students |
| GET | `/fees/students/:studentId` | `fees:view` | Student's fee details |
| POST | `/fees/payments` | `fees:collect` | Record payment |
| GET | `/fees/payments` | `fees:view` | Payment list (filterable) |
| PATCH | `/fees/payments/:id/cancel` | `fees:manage` | Cancel payment |
| POST | `/fees/discounts` | `fees:manage` | Apply discount |
| GET | `/fees/report/collection` | `fees:reports` | Collection report |
| GET | `/fees/report/pending` | `fees:reports` | Pending/overdue report |
| POST | `/fees/send-reminders` | `fees:manage` | Trigger reminders |

### Event APIs

| Method | Endpoint | Permission | Description |
|---|---|---|---|
| POST | `/events` | `events:manage` | Create event |
| GET | `/events` | `events:view` | List events |
| GET | `/events/:id` | `events:view` | Get event |
| PUT | `/events/:id` | `events:manage` | Update |
| DELETE | `/events/:id` | `events:manage` | Delete |
| POST | `/events/:id/media` | `gallery:manage` | Upload photos/videos |
| DELETE | `/events/:id/media/:mediaId` | `gallery:manage` | Remove media |

### WhatsApp APIs

| Method | Endpoint | Permission | Description |
|---|---|---|---|
| POST | `/whatsapp/send` | `whatsapp:send` | Send manual message |
| GET | `/whatsapp/logs` | `whatsapp:view` | Message logs |
| GET | `/whatsapp/templates` | `whatsapp:view` | List templates |
| POST | `/whatsapp/templates` | `whatsapp:send` | Create template |

### Dashboard APIs

| Method | Endpoint | Permission | Description |
|---|---|---|---|
| GET | `/dashboard/admin` | `dashboard:view` + admin/principal | Admin KPIs |
| GET | `/dashboard/teacher` | `dashboard:view` + teacher | Teacher KPIs |

### User Management APIs

| Method | Endpoint | Permission | Description |
|---|---|---|---|
| GET | `/users` | `users:manage` | List all users |
| PATCH | `/users/:id/toggle-active` | `users:manage` | Activate/deactivate |
| POST | `/users/:id/reset-password` | `users:manage` | Reset password |

### API Request Flow

```
Client Request
    │
    ▼
Express Router
    │
    ▼
Rate Limiter (express-rate-limit)
    │
    ▼
Body Parser (express.json)
    │
    ▼
Passport JWT Auth (passport.authenticate('jwt'))
    │
    ▼
Permission Middleware (authorize('students:read'))
    │
    ▼
Validation Middleware (Zod schema.parse(req.body))
    │
    ▼
Controller (thin — extracts params, calls service, sends response)
    │
    ▼
Service (business logic, calls repository)
    │
    ▼
Repository / Mongoose Model (DB operations)
    │
    ▼
Response → { success: true, data: {...}, message: "..." }
```

### Standard API Response Format

```typescript
// Success
{
  success: true,
  data: { ... } | [ ... ],
  message: "Students fetched successfully",
  meta?: {
    page: 1,
    limit: 50,
    total: 320,
    totalPages: 7
  }
}

// Error
{
  success: false,
  message: "Validation failed",
  errors?: [
    { field: "firstName", message: "First name is required" }
  ]
}
```

---

## 8. Backend Architecture

### Folder Structure

```
server/
├── src/
│   ├── app.ts                    # Express app setup
│   ├── server.ts                 # Entry point (start server)
│   ├── config/
│   │   ├── index.ts              # Env vars loaded + validated
│   │   ├── database.ts           # MongoDB connection
│   │   ├── redis.ts              # Redis connection
│   │   ├── passport.ts           # Passport strategies
│   │   └── cors.ts               # CORS config
│   │
│   ├── middleware/
│   │   ├── auth.ts               # passport.authenticate + authorize()
│   │   ├── validate.ts           # Zod validation middleware
│   │   ├── errorHandler.ts       # Global error handler
│   │   ├── rateLimiter.ts        # Rate limiting
│   │   ├── upload.ts             # Multer config for file uploads
│   │   └── audit.ts              # Auto audit log middleware
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.validation.ts
│   │   │   └── auth.types.ts
│   │   │
│   │   ├── students/
│   │   │   ├── student.model.ts
│   │   │   ├── student.controller.ts
│   │   │   ├── student.service.ts
│   │   │   ├── student.routes.ts
│   │   │   ├── student.validation.ts
│   │   │   └── student.types.ts
│   │   │
│   │   ├── teachers/
│   │   │   ├── teacher.model.ts
│   │   │   ├── teacher.controller.ts
│   │   │   ├── teacher.service.ts
│   │   │   ├── teacher.routes.ts
│   │   │   ├── teacher.validation.ts
│   │   │   └── teacher.types.ts
│   │   │
│   │   ├── attendance/
│   │   │   └── ... (same pattern)
│   │   │
│   │   ├── fees/
│   │   │   ├── feeStructure.model.ts
│   │   │   ├── feeInstallment.model.ts
│   │   │   ├── feePayment.model.ts
│   │   │   ├── fee.controller.ts
│   │   │   ├── fee.service.ts
│   │   │   ├── fee.routes.ts
│   │   │   └── fee.validation.ts
│   │   │
│   │   ├── events/
│   │   │   └── ...
│   │   │
│   │   ├── whatsapp/
│   │   │   ├── whatsapp.service.ts
│   │   │   ├── whatsapp.queue.ts     # BullMQ job definitions
│   │   │   ├── whatsapp.worker.ts    # BullMQ worker
│   │   │   └── ...
│   │   │
│   │   ├── dashboard/
│   │   │   └── ...
│   │   │
│   │   ├── settings/
│   │   │   └── ...
│   │   │
│   │   └── users/
│   │       └── ...
│   │
│   ├── models/                   # Shared models (if any)
│   │   └── user.model.ts
│   │
│   ├── shared/
│   │   ├── types/
│   │   │   ├── express.d.ts      # Augment Express Request
│   │   │   ├── permissions.ts    # Permission constants
│   │   │   └── common.ts         # Shared interfaces
│   │   ├── utils/
│   │   │   ├── ApiError.ts       # Custom error class
│   │   │   ├── ApiResponse.ts    # Response wrapper
│   │   │   ├── asyncHandler.ts   # try-catch wrapper
│   │   │   ├── generateId.ts     # Receipt numbers, admission numbers
│   │   │   └── pagination.ts     # Pagination helper
│   │   └── constants/
│   │       ├── roles.ts
│   │       └── statuses.ts
│   │
│   ├── jobs/
│   │   ├── queue.ts              # BullMQ queue setup
│   │   ├── workers/
│   │   │   ├── whatsapp.worker.ts
│   │   │   ├── notification.worker.ts
│   │   │   └── report.worker.ts
│   │   └── schedulers/
│   │       ├── feeReminder.ts    # Cron: check overdue fees daily
│   │       └── attendanceSummary.ts # Cron: daily attendance summary
│   │
│   └── seeds/
│       ├── admin.seed.ts         # Create default admin user
│       └── roles.seed.ts         # Seed role permissions
│
├── .env
├── .env.example
├── tsconfig.json
├── package.json
└── nodemon.json
```

### Key Patterns

**Controller (thin):**
```typescript
// Pattern — controller just extracts, delegates, responds
class StudentController {
  async create(req: Request, res: Response) {
    const student = await studentService.create(req.body, req.user);
    res.status(201).json(new ApiResponse(201, student, 'Student admitted'));
  }
}
```

**Service (business logic):**
```typescript
// Pattern — all logic lives here
class StudentService {
  async create(data: CreateStudentDTO, user: IUser) {
    // 1. Validate class/section exist
    // 2. Generate admission number
    // 3. Create student
    // 4. Generate fee installments
    // 5. Queue WhatsApp admission confirmation
    // 6. Log audit
    return student;
  }
}
```

**asyncHandler (no try-catch boilerplate):**
```typescript
// Wraps controller methods — catches errors → passes to errorHandler
const asyncHandler = (fn: Function) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
```

**ApiError (consistent errors):**
```typescript
class ApiError extends Error {
  statusCode: number;
  errors: any[];
  constructor(statusCode, message, errors = []) { ... }
}
// Usage: throw new ApiError(404, 'Student not found');
```

---

## 9. Frontend Architecture

### Folder Structure

```
client/
├── src/
│   ├── main.tsx                   # Entry point
│   ├── App.tsx                    # Root component + router
│   │
│   ├── api/
│   │   ├── httpClient.ts          # Axios instance + interceptors
│   │   ├── auth.api.ts            # Auth endpoints
│   │   ├── students.api.ts        # Student endpoints
│   │   ├── teachers.api.ts
│   │   ├── attendance.api.ts
│   │   ├── fees.api.ts
│   │   ├── events.api.ts
│   │   └── settings.api.ts
│   │
│   ├── hooks/
│   │   ├── useAuth.ts             # Login, logout, current user
│   │   ├── useStudents.ts         # TanStack Query hooks for students
│   │   ├── useTeachers.ts
│   │   ├── useAttendance.ts
│   │   ├── useFees.ts
│   │   ├── useEvents.ts
│   │   ├── useDashboard.ts
│   │   └── useSettings.ts
│   │
│   ├── store/
│   │   ├── authStore.ts           # Zustand — user, token, role
│   │   └── uiStore.ts             # Zustand — sidebar, theme, modals
│   │
│   ├── types/
│   │   ├── student.ts
│   │   ├── teacher.ts
│   │   ├── attendance.ts
│   │   ├── fee.ts
│   │   ├── event.ts
│   │   ├── auth.ts
│   │   └── common.ts              # ApiResponse, Pagination, etc.
│   │
│   ├── components/
│   │   ├── ui/                    # Generic reusable UI
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Table.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── DatePicker.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Loader.tsx
│   │   │   └── Pagination.tsx
│   │   │
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx       # Sidebar + header + content
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   └── Breadcrumb.tsx
│   │   │
│   │   └── shared/
│   │       ├── ProtectedRoute.tsx  # Auth + permission check
│   │       ├── RoleGuard.tsx       # Show/hide by role
│   │       ├── ClassSectionFilter.tsx
│   │       ├── StudentSelector.tsx
│   │       └── ConfirmDialog.tsx
│   │
│   ├── features/                  # Feature modules (pages + components)
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── ForgotPasswordPage.tsx
│   │   │   └── ResetPasswordPage.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── TeacherDashboard.tsx
│   │   │   └── widgets/
│   │   │       ├── StudentCountCard.tsx
│   │   │       ├── AttendanceChart.tsx
│   │   │       ├── FeeCollectionChart.tsx
│   │   │       ├── RecentActivity.tsx
│   │   │       └── UpcomingEvents.tsx
│   │   │
│   │   ├── students/
│   │   │   ├── StudentListPage.tsx
│   │   │   ├── StudentDetailPage.tsx
│   │   │   ├── AdmissionForm.tsx
│   │   │   ├── PromotionPage.tsx
│   │   │   └── components/
│   │   │       ├── StudentTable.tsx
│   │   │       ├── StudentFilters.tsx
│   │   │       └── DocumentUpload.tsx
│   │   │
│   │   ├── teachers/
│   │   │   ├── TeacherListPage.tsx
│   │   │   ├── TeacherDetailPage.tsx
│   │   │   ├── TeacherForm.tsx
│   │   │   └── AssignmentManager.tsx
│   │   │
│   │   ├── attendance/
│   │   │   ├── MarkAttendancePage.tsx
│   │   │   ├── AttendanceReportPage.tsx
│   │   │   └── components/
│   │   │       ├── AttendanceGrid.tsx
│   │   │       └── AttendanceCalendar.tsx
│   │   │
│   │   ├── fees/
│   │   │   ├── FeeStructurePage.tsx
│   │   │   ├── FeeCollectionPage.tsx
│   │   │   ├── StudentFeePage.tsx
│   │   │   ├── FeeReportPage.tsx
│   │   │   └── components/
│   │   │       ├── PaymentForm.tsx
│   │   │       ├── InstallmentTable.tsx
│   │   │       └── ReceiptView.tsx
│   │   │
│   │   ├── events/
│   │   │   ├── EventListPage.tsx
│   │   │   ├── EventDetailPage.tsx
│   │   │   ├── EventForm.tsx
│   │   │   └── GalleryView.tsx
│   │   │
│   │   ├── settings/
│   │   │   ├── SchoolSettingsPage.tsx
│   │   │   ├── AcademicYearPage.tsx
│   │   │   ├── ClassSectionPage.tsx
│   │   │   └── SubjectPage.tsx
│   │   │
│   │   └── users/
│   │       └── UserManagementPage.tsx
│   │
│   ├── router/
│   │   ├── index.tsx              # Route definitions
│   │   └── routes.ts             # Route path constants
│   │
│   └── utils/
│       ├── permissions.ts         # hasPermission() helper
│       ├── formatters.ts          # Date, currency formatting
│       └── constants.ts
│
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

### Routing

```typescript
// Simplified route structure
/login
/forgot-password
/reset-password

/dashboard                    # Redirects to admin or teacher dashboard based on role

/students                     # List
/students/new                 # Admission form
/students/:id                 # Detail / Edit
/students/promote             # Bulk promotion

/teachers                     # List
/teachers/new
/teachers/:id

/attendance                   # Mark attendance
/attendance/reports           # Reports

/fees/structures              # Fee structures
/fees/collection              # Record payments
/fees/students/:id            # Student fee detail
/fees/reports                 # Fee reports

/events                       # List
/events/new
/events/:id

/settings                     # School settings
/settings/academic-years
/settings/classes
/settings/subjects

/users                        # User management
```

### State Management Strategy

| What | Where | Why |
|---|---|---|
| Server data (students, attendance, fees) | **TanStack Query** | Caching, refetching, pagination, mutations |
| Auth state (user, token) | **Zustand** | Persistent across routes, fast access |
| UI state (sidebar, modals) | **Zustand** | Simple, no boilerplate |
| Form state | **React Hook Form + Zod** | Validation, performance |

### Axios Interceptors

```typescript
// httpClient.ts
// Request interceptor: Attach accessToken from Zustand store
// Response interceptor:
//   - On 401: Try /auth/refresh
//   - If refresh succeeds: retry original request
//   - If refresh fails: redirect to /login
//   - On other errors: throw with standardized format
```

---

## 10. System Design Diagrams

### 10.1 Overall System Architecture

```
┌─────────────────────────────────────────────────┐
│                   CLIENT (Browser)               │
│                                                  │
│  React + TypeScript + Vite                       │
│  ┌────────┐ ┌──────────┐ ┌───────────────────┐  │
│  │Zustand │ │ TanStack │ │ React Hook Form   │  │
│  │ Store  │ │  Query   │ │ + Zod             │  │
│  └────────┘ └──────────┘ └───────────────────┘  │
│           │                                      │
│           │ HTTPS (Axios)                        │
└───────────┼──────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────┐
│              BACKEND (Node.js + Express + TS)    │
│                                                  │
│  ┌──────────────────────────────────────────┐   │
│  │ Middleware Layer                          │   │
│  │ Rate Limit → Auth → Permission → Validate│   │
│  └──────────────────────────────────────────┘   │
│                    │                             │
│  ┌─────────────────▼────────────────────────┐   │
│  │ Module Layer                              │   │
│  │ Controller → Service → Model              │   │
│  └──────────────────────────────────────────┘   │
│         │              │              │          │
│         ▼              ▼              ▼          │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐    │
│  │ MongoDB  │   │  Redis   │   │  BullMQ  │    │
│  │          │   │ (cache)  │   │ (queues) │    │
│  └──────────┘   └──────────┘   └──────────┘    │
│                                      │          │
│                              ┌───────▼───────┐  │
│                              │   Workers     │  │
│                              │ WhatsApp,     │  │
│                              │ Reports       │  │
│                              └───────┬───────┘  │
│                                      │          │
└──────────────────────────────────────┼──────────┘
                                       │
                              ┌────────▼────────┐
                              │  WhatsApp API   │
                              │  (Wati/Interakt)│
                              └─────────────────┘
```

### 10.2 Authentication Flow

```
┌────────┐                   ┌─────────┐                 ┌──────────┐
│ React  │                   │ Express │                 │ MongoDB  │
│ Client │                   │ Server  │                 │          │
└───┬────┘                   └────┬────┘                 └─────┬────┘
    │                              │                            │
    │ POST /auth/login             │                            │
    │ { username, password }       │                            │
    │─────────────────────────────→│                            │
    │                              │ Find user by username      │
    │                              │───────────────────────────→│
    │                              │ User document              │
    │                              │←───────────────────────────│
    │                              │                            │
    │                              │ bcrypt.compare(password)   │
    │                              │ Generate accessToken (JWT) │
    │                              │ Generate refreshToken      │
    │                              │ Store refreshToken         │
    │                              │───────────────────────────→│
    │                              │                            │
    │ { user, accessToken }        │                            │
    │ + Set-Cookie: refreshToken   │                            │
    │←─────────────────────────────│                            │
    │                              │                            │
    │ Store accessToken in         │                            │
    │ Zustand (memory)             │                            │
    │                              │                            │
    │ GET /api/students            │                            │
    │ Authorization: Bearer <token>│                            │
    │─────────────────────────────→│                            │
    │                              │ passport-jwt verify        │
    │                              │ authorize('students:read') │
    │                              │ → proceed                  │
```

### 10.3 Attendance Flow

```
┌──────────┐        ┌─────────┐       ┌────────┐      ┌────────┐
│ Teacher  │        │ Backend │       │ MongoDB│      │ BullMQ │
│ (React)  │        │         │       │        │      │ Queue  │
└────┬─────┘        └────┬────┘       └───┬────┘      └───┬────┘
     │                    │               │                │
     │ GET /students      │               │                │
     │ ?classId&sectionId │               │                │
     │───────────────────→│               │                │
     │                    │ Query students│                │
     │                    │──────────────→│                │
     │ Student list       │               │                │
     │←───────────────────│               │                │
     │                    │               │                │
     │ Teacher marks      │               │                │
     │ each student       │               │                │
     │                    │               │                │
     │ POST /attendance   │               │                │
     │ { records[] }      │               │                │
     │───────────────────→│               │                │
     │                    │ Bulk insert   │                │
     │                    │ attendance    │                │
     │                    │──────────────→│                │
     │                    │               │                │
     │                    │ Find absent   │                │
     │                    │ students      │                │
     │                    │               │                │
     │                    │ Queue WhatsApp│                │
     │                    │ for each      │                │
     │                    │ absent parent │                │
     │                    │───────────────────────────────→│
     │                    │               │                │
     │ { success: true }  │               │                │
     │←───────────────────│               │                │
     │                    │               │                │
     │                    │               │    ┌──────────┐│
     │                    │               │    │ Worker   ││
     │                    │               │    │ picks up ││
     │                    │               │    │ jobs     ││
     │                    │               │    └────┬─────┘│
     │                    │               │         │      │
     │                    │               │         ▼      │
     │                    │               │  WhatsApp API  │
     │                    │               │  Send to parent│
```

### 10.4 Fee Payment Flow

```
Admin opens student fee page
     │
     ▼
GET /fees/students/:studentId
     │
     ▼
Backend returns installments with statuses
     │
     ▼
Admin selects installment → clicks "Record Payment"
     │
     ▼
POST /fees/payments
{
  studentId, installmentId,
  amount, paymentMode, transactionId
}
     │
     ▼
Service Layer:
  1. Validate installment exists & belongs to student
  2. Calculate: paidAmount + newPayment <= netAmount
  3. Generate receiptNo (REC-2526-0001)
  4. Create feePayment document
  5. Update installment: paidAmount, balance, status
  6. If fully paid → status = "paid"
  7. If partial → status = "partial"
  8. Queue WhatsApp: "Payment received ₹X for [StudentName]"
  9. Audit log
     │
     ▼
Return { payment, receipt }
```

### 10.5 WhatsApp Automation Flow

```
┌──────────────┐     ┌──────────┐     ┌──────────┐     ┌──────────────┐
│ Trigger      │     │  BullMQ  │     │  Worker  │     │ WhatsApp API │
│ (Service)    │     │  Queue   │     │          │     │ (Provider)   │
└──────┬───────┘     └────┬─────┘     └────┬─────┘     └──────┬───────┘
       │                  │                │                    │
       │ Add job:         │                │                    │
       │ {phone, template,│                │                    │
       │  variables}      │                │                    │
       │─────────────────→│                │                    │
       │                  │                │                    │
       │                  │ Worker picks   │                    │
       │                  │ up job         │                    │
       │                  │───────────────→│                    │
       │                  │                │                    │
       │                  │                │ POST to provider   │
       │                  │                │───────────────────→│
       │                  │                │                    │
       │                  │                │ Response           │
       │                  │                │←───────────────────│
       │                  │                │                    │
       │                  │                │ Update             │
       │                  │                │ whatsappLogs       │
       │                  │                │ status: sent       │
       │                  │                │                    │
       │                  │                │ If failed:         │
       │                  │                │ retry (max 3)      │
       │                  │                │ with backoff       │
       │                  │                │ 1min → 5min → 15min│
```

**Message Types & Triggers:**

| Message | Trigger | Template Variables |
|---|---|---|
| Attendance Absent | Attendance marked absent | studentName, class, date |
| Fee Due Reminder | Cron job (days before due) | studentName, amount, dueDate |
| Fee Overdue | Cron job (after due date) | studentName, amount, overdueDays, fine |
| Fee Payment Received | Payment recorded | studentName, amount, receiptNo, balance |
| Admission Confirmation | Student admitted | studentName, class, admissionNo |
| Event Announcement | Event created | eventTitle, date, venue |
| Emergency | Admin sends manually | message |

**Queue Configuration:**
- **Queue name:** `whatsapp-messages`
- **Concurrency:** 5 (avoid API rate limits)
- **Retry:** 3 attempts, exponential backoff
- **Messages are ASYNCHRONOUS** — always queued, never sent inline

### 10.6 Media Upload Flow

```
Client                 Backend               S3/Cloudinary
  │                      │                        │
  │ POST /upload         │                        │
  │ (multipart/form)     │                        │
  │─────────────────────→│                        │
  │                      │ Multer validates:      │
  │                      │ - File size (<5MB img,  │
  │                      │   <50MB video)         │
  │                      │ - MIME type whitelist   │
  │                      │ - Rename: uuid.ext     │
  │                      │                        │
  │                      │ Upload to S3           │
  │                      │───────────────────────→│
  │                      │                        │
  │                      │ Return URL             │
  │                      │←───────────────────────│
  │                      │                        │
  │ { url, thumbnailUrl }│                        │
  │←─────────────────────│                        │
```

**Storage Strategy:**

| Phase | Storage | CDN |
|---|---|---|
| MVP | Cloudinary free tier (images) + local disk | Cloudinary built-in |
| Production | AWS S3 | CloudFront |

**File Naming:** `{module}/{year}/{month}/{uuid}.{ext}`  
Example: `students/2025/07/a1b2c3d4.jpg`

**Compression:**
- Images: Sharp.js → resize to max 1200px wide, quality 80%, WebP
- Thumbnails: 300px wide
- Videos: Accept as-is (Phase 1), transcode later

---

## 11. Dashboard Design

### Admin Dashboard KPIs

| Widget | Data Source | Cache |
|---|---|---|
| Total Students (active) | `students.countDocuments({ status: 'active' })` | Redis, 1 hour |
| Today's Attendance | `attendance.aggregate` (present/absent/total) | Redis, 10 min |
| Fee Collection This Month | `feePayments.aggregate` (sum by current month) | Redis, 30 min |
| Pending Fees | `feeInstallments.aggregate` (status: overdue/due) | Redis, 30 min |
| Class-wise Strength | `students.aggregate` (group by class) | Redis, 1 hour |
| Upcoming Events | `events.find` (next 5 upcoming) | Redis, 1 hour |
| Recent Activity | `auditLogs.find` (last 10) | No cache |
| Today's Birthdays | `students.find` (DOB match today) | Redis, 24 hr |

### Teacher Dashboard KPIs

| Widget | Data Source |
|---|---|
| My Classes | `teacherAssignments` for logged-in teacher |
| Today's Attendance Status | Which classes have I marked today? |
| My Students Count | Students in my assigned classes |
| Upcoming Events | Same as admin |
| My Recent Activity | `auditLogs` filtered by userId |

---

## 12. Reports Module

| Report | Filters | Output |
|---|---|---|
| Daily Attendance | Date, Class, Section | Table + PDF |
| Monthly Attendance | Month, Class, Section, Student | Table + Excel |
| Student Attendance Summary | Student, Date Range | Table + PDF |
| Fee Collection | Date Range, Payment Mode | Table + Excel |
| Pending/Overdue Fees | Class, Academic Year | Table + Excel |
| Student Strength | Academic Year, Class | Table + PDF |
| Student List | Class, Section, Status | Table + Excel |

**Report Generation:**
- Small reports (<500 rows): Generated inline, returned immediately
- Large reports: Queued via BullMQ → generate PDF/Excel in worker → store in S3 → notify admin

---

## 13. Notification Center Architecture

```
┌────────────────┐
│  Event Source   │ (attendance marked, payment received, event created)
│  (any module)  │
└───────┬────────┘
        │ Emit event
        ▼
┌────────────────┐
│  Notification  │
│   Service      │  Determines: WHO to notify, WHAT channel, WHICH template
└───────┬────────┘
        │
        ├──── WhatsApp Queue ──→ WhatsApp Worker ──→ WhatsApp API
        │
        ├──── Email Queue ──→ Email Worker ──→ SMTP (Phase 2)
        │
        └──── Push Queue ──→ Push Worker ──→ FCM (Phase 3)
```

**Event-driven pattern:**
```typescript
// In attendance.service.ts
await this.markAttendance(records);
eventEmitter.emit('attendance:marked', { absentStudents, date, classId });

// In notification.service.ts (listener)
eventEmitter.on('attendance:marked', async ({ absentStudents }) => {
  for (const student of absentStudents) {
    await whatsappQueue.add('send-message', {
      phone: student.whatsappNo,
      template: 'attendance_absent',
      variables: { studentName: student.firstName, date, className }
    });
  }
});
```

---

# Part 4 — Security, Scalability, Deployment & Roadmap

---

## 14. Security Architecture

| Area | Implementation |
|---|---|
| **Password Storage** | bcrypt, 12 salt rounds |
| **JWT** | HS256 (MVP), RS256 (production). Access: 1hr, Refresh: 7 days |
| **Input Validation** | Zod schemas on every endpoint, sanitize HTML inputs |
| **Rate Limiting** | express-rate-limit: 100 req/min general, 5 req/15min login |
| **Helmet** | Set security headers (CSP, HSTS, X-Frame-Options) |
| **CORS** | Whitelist frontend origin only |
| **File Upload** | Whitelist MIME types, max size limits, rename files (no original names) |
| **SQL/NoSQL Injection** | Mongoose parameterized queries, sanitize `$` operators (express-mongo-sanitize) |
| **XSS** | Sanitize user input (xss-clean), CSP headers |
| **Audit Logs** | Every create/update/delete logged with user, timestamp, changes |
| **Sensitive Data** | Aadhaar encrypted at rest, passwords never returned in API |
| **Environment** | Secrets in `.env`, never committed. Use validation (envalid) on startup |

---

## 15. Scalability Plan

### Current Target: ~1000 Students

At this scale, everything runs on a **single server**. No sharding, no microservices, no Kubernetes.

### What to Design Now (Even If Not Needed Yet)

| Practice | Why |
|---|---|
| Indexes on all query patterns | Prevents slow queries as data grows |
| Pagination everywhere | Never load all students at once |
| Queue for async work | WhatsApp sending doesn't block API response |
| Redis caching for dashboards | Avoids expensive aggregation on every page load |
| Soft deletes | Data recovery, audit compliance |
| Stateless API | Can add a second server behind a load balancer later |

### Scaling Path (If Needed)

| Scale | Architecture |
|---|---|
| **100–1000 students** | Single VPS (2 CPU, 4GB RAM). MongoDB on same server or Atlas free/shared. |
| **1000–5000 students** | Separate DB server (Atlas M10+). Add Redis for caching. CDN for media. |
| **5000–10000 students** | Load balancer + 2 API servers. MongoDB replica set. Separate worker server for queues. |

---

## 16. Deployment Architecture

### MVP Deployment

```
┌──────────────────────────────────────────────┐
│              VPS (e.g., DigitalOcean 4GB)     │
│                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Nginx   │  │ Node.js  │  │  Redis   │   │
│  │ (reverse │→ │ Express  │  │          │   │
│  │  proxy)  │  │ :5000    │  │ :6379    │   │
│  └──────────┘  └──────────┘  └──────────┘   │
│       │                                      │
│       │ Serves React build (static files)    │
│                                              │
└──────────────────────────────────────────────┘
          │
          ▼
┌──────────────────┐       ┌──────────────────┐
│  MongoDB Atlas   │       │  Cloudinary      │
│  (Free/Shared)   │       │  (Media)         │
└──────────────────┘       └──────────────────┘
```

### Production Deployment

| Component | Service | Why |
|---|---|---|
| Frontend | Vercel / Netlify | Free, CDN, auto-deploy |
| Backend | Railway / Render / DigitalOcean App Platform | Easy, auto-scaling |
| Database | MongoDB Atlas (M10) | Managed, backups, monitoring |
| Redis | Redis Cloud (free tier) / Upstash | Managed |
| Media | AWS S3 + CloudFront | Scalable, cheap |
| WhatsApp | Wati / Interakt | Official BSP |
| Domain | Any registrar | |
| SSL | Let's Encrypt (auto via platform) | |

### Environment Variables

```
# Server
NODE_ENV=production
PORT=5000
API_VERSION=v1

# Database
MONGODB_URI=mongodb+srv://...
REDIS_URL=redis://...

# Auth
JWT_SECRET=<strong-random-string>
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_EXPIRES_IN=7d

# WhatsApp
WHATSAPP_API_URL=https://...
WHATSAPP_API_KEY=...

# Storage
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# Frontend URL (for CORS)
CLIENT_URL=https://school.example.com
```

### Backup Strategy

| What | How | Frequency |
|---|---|---|
| MongoDB | Atlas automated backups | Daily, 7-day retention |
| Media files | S3 versioning | Automatic |
| Environment | Documented in `.env.example` | Manual |

### Logging & Monitoring

| Tool | Purpose |
|---|---|
| Winston | Structured logging (JSON) |
| Morgan | HTTP request logging |
| MongoDB Atlas | DB monitoring, slow query alerts |
| UptimeRobot (free) | Uptime monitoring + alerts |
| Sentry (free tier) | Error tracking |

---

## 17. Development Roadmap

### Phase 1 — Foundation & MVP (Weeks 1–8)

| Week | Milestone | Details |
|---|---|---|
| **1** | Project Setup | Initialize repos (client + server), TypeScript config, ESLint, Prettier, folder structure, Git |
| **1** | Database Setup | MongoDB Atlas, Mongoose connection, base model plugin (timestamps, soft delete) |
| **2** | Auth Module | User model, Passport.js local+JWT, login, refresh, logout, password reset |
| **2** | RBAC | Permission constants, authorize middleware, role-permission mapping |
| **3** | Settings Module | School settings, academic years, classes, sections, subjects — CRUD |
| **3** | Seed Scripts | Default admin user, sample academic year, classes |
| **4** | Student Module | Admission, profile CRUD, documents, status management, search, filters |
| **4** | Teacher Module | Teacher CRUD, user creation, assignments |
| **5** | Attendance Module | Mark (bulk), edit, view, daily/monthly reports |
| **5** | WhatsApp Integration | Template setup, BullMQ queue, worker, attendance notifications |
| **6** | Fee Module | Structures, installments, payments, receipts, discounts |
| **6** | Fee Reminders | Cron job for due/overdue, WhatsApp reminders |
| **7** | Events & Gallery | Event CRUD, media upload (Cloudinary), gallery |
| **7** | Dashboard | Admin dashboard with KPI widgets |
| **8** | Polish & Deploy | Bug fixes, testing, deploy to staging |

### Phase 2 — Advanced Features (Weeks 9–14)

| Week | Milestone |
|---|---|
| **9–10** | Exams & Marks — exam creation, marks entry, grade calculation |
| **11** | Homework — create, list, parent notifications |
| **11–12** | Timetable — slot management, teacher timetable, clash detection |
| **13** | Reports — PDF/Excel generation, async report jobs |
| **14** | Teacher Dashboard, notification center |

### Phase 3 — Future Expansion

| Feature | Estimate |
|---|---|
| Parent Portal (read-only) | 3–4 weeks |
| Accountant/Receptionist roles | 1–2 weeks |
| Online Fee Payment (Razorpay) | 2–3 weeks |
| SMS integration | 1 week |
| Library Management | 3–4 weeks |
| Transport Management | 3–4 weeks |
| Mobile App (React Native) | 8–12 weeks |

### Implementation Order & Dependencies

```
Week 1–2: Auth + RBAC ────────────────────────┐
                                               ▼
Week 3: Settings (academic year, classes) ─────┐
                                               ▼
Week 4: Students ──────────────────────────────┤
Week 4: Teachers ──────────────────────────────┤
                                               ▼
Week 5: Attendance ────────────────────────────┤
Week 5: WhatsApp ──────────────────────────────┤
                                               ▼
Week 6: Fees ──────────────────────────────────┤
                                               ▼
Week 7: Events + Gallery ──────────────────────┤
Week 7: Dashboard ─────────────────────────────┘
```

> [!IMPORTANT]
> **Do NOT start with attendance or fees.** Build auth → settings → students → teachers first. Everything depends on having classes, sections, and students in the system.

---

## 18. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| WhatsApp API costs | High volume = high cost | Batch messages, limit reminders, provide opt-out |
| WhatsApp template rejection | Can't send messages | Submit templates early, follow Meta guidelines |
| Data loss | Catastrophic | Daily backups, soft deletes, audit logs |
| Slow queries at scale | Bad UX | Indexes designed upfront, pagination, caching |
| Single admin dependency | Can't manage if admin is unavailable | Allow multiple admin users |
| Scope creep | Delays everything | Stick to phase milestones, defer extras |
| File storage costs | Grows with media | Compress images, set upload limits, purge old files |

---

## 19. Future ERP Expansion Path

These modules can be added **without changing existing architecture** — just add a new folder under `modules/`:

| Module | Key Collections | Depends On |
|---|---|---|
| **Library** | books, bookIssues | students |
| **Transport** | vehicles, routes, routeStudents | students |
| **Hostel** | rooms, roomAllocations | students |
| **HR & Payroll** | employees, salaries, leaves | teachers (extended) |
| **Inventory** | items, purchases, stock | settings |
| **Visitor Management** | visitors | — |
| **Online Exams** | questionBanks, onlineExams, responses | exams |
| **Communication** | announcements, circulars | users |
| **Certificate Generator** | certificateTemplates | students |

Each module follows the same pattern: `model → service → controller → routes → validation`. No existing code needs modification.

---

> [!TIP]
> **Start building in this order:**
> 1. Set up both repos with TypeScript + folder structure
> 2. Auth module (login works end-to-end)
> 3. Settings (can create academic year, classes, sections)
> 4. Students (can admit a student)
> 5. Then layer on attendance, fees, WhatsApp one by one
