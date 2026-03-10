# EduEnroll - Student Course Enrollment & Management System

A full-featured Angular 17 application for managing student course enrollments with Angular Material UI.

## 🚀 Quick Start

### Prerequisites
- Node.js v18+ 
- npm v9+
- Angular CLI v17+

### Installation

```bash
# 1. Clone/download the project
cd student-enrollment-app

# 2. Install dependencies
npm install

# 3. Install Angular CLI globally (if not installed)
npm install -g @angular/cli@17

# 4. Run development server
ng serve

# 5. Open browser
# Navigate to http://localhost:4200
```

## 🏗️ Architecture Overview

```
src/
├── app/
│   ├── components/
│   │   ├── navbar/              # Navigation toolbar
│   │   ├── dashboard/           # Overview statistics
│   │   ├── student-list/        # Students table + add dialog
│   │   ├── student-detail/      # Individual student profile
│   │   ├── course-list/         # Course catalog cards
│   │   └── enroll-student/      # Enrollment form
│   ├── services/
│   │   ├── student.service.ts   # Student CRUD + BehaviorSubject
│   │   ├── course.service.ts    # Course data management
│   │   ├── enrollment.service.ts# Enrollment logic
│   │   └── auth.service.ts      # Simulated authentication
│   ├── models/
│   │   ├── student.model.ts     # Student interface + class
│   │   ├── course.model.ts      # Course interface + class
│   │   └── enrollment.model.ts  # Enrollment interface + class
│   ├── guards/
│   │   └── auth.guard.ts        # Route protection
│   ├── interceptors/
│   │   └── http-error.interceptor.ts
│   ├── pipes/
│   │   ├── filter.pipe.ts       # Generic search filter
│   │   └── truncate.pipe.ts     # Text truncation
│   ├── directives/
│   │   └── highlight-limited.directive.ts
│   ├── app.routes.ts            # Lazy-loaded routes
│   └── app.config.ts            # App configuration
└── assets/
    └── data/db.json             # Mock database
```

## 📍 Routes

| Route | Component | Guard |
|-------|-----------|-------|
| `/` | Redirects to /dashboard | - |
| `/dashboard` | DashboardComponent | - |
| `/students` | StudentListComponent | - |
| `/students/:id` | StudentDetailComponent | - |
| `/courses` | CourseListComponent | - |
| `/enroll` | EnrollStudentComponent | authGuard |

## ✨ Features

### Dashboard
- Statistics cards: total students, courses, enrollments, average GPA
- Recent students list with status
- Course capacity progress bars
- Quick action buttons

### Student Management
- Searchable, sortable, paginated table using MatTable
- Filter by department, status, and text search
- Add student via reactive form dialog with full validation
- View detailed student profile with enrolled courses
- Delete student with confirmation

### Course Catalog
- Card-based grid layout
- Filter by department, status, category
- Real-time seat availability with color-coded progress bars
- Custom directive highlights limited-seat courses
- Custom TruncatePipe for description text

### Enrollment System
- Reactive form with live validation
- Student and course selector with live preview cards
- Already-enrolled detection and prevention
- Enrollment guidelines sidebar
- Recent enrollments sidebar

## 🛠️ Tech Stack

- **Framework**: Angular 17 (Standalone Components, Lazy Loading)
- **Language**: TypeScript 5.2
- **UI**: Angular Material 17 (MatTable, MatDialog, MatStepper, MatSnackBar, etc.)
- **State**: RxJS BehaviorSubjects for reactive data
- **Forms**: Reactive Forms with full validation
- **Routing**: Angular Router with lazy loading + route guards
- **Data**: Static JSON (easily replaceable with HTTP API)

## 🔧 Running with JSON Server (Optional)

For a real mock API:
```bash
npm install -g json-server
npm run json-server
# API runs at http://localhost:3000
```

## 🧪 Build for Production

```bash
ng build --configuration production
# Output in dist/student-enrollment-app/
```
