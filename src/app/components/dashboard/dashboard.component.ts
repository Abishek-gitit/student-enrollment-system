import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { forkJoin } from 'rxjs';
import { StudentService } from '../../services/student.service';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';
import { Student } from '../../models/student.model';
import { Course } from '../../models/course.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatIconModule, MatButtonModule, MatProgressBarModule, MatChipsModule],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Overview of your enrollment management system</p>
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <mat-card class="stat-card stat-blue">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-info">
                <p class="stat-label">Total Students</p>
                <h2 class="stat-value">{{ stats.totalStudents }}</h2>
                <p class="stat-sub">{{ stats.activeStudents }} active</p>
              </div>
              <div class="stat-icon-wrap blue-icon">
                <mat-icon>people</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card stat-green">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-info">
                <p class="stat-label">Total Courses</p>
                <h2 class="stat-value">{{ stats.totalCourses }}</h2>
                <p class="stat-sub">{{ stats.openCourses }} open</p>
              </div>
              <div class="stat-icon-wrap green-icon">
                <mat-icon>menu_book</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card stat-orange">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-info">
                <p class="stat-label">Active Enrollments</p>
                <h2 class="stat-value">{{ stats.totalEnrollments }}</h2>
                <p class="stat-sub">this semester</p>
              </div>
              <div class="stat-icon-wrap orange-icon">
                <mat-icon>assignment</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card stat-purple">
          <mat-card-content>
            <div class="stat-content">
              <div class="stat-info">
                <p class="stat-label">Avg GPA</p>
                <h2 class="stat-value">{{ stats.avgGpa | number:'1.1-1' }}</h2>
                <p class="stat-sub">across all students</p>
              </div>
              <div class="stat-icon-wrap purple-icon">
                <mat-icon>grade</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Content Row -->
      <div class="content-grid">
        <!-- Recent Students -->
        <mat-card class="content-card">
          <mat-card-header>
            <mat-icon mat-card-avatar class="header-icon">people_outline</mat-icon>
            <mat-card-title>Recent Students</mat-card-title>
            <mat-card-subtitle>Latest registrations</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="student-list-items">
              <div *ngFor="let student of recentStudents" class="student-item">
                <div class="student-avatar" [ngClass]="'avatar-' + (student.id % 5)">
                  {{ student.firstName[0] }}{{ student.lastName[0] }}
                </div>
                <div class="student-info">
                  <p class="student-name">{{ student.firstName }} {{ student.lastName }}</p>
                  <p class="student-dept">{{ student.department }} · Year {{ student.year }}</p>
                </div>
                <mat-chip [ngClass]="student.status === 'active' ? 'chip-active' : 'chip-inactive'">
                  {{ student.status }}
                </mat-chip>
              </div>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <a mat-button color="primary" routerLink="/students">View All Students →</a>
          </mat-card-actions>
        </mat-card>

        <!-- Popular Courses -->
        <mat-card class="content-card">
          <mat-card-header>
            <mat-icon mat-card-avatar class="header-icon">trending_up</mat-icon>
            <mat-card-title>Course Capacity</mat-card-title>
            <mat-card-subtitle>Enrollment fill rates</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="course-capacity-list">
              <div *ngFor="let course of popularCourses" class="capacity-item">
                <div class="capacity-header">
                  <span class="course-code">{{ course.code }}</span>
                  <span class="capacity-text">{{ course.enrolledCount }}/{{ course.maxSeats }}</span>
                </div>
                <p class="course-name-small">{{ course.name }}</p>
                <mat-progress-bar
                  [value]="(course.enrolledCount / course.maxSeats) * 100"
                  [color]="getProgressColor(course.enrolledCount, course.maxSeats)">
                </mat-progress-bar>
              </div>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <a mat-button color="primary" routerLink="/courses">View All Courses →</a>
          </mat-card-actions>
        </mat-card>
      </div>

      <!-- Quick Actions -->
      <mat-card class="quick-actions-card">
        <mat-card-header>
          <mat-card-title>Quick Actions</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="actions-row">
            <a mat-raised-button color="primary" routerLink="/enroll">
              <mat-icon>add_circle_outline</mat-icon> Enroll Student
            </a>
            <a mat-stroked-button color="primary" routerLink="/students">
              <mat-icon>person_add</mat-icon> Add Student
            </a>
            <a mat-stroked-button color="primary" routerLink="/courses">
              <mat-icon>library_add</mat-icon> Browse Courses
            </a>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
    .dashboard-header { margin-bottom: 28px; }
    .page-title { font-size: 2rem; font-weight: 700; margin: 0; color: #1a237e; font-family: 'DM Serif Display', serif; }
    .page-subtitle { color: #666; margin: 4px 0 0; }

    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 24px; }
    .stat-card { border-radius: 16px !important; transition: transform 0.2s, box-shadow 0.2s; cursor: default; }
    .stat-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.12) !important; }
    .stat-content { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; }
    .stat-label { font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1px; color: #666; margin: 0; }
    .stat-value { font-size: 2.5rem; font-weight: 700; margin: 4px 0; line-height: 1; }
    .stat-sub { font-size: 0.8rem; color: #888; margin: 0; }
    .stat-icon-wrap { width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; }
    .stat-icon-wrap mat-icon { font-size: 28px; width: 28px; height: 28px; color: white; }
    .blue-icon { background: linear-gradient(135deg, #1976d2, #1565c0); }
    .green-icon { background: linear-gradient(135deg, #388e3c, #2e7d32); }
    .orange-icon { background: linear-gradient(135deg, #f57c00, #e65100); }
    .purple-icon { background: linear-gradient(135deg, #7b1fa2, #6a1b9a); }

    .content-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .content-card { border-radius: 16px !important; }
    .header-icon { background: #e3f2fd; color: #1976d2; border-radius: 50%; padding: 4px; }

    .student-list-items { display: flex; flex-direction: column; gap: 12px; margin-top: 8px; }
    .student-item { display: flex; align-items: center; gap: 12px; padding: 8px; border-radius: 8px; transition: background 0.2s; }
    .student-item:hover { background: #f5f5f5; }
    .student-avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.9rem; color: white; flex-shrink: 0; }
    .avatar-0 { background: #1976d2; } .avatar-1 { background: #388e3c; } .avatar-2 { background: #f57c00; }
    .avatar-3 { background: #7b1fa2; } .avatar-4 { background: #c62828; }
    .student-info { flex: 1; }
    .student-name { font-weight: 600; margin: 0; font-size: 0.95rem; }
    .student-dept { color: #666; font-size: 0.8rem; margin: 2px 0 0; }
    .chip-active { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .chip-inactive { background: #fce4ec !important; color: #c62828 !important; }

    .course-capacity-list { display: flex; flex-direction: column; gap: 16px; margin-top: 8px; }
    .capacity-item { }
    .capacity-header { display: flex; justify-content: space-between; align-items: center; }
    .course-code { font-weight: 700; color: #1976d2; font-size: 0.85rem; }
    .capacity-text { font-size: 0.8rem; color: #666; }
    .course-name-small { font-size: 0.85rem; color: #444; margin: 2px 0 6px; }

    .quick-actions-card { border-radius: 16px !important; }
    .actions-row { display: flex; gap: 16px; flex-wrap: wrap; padding: 8px 0; }
    .actions-row a { display: flex; align-items: center; gap: 8px; border-radius: 8px !important; }

    @media (max-width: 960px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
      .content-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 480px) {
      .stats-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats = { totalStudents: 0, activeStudents: 0, totalCourses: 0, openCourses: 0, totalEnrollments: 0, avgGpa: 0 };
  recentStudents: Student[] = [];
  popularCourses: Course[] = [];

  constructor(
    private studentService: StudentService,
    private courseService: CourseService,
    private enrollmentService: EnrollmentService
  ) {}

  ngOnInit(): void {
    forkJoin({
      students: this.studentService.getStudents(),
      courses: this.courseService.getCourses(),
    }).subscribe(({ students, courses }) => {
      this.stats.totalStudents = students.length;
      this.stats.activeStudents = students.filter(s => s.status === 'active').length;
      this.stats.totalCourses = courses.length;
      this.stats.openCourses = courses.filter(c => c.status === 'open').length;
      this.stats.totalEnrollments = students.reduce((acc, s) => acc + s.enrolledCourses.length, 0);
      this.stats.avgGpa = students.reduce((acc, s) => acc + s.gpa, 0) / students.length;
      this.recentStudents = students.slice(0, 5);
      this.popularCourses = [...courses].sort((a, b) => b.enrolledCount - a.enrolledCount).slice(0, 5);
    });
  }

  getProgressColor(enrolled: number, max: number): 'primary' | 'accent' | 'warn' {
    const pct = (enrolled / max) * 100;
    if (pct >= 90) return 'warn';
    if (pct >= 70) return 'accent';
    return 'primary';
  }
}
