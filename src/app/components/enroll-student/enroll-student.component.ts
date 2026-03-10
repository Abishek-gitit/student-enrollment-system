import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatStepperModule } from '@angular/material/stepper';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';
import { StudentService } from '../../services/student.service';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';
import { Student } from '../../models/student.model';
import { Course } from '../../models/course.model';

@Component({
  selector: 'app-enroll-student',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatStepperModule, MatDividerModule,
    MatChipsModule, MatSnackBarModule, MatProgressBarModule, MatDialogModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Course Enrollment</h1>
          <p class="page-subtitle">Enroll a student in a course</p>
        </div>
        <a mat-button routerLink="/courses" color="primary">
          <mat-icon>arrow_back</mat-icon> Back to Courses
        </a>
      </div>

      <div class="enrollment-layout">
        <!-- Enrollment Form -->
        <mat-card class="enrollment-card">
          <mat-card-header>
            <mat-icon mat-card-avatar class="header-icon">how_to_reg</mat-icon>
            <mat-card-title>Enrollment Form</mat-card-title>
            <mat-card-subtitle>Complete the form below to enroll</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <form [formGroup]="enrollForm" class="enroll-form">

              <!-- Student Selection (Reactive Form) -->
              <h3 class="section-title">
                <mat-icon>person</mat-icon> Student Information
              </h3>
              <mat-form-field appearance="outline" class="full-field">
                <mat-label>Select Student *</mat-label>
                <mat-select formControlName="studentId" (selectionChange)="onStudentChange()">
                  <mat-option *ngFor="let student of students" [value]="student.id">
                    {{ student.firstName }} {{ student.lastName }} ({{ student.department }})
                  </mat-option>
                </mat-select>
                <mat-error *ngIf="f['studentId'].hasError('required')">Please select a student</mat-error>
              </mat-form-field>

              <div *ngIf="selectedStudent" class="student-preview">
                <div class="preview-avatar" [ngClass]="'avatar-' + (selectedStudent.id % 5)">
                  {{ selectedStudent.firstName[0] }}{{ selectedStudent.lastName[0] }}
                </div>
                <div class="preview-info">
                  <p class="preview-name">{{ selectedStudent.firstName }} {{ selectedStudent.lastName }}</p>
                  <p class="preview-meta">{{ selectedStudent.department }} · Year {{ selectedStudent.year }} · GPA: {{ selectedStudent.gpa }}</p>
                  <p class="preview-courses">Currently enrolled in {{ selectedStudent.enrolledCourses.length }} course(s)</p>
                </div>
              </div>

              <mat-divider class="section-divider"></mat-divider>

              <!-- Course Selection -->
              <h3 class="section-title">
                <mat-icon>menu_book</mat-icon> Course Selection
              </h3>
              <mat-form-field appearance="outline" class="full-field">
                <mat-label>Select Course *</mat-label>
                <mat-select formControlName="courseId" (selectionChange)="onCourseChange()">
                  <mat-option *ngFor="let course of availableCourses" [value]="course.id"
                    [disabled]="course.status === 'closed' || isAlreadyEnrolled(course.id)">
                    {{ course.code }} - {{ course.name }}
                    <span *ngIf="course.status === 'closed'"> (CLOSED)</span>
                    <span *ngIf="isAlreadyEnrolled(course.id)"> (ENROLLED)</span>
                    <span *ngIf="course.status === 'waitlist'"> (WAITLIST)</span>
                  </mat-option>
                </mat-select>
                <mat-error *ngIf="f['courseId'].hasError('required')">Please select a course</mat-error>
              </mat-form-field>

              <div *ngIf="selectedCourse" class="course-preview">
                <div class="course-preview-header">
                  <span class="course-code-badge">{{ selectedCourse.code }}</span>
                  <mat-chip [ngClass]="'status-' + selectedCourse.status">{{ selectedCourse.status }}</mat-chip>
                </div>
                <h4 class="preview-course-name">{{ selectedCourse.name }}</h4>
                <p class="preview-course-meta">
                  <mat-icon>person</mat-icon> {{ selectedCourse.instructor }} &nbsp;
                  <mat-icon>star</mat-icon> {{ selectedCourse.credits }} credits &nbsp;
                  <mat-icon>event_seat</mat-icon> {{ selectedCourse.maxSeats - selectedCourse.enrolledCount }} seats left
                </p>
                <p class="preview-course-fee">
                  Fee: <strong>{{ selectedCourse.fee | currency:'INR':'symbol':'1.0-0' }}</strong>
                </p>
                <mat-progress-bar [value]="(selectedCourse.enrolledCount / selectedCourse.maxSeats)*100"
                  [color]="selectedCourse.status === 'open' ? 'primary' : 'warn'">
                </mat-progress-bar>
              </div>

              <mat-divider class="section-divider"></mat-divider>

              <!-- Notes (Template-driven feel using reactive) -->
              <h3 class="section-title">
                <mat-icon>notes</mat-icon> Additional Notes
              </h3>
              <mat-form-field appearance="outline" class="full-field">
                <mat-label>Notes (optional)</mat-label>
                <textarea matInput formControlName="notes" rows="3"
                  placeholder="Any special requirements or notes..."></textarea>
                <mat-hint>Maximum 300 characters</mat-hint>
                <mat-error *ngIf="f['notes'].hasError('maxlength')">Max 300 characters allowed</mat-error>
              </mat-form-field>

              <!-- Validation Summary -->
              <div *ngIf="errorMessage" class="error-banner">
                <mat-icon>error</mat-icon>
                {{ errorMessage }}
              </div>

              <div *ngIf="successMessage" class="success-banner">
                <mat-icon>check_circle</mat-icon>
                {{ successMessage }}
              </div>
            </form>
          </mat-card-content>
          <mat-card-actions class="form-actions">
            <button mat-button type="button" (click)="resetForm()">
              <mat-icon>refresh</mat-icon> Reset
            </button>
            <button mat-raised-button color="primary" (click)="submitEnrollment()"
              [disabled]="enrollForm.invalid || isSubmitting">
              <mat-icon>how_to_reg</mat-icon>
              {{ isSubmitting ? 'Enrolling...' : 'Confirm Enrollment' }}
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Side Info -->
        <div class="side-panel">
          <mat-card class="info-card">
            <mat-card-header>
              <mat-icon mat-card-avatar>info_outline</mat-icon>
              <mat-card-title>Enrollment Guidelines</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="guideline-item">
                <mat-icon color="primary">check</mat-icon>
                <p>Students can enroll in up to 6 courses per semester</p>
              </div>
              <div class="guideline-item">
                <mat-icon color="primary">check</mat-icon>
                <p>Enrollment deadline is the first 2 weeks of semester</p>
              </div>
              <div class="guideline-item">
                <mat-icon color="warn">warning</mat-icon>
                <p>Waitlisted students get enrolled if seats open up</p>
              </div>
              <div class="guideline-item">
                <mat-icon color="warn">warning</mat-icon>
                <p>Closed courses cannot accept new enrollments</p>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Recent Enrollments -->
          <mat-card class="recent-card">
            <mat-card-header>
              <mat-card-title>Recent Enrollments</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div *ngFor="let e of recentEnrollments" class="recent-item">
                <mat-icon class="recent-icon">person</mat-icon>
                <div class="recent-info">
                  <p class="recent-student">{{ getStudentName(e.studentId) }}</p>
                  <p class="recent-course">→ {{ getCourseName(e.courseId) }}</p>
                </div>
                <span class="recent-date">{{ e.enrollmentDate | date:'shortDate' }}</span>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
    .page-title { font-size: 2rem; font-weight: 700; margin: 0; color: #1a237e; font-family: 'DM Serif Display', serif; }
    .page-subtitle { color: #666; margin: 4px 0 0; }

    .enrollment-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; }
    .enrollment-card { border-radius: 16px !important; }
    .header-icon { background: #e3f2fd; color: #1976d2; border-radius: 50%; padding: 4px; }

    .enroll-form { padding: 8px 0; }
    .section-title { display: flex; align-items: center; gap: 8px; color: #1565c0; font-size: 0.95rem; font-weight: 600; margin: 16px 0 12px; text-transform: uppercase; letter-spacing: 0.5px; }
    .section-title mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .full-field { width: 100%; }
    .section-divider { margin: 20px 0; }

    .student-preview { display: flex; align-items: center; gap: 16px; padding: 16px; background: #f0f7ff; border-radius: 12px; margin-bottom: 8px; border: 1px solid #bbdefb; }
    .preview-avatar { width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; color: white; flex-shrink: 0; }
    .avatar-0 { background: #1976d2; } .avatar-1 { background: #388e3c; } .avatar-2 { background: #f57c00; }
    .avatar-3 { background: #7b1fa2; } .avatar-4 { background: #c62828; }
    .preview-name { font-weight: 700; margin: 0; font-size: 1rem; }
    .preview-meta { color: #555; font-size: 0.85rem; margin: 2px 0; }
    .preview-courses { color: #1976d2; font-size: 0.8rem; margin: 2px 0 0; }

    .course-preview { padding: 16px; background: #f9f9f9; border-radius: 12px; margin-top: 8px; border: 1px solid #e0e0e0; }
    .course-preview-header { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
    .course-code-badge { background: #1976d2; color: white; font-weight: 700; font-size: 0.8rem; padding: 4px 10px; border-radius: 6px; }
    .preview-course-name { font-weight: 700; margin: 0 0 8px; font-size: 1rem; }
    .preview-course-meta { color: #555; font-size: 0.85rem; display: flex; gap: 12px; align-items: center; margin-bottom: 4px; }
    .preview-course-meta mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .preview-course-fee { margin: 8px 0; font-size: 0.9rem; }
    .status-open { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .status-waitlist { background: #fff3e0 !important; color: #e65100 !important; }
    .status-closed { background: #fce4ec !important; color: #c62828 !important; }

    .error-banner { display: flex; align-items: center; gap: 8px; background: #fce4ec; color: #c62828; padding: 12px 16px; border-radius: 8px; margin-top: 16px; }
    .success-banner { display: flex; align-items: center; gap: 8px; background: #e8f5e9; color: #2e7d32; padding: 12px 16px; border-radius: 8px; margin-top: 16px; }

    .form-actions { display: flex; justify-content: flex-end; gap: 12px; padding: 8px 16px 16px !important; }

    .side-panel { display: flex; flex-direction: column; gap: 20px; }
    .info-card, .recent-card { border-radius: 12px !important; }
    .guideline-item { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 12px; }
    .guideline-item mat-icon { flex-shrink: 0; margin-top: 2px; }
    .guideline-item p { margin: 0; font-size: 0.875rem; color: #444; }

    .recent-item { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
    .recent-icon { color: #1976d2; font-size: 20px; width: 20px; height: 20px; }
    .recent-info { flex: 1; }
    .recent-student { font-weight: 600; margin: 0; font-size: 0.85rem; }
    .recent-course { color: #555; font-size: 0.8rem; margin: 2px 0 0; }
    .recent-date { font-size: 0.75rem; color: #888; }

    @media (max-width: 960px) { .enrollment-layout { grid-template-columns: 1fr; } }
  `]
})
export class EnrollStudentComponent implements OnInit {
  enrollForm: FormGroup;
  students: Student[] = [];
  courses: Course[] = [];
  availableCourses: Course[] = [];
  selectedStudent: Student | null = null;
  selectedCourse: Course | null = null;
  recentEnrollments: any[] = [];
  errorMessage = '';
  successMessage = '';
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private studentService: StudentService,
    private courseService: CourseService,
    private enrollmentService: EnrollmentService,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute
  ) {
    this.enrollForm = this.fb.group({
      studentId: ['', Validators.required],
      courseId: ['', Validators.required],
      notes: ['', Validators.maxLength(300)]
    });
  }

  ngOnInit(): void {
    forkJoin({
      students: this.studentService.getStudents(),
      courses: this.courseService.getCourses()
    }).subscribe(({ students, courses }) => {
      this.students = students.filter(s => s.status === 'active');
      this.courses = courses;
      this.availableCourses = courses;
    });

    this.enrollmentService.getEnrollments().subscribe(enrollments => {
      this.recentEnrollments = [...enrollments].reverse().slice(0, 5);
    });

    this.route.queryParams.subscribe(params => {
      if (params['courseId']) {
        this.enrollForm.patchValue({ courseId: +params['courseId'] });
        this.onCourseChange();
      }
    });
  }

  get f() { return this.enrollForm.controls; }

  onStudentChange(): void {
    const studentId = this.enrollForm.value.studentId;
    this.selectedStudent = this.students.find(s => s.id === studentId) || null;
    this.errorMessage = '';
    this.successMessage = '';
  }

  onCourseChange(): void {
    const courseId = this.enrollForm.value.courseId;
    this.selectedCourse = this.courses.find(c => c.id === courseId) || null;
    this.errorMessage = '';
  }

  isAlreadyEnrolled(courseId: number): boolean {
    if (!this.selectedStudent) return false;
    return this.selectedStudent.enrolledCourses.includes(courseId);
  }

  submitEnrollment(): void {
    if (this.enrollForm.invalid) {
      this.enrollForm.markAllAsTouched();
      return;
    }
    const { studentId, courseId, notes } = this.enrollForm.value;

    if (this.isAlreadyEnrolled(courseId)) {
      this.errorMessage = 'This student is already enrolled in the selected course.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    this.enrollmentService.createEnrollment(studentId, courseId, notes).subscribe({
      next: (enrollment) => {
        this.studentService.enrollStudentInCourse(studentId, courseId).subscribe();
        this.courseService.updateCourseEnrollment(courseId, true).subscribe();
        this.successMessage = 'Enrollment successful! Student has been enrolled in the course.';
        this.snackBar.open('✓ Enrollment confirmed successfully!', 'Close', {
          duration: 4000,
          panelClass: ['success-snackbar']
        });
        this.isSubmitting = false;
        this.resetForm();
      },
      error: (err) => {
        this.errorMessage = err.message || 'Failed to enroll. Please try again.';
        this.isSubmitting = false;
      }
    });
  }

  resetForm(): void {
    this.enrollForm.reset();
    this.selectedStudent = null;
    this.selectedCourse = null;
    this.errorMessage = '';
  }

  getStudentName(studentId: number): string {
    const s = this.students.find(s => s.id === studentId);
    return s ? `${s.firstName} ${s.lastName}` : 'Unknown';
  }

  getCourseName(courseId: number): string {
    const c = this.courses.find(c => c.id === courseId);
    return c ? c.code : 'Unknown';
  }
}
