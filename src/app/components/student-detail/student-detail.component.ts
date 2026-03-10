import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { switchMap, forkJoin } from 'rxjs';
import { StudentService } from '../../services/student.service';
import { CourseService } from '../../services/course.service';
import { Student } from '../../models/student.model';
import { Course } from '../../models/course.model';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatIconModule, MatButtonModule, MatChipsModule, MatTableModule, MatProgressBarModule, MatDividerModule],
  template: `
    <div class="page-container" *ngIf="student; else loading">
      <div class="back-nav">
        <a mat-button routerLink="/students" color="primary">
          <mat-icon>arrow_back</mat-icon> Back to Students
        </a>
      </div>

      <!-- Profile Header -->
      <mat-card class="profile-card">
        <mat-card-content>
          <div class="profile-header">
            <div class="profile-avatar" [ngClass]="'avatar-' + (student.id % 5)">
              {{ student.firstName[0] }}{{ student.lastName[0] }}
            </div>
            <div class="profile-info">
              <h1 class="profile-name">{{ student.firstName }} {{ student.lastName }}</h1>
              <p class="profile-dept">{{ student.department }} · Year {{ student.year }}</p>
              <div class="profile-badges">
                <mat-chip [ngClass]="student.status === 'active' ? 'chip-active' : 'chip-inactive'">{{ student.status }}</mat-chip>
                <span class="profile-date">Registered: {{ student.registeredDate | date:'mediumDate' }}</span>
              </div>
            </div>
            <div class="profile-stats">
              <div class="stat-item">
                <span class="stat-val gpa-badge" [ngClass]="getGpaClass(student.gpa)">{{ student.gpa | number:'1.1-1' }}</span>
                <span class="stat-lbl">GPA</span>
              </div>
              <div class="stat-item">
                <span class="stat-val">{{ student.enrolledCourses.length }}</span>
                <span class="stat-lbl">Courses</span>
              </div>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Details Grid -->
      <div class="details-grid">
        <mat-card class="detail-card">
          <mat-card-header>
            <mat-card-title>Contact Information</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="info-row">
              <mat-icon color="primary">email</mat-icon>
              <div><p class="info-label">Email</p><p class="info-value">{{ student.email }}</p></div>
            </div>
            <mat-divider></mat-divider>
            <div class="info-row">
              <mat-icon color="primary">phone</mat-icon>
              <div><p class="info-label">Phone</p><p class="info-value">{{ student.phone }}</p></div>
            </div>
            <mat-divider></mat-divider>
            <div class="info-row">
              <mat-icon color="primary">school</mat-icon>
              <div><p class="info-label">Department</p><p class="info-value">{{ student.department }}</p></div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Enrolled Courses -->
        <mat-card class="detail-card courses-card">
          <mat-card-header>
            <mat-card-title>Enrolled Courses</mat-card-title>
            <mat-card-subtitle>{{ enrolledCourses.length }} course(s) this semester</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div *ngIf="enrolledCourses.length === 0" class="no-courses">
              <mat-icon>menu_book</mat-icon>
              <p>No courses enrolled yet</p>
              <a mat-stroked-button color="primary" routerLink="/enroll">Enroll Now</a>
            </div>
            <div class="course-items">
              <div *ngFor="let course of enrolledCourses" class="course-item">
                <div class="course-badge">{{ course.code }}</div>
                <div class="course-detail">
                  <p class="course-name">{{ course.name }}</p>
                  <p class="course-meta">{{ course.instructor }} · {{ course.credits }} credits · {{ course.fee | currency:'INR':'symbol':'1.0-0' }}</p>
                </div>
                <mat-chip [ngClass]="getStatusClass(course.status)">{{ course.status }}</mat-chip>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>

    <ng-template #loading>
      <div class="loading-state">
        <mat-icon>hourglass_empty</mat-icon>
        <p>Loading student details...</p>
      </div>
    </ng-template>
  `,
  styles: [`
    .page-container { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .back-nav { margin-bottom: 16px; }

    .profile-card { border-radius: 16px !important; margin-bottom: 24px; background: linear-gradient(135deg, #1565c0 0%, #0d47a1 100%) !important; color: white; }
    .profile-header { display: flex; align-items: center; gap: 24px; padding: 8px 0; }
    .profile-avatar { width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 700; color: white; border: 3px solid rgba(255,255,255,0.4); flex-shrink: 0; }
    .avatar-0 { background: rgba(255,255,255,0.25); } .avatar-1 { background: rgba(255,255,255,0.3); }
    .avatar-2 { background: rgba(255,255,255,0.2); } .avatar-3 { background: rgba(255,255,255,0.35); }
    .avatar-4 { background: rgba(255,255,255,0.25); }
    .profile-name { font-size: 1.8rem; font-weight: 700; margin: 0; font-family: 'DM Serif Display', serif; }
    .profile-dept { color: rgba(255,255,255,0.8); margin: 4px 0; }
    .profile-badges { display: flex; align-items: center; gap: 12px; margin-top: 8px; }
    .profile-date { font-size: 0.85rem; color: rgba(255,255,255,0.7); }
    .profile-info { flex: 1; }
    .profile-stats { display: flex; gap: 32px; margin-left: auto; }
    .stat-item { text-align: center; }
    .stat-val { font-size: 2rem; font-weight: 700; display: block; }
    .stat-lbl { font-size: 0.75rem; text-transform: uppercase; color: rgba(255,255,255,0.7); }

    .gpa-badge { padding: 4px 12px; border-radius: 16px; font-size: 1.2rem !important; }
    .gpa-high { background: rgba(76,175,80,0.3); }
    .gpa-mid { background: rgba(255,152,0,0.3); }
    .gpa-low { background: rgba(244,67,54,0.3); }
    .chip-active { background: rgba(76,175,80,0.3) !important; color: #c8e6c9 !important; }
    .chip-inactive { background: rgba(244,67,54,0.3) !important; color: #ffcdd2 !important; }

    .details-grid { display: grid; grid-template-columns: 1fr 2fr; gap: 20px; }
    .detail-card { border-radius: 12px !important; }
    .info-row { display: flex; align-items: center; gap: 16px; padding: 12px 0; }
    .info-row mat-icon { color: #1976d2; }
    .info-label { font-size: 0.75rem; color: #888; text-transform: uppercase; margin: 0; }
    .info-value { font-weight: 500; margin: 2px 0 0; }

    .course-items { display: flex; flex-direction: column; gap: 12px; margin-top: 8px; }
    .course-item { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 8px; border: 1px solid #e0e0e0; transition: box-shadow 0.2s; }
    .course-item:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .course-badge { background: #e3f2fd; color: #1976d2; font-weight: 700; font-size: 0.75rem; padding: 4px 8px; border-radius: 6px; white-space: nowrap; }
    .course-detail { flex: 1; }
    .course-name { font-weight: 600; margin: 0; font-size: 0.9rem; }
    .course-meta { color: #666; font-size: 0.8rem; margin: 2px 0 0; }
    .no-courses { text-align: center; padding: 32px; color: #999; }
    .no-courses mat-icon { font-size: 48px; width: 48px; height: 48px; }

    .status-open { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .status-waitlist { background: #fff3e0 !important; color: #e65100 !important; }
    .status-closed { background: #fce4ec !important; color: #c62828 !important; }

    .loading-state { display: flex; flex-direction: column; align-items: center; padding: 80px; color: #999; }
    .loading-state mat-icon { font-size: 48px; width: 48px; height: 48px; }

    @media (max-width: 768px) { .details-grid { grid-template-columns: 1fr; } .profile-stats { display: none; } }
  `]
})
export class StudentDetailComponent implements OnInit {
  student: Student | undefined;
  enrolledCourses: Course[] = [];

  constructor(
    private route: ActivatedRoute,
    private studentService: StudentService,
    private courseService: CourseService
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(
      switchMap(params => this.studentService.getStudentById(+params['id']))
    ).subscribe(student => {
      this.student = student;
      if (student && student.enrolledCourses.length > 0) {
        this.courseService.getCoursesByIds(student.enrolledCourses).subscribe(courses => {
          this.enrolledCourses = courses;
        });
      }
    });
  }

  getGpaClass(gpa: number): string {
    if (gpa >= 8.5) return 'gpa-high';
    if (gpa >= 7.0) return 'gpa-mid';
    return 'gpa-low';
  }

  getStatusClass(status: string): string {
    return `status-${status}`;
  }
}
