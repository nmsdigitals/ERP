# Superior Colleges LMS

## Project Overview
**Superior Colleges LMS** is a comprehensive, multi-campus Learning Management System built for Superior Group of Colleges. It provides a centralized platform for managing the complete education hierarchy from cities and campuses down to individual students.

## Live Demo
- **Application URL**: http://localhost:3000 (sandbox)
- **Platform**: Cloudflare Pages + Hono Framework

## Demo Credentials
| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@superior.edu.pk | admin123 |
| City Admin | karachi@superior.edu.pk | city123 |
| Campus Admin | campus@superior.edu.pk | campus123 |
| Faculty | faculty@superior.edu.pk | faculty123 |
| Student | student@superior.edu.pk | student123 |

## Features Implemented ✅

### Authentication & Roles
- Session-based authentication with 7-day expiry
- 5 role types: Super Admin, City Admin, Campus Admin, Faculty, Student
- Role-based dashboard views and navigation
- Scoped data access per hierarchy level

### Hierarchy Management
- **City → Campus → Class/Section → Course** full hierarchy
- 3 cities (Karachi, Lahore, Islamabad)
- 4 campuses with sections/classes
- Role-scoped data visibility

### Course Delivery
- Course cards with thumbnail, status badges, campus info
- Video player (YouTube embed) with **skip/seek blocker** overlay for students
- Manual "Mark as Watched" button for demo (simulates 80% threshold tracking)
- Sequential lesson unlocking (must complete previous lesson/quiz first)
- Resource file attachments per lesson

### Gated Learning Path (Strict Enforcement)
- 🎥 **Video → 80% watch threshold** → Quiz unlocks
- 📝 **Quiz passed** → Assignment unlocks
- 🔒 All gates enforced server-side in API
- Students cannot skip or reorder learning path

### Quiz Engine
- Multiple-choice questions (A, B, C, D)
- Auto-grading with score calculation
- Configurable passing score (default 60%)
- Attempt limits enforced
- No negative marking
- Answer review shown after submission

### Assignment Engine
- Text submissions + optional file name
- Teacher grading with score (0-100) + feedback
- Status: Submitted → Graded / Returned (Rework)
- Assignment locked until quiz passed

### Notification System
- Hierarchy-wise broadcasts: Global, City, Campus, Section, Course, Individual
- 3 types: Info, Warning, Urgent
- Read-state tracking per user
- Unread badge indicator in topbar

### User Management
- Add/edit users with role assignment
- Toggle user active/inactive status
- Search and filter by role
- Campus/city assignment

### Enrollments
- Enroll students to courses (teacher/admin only)
- Remove enrollments
- View enrollment history with enrolled-by tracking

### Submissions & Grading
- Faculty view of all submissions across their courses
- Grade form with score + feedback + status
- Rework state for returned assignments

### Reports & Analytics
- Platform overview statistics (Chart.js doughnut + bar charts)
- Course performance table
- Per-role filtered stats

### Audit Logs
- All critical actions logged: CREATE, UPDATE, ENROLL, SUBMIT, GRADE
- Viewable by Super Admin and Campus Admin

### Student Dashboard
- Continue Learning section with quick course access
- Progress tracking with per-course breakdown
- Grade history for graded submissions
- Notification center

## Technology Stack
- **Backend**: Hono v4 (TypeScript) on Cloudflare Workers runtime
- **Frontend**: Vanilla JS + Tailwind CSS CDN + FontAwesome + Chart.js
- **Deployment**: Cloudflare Pages (Wrangler + Vite build)
- **Storage**: In-memory data store with seed data (stateless per worker instance)

## Data Architecture
### Hierarchy
```
City → Campus → Class/Section → Course → Lesson → Quiz/Assignment
```
### Key Models
- User (with role + cityId/campusId/sectionIds scoping)
- Course (with campus, section, faculty mapping)
- Lesson (video URL, duration, resources)
- Quiz (questions, auto-grading, attempt limits)
- Assignment (due date, quiz gate, max score)
- VideoProgress (per student, per lesson)
- QuizAttempt (answers, score, passed flag)
- AssignmentSubmission (text, file, grade, feedback)
- Notification (scoped, read tracking)
- AuditLog (timestamped action trail)

## Out of Scope (Phase 2+)
- Department/Program/Term/Semester tracking
- Attendance management
- Mobile app
- File upload storage (R2/S3)
- Bulk Excel import/export
- Real-time progress from YouTube API
- D1 persistent database (uses in-memory for demo)

## Deployment
```bash
npm run build
npx wrangler pages deploy dist --project-name superior-lms
```

**Last Updated**: April 2026
