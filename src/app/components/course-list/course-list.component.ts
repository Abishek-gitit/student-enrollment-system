import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { RouterModule } from '@angular/router';
import { CourseService } from '../../services/course.service';
import { Course } from '../../models/course.model';
import { FilterPipe } from '../../pipes/filter.pipe';
import { TruncatePipe } from '../../pipes/truncate.pipe';
import { HighlightLimitedDirective } from '../../directives/highlight-limited.directive';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule,
    MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatChipsModule, MatProgressBarModule,
    MatTooltipModule, MatBadgeModule, FilterPipe, TruncatePipe, HighlightLimitedDirective
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Course Catalog</h1>
          <p class="page-subtitle">{{ filteredCourses.length }} courses available</p>
        </div>
        <a mat-raised-button color="primary" routerLink="/enroll" class="enroll-btn">
          <mat-icon>add</mat-icon> Enroll in Course
        </a>
      </div>

      <!-- Filters -->
      <div class="filter-bar">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Search courses</mat-label>
          <mat-icon matPrefix>search</mat-icon>
          <input matInput [(ngModel)]="searchText" (ngModelChange)="filterCourses()" placeholder="Course name, code, instructor...">
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Department</mat-label>
          <mat-select [(ngModel)]="selectedDept" (ngModelChange)="filterCourses()">
            <mat-option value="">All Departments</mat-option>
            <mat-option *ngFor="let d of departments" [value]="d">{{ d }}</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="selectedStatus" (ngModelChange)="filterCourses()">
            <mat-option value="">All</mat-option>
            <mat-option value="open">Open</mat-option>
            <mat-option value="waitlist">Waitlist</mat-option>
            <mat-option value="closed">Closed</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Category</mat-label>
          <mat-select [(ngModel)]="selectedCategory" (ngModelChange)="filterCourses()">
            <mat-option value="">All</mat-option>
            <mat-option *ngFor="let c of categories" [value]="c">{{ c }}</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <!-- Course Grid -->
      <div class="courses-grid">
        <mat-card
          *ngFor="let course of filteredCourses"
          class="course-card"
          [appHighlightLimited]="course.enrolledCount / course.maxSeats >= 0.85"
          [criticalThreshold]="course.enrolledCount / course.maxSeats >= 0.95">

          <mat-card-header>
            <div class="card-header-content">
              <div class="course-code-badge">{{ course.code }}</div>
              <mat-chip class="status-chip" [ngClass]="'status-' + course.status">
                <mat-icon class="chip-icon">{{ getStatusIcon(course.status) }}</mat-icon>
                {{ course.status }}
              </mat-chip>
            </div>
          </mat-card-header>

          <mat-card-content>
            <h3 class="course-name">{{ course.name }}</h3>
            <p class="course-desc">{{ course.description | truncate:100 }}</p>

            <div class="course-meta-grid">
              <div class="meta-item">
                <mat-icon>person</mat-icon>
                <span>{{ course.instructor }}</span>
              </div>
              <div class="meta-item">
                <mat-icon>business</mat-icon>
                <span>{{ course.department }}</span>
              </div>
              <div class="meta-item">
                <mat-icon>schedule</mat-icon>
                <span>{{ course.schedule }}</span>
              </div>
              <div class="meta-item">
                <mat-icon>star</mat-icon>
                <span>{{ course.credits }} Credits</span>
              </div>
            </div>

            <div class="seat-info">
              <div class="seat-header">
                <span class="seat-label">
                  <mat-icon *ngIf="course.enrolledCount / course.maxSeats >= 0.85" class="warn-icon">warning</mat-icon>
                  Seats: {{ course.enrolledCount }}/{{ course.maxSeats }}
                </span>
                <span class="seat-pct" [ngClass]="getSeatClass(course)">
                  {{ getAvailableSeats(course) }} left
                </span>
              </div>
              <mat-progress-bar
                [value]="(course.enrolledCount / course.maxSeats) * 100"
                [color]="getProgressColor(course)">
              </mat-progress-bar>
            </div>

            <div class="course-tags">
              <mat-chip *ngFor="let tag of course.tags" class="tag-chip">{{ tag }}</mat-chip>
            </div>
          </mat-card-content>

          <mat-card-actions class="card-actions">
            <span class="course-fee">{{ course.fee | currency:'INR':'symbol':'1.0-0' }}</span>
            <a mat-stroked-button color="primary" routerLink="/enroll" [queryParams]="{courseId: course.id}"
               [disabled]="course.status === 'closed'">
              <mat-icon>how_to_reg</mat-icon> Enroll
            </a>
          </mat-card-actions>
        </mat-card>
      </div>

      <div *ngIf="filteredCourses.length === 0" class="no-results">
        <mat-icon>search_off</mat-icon>
        <h3>No courses found</h3>
        <p>Try adjusting your search filters</p>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
    .page-title { font-size: 2rem; font-weight: 700; margin: 0; color: #1a237e; font-family: 'DM Serif Display', serif; }
    .page-subtitle { color: #666; margin: 4px 0 0; }
    .enroll-btn { border-radius: 8px !important; }

    .filter-bar { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; }
    .search-field { flex: 2; min-width: 250px; }
    .filter-bar mat-form-field { flex: 1; min-width: 150px; }

    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 20px; }

    .course-card { border-radius: 16px !important; transition: transform 0.2s, box-shadow 0.2s; overflow: hidden; }
    .course-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.12) !important; }

    .card-header-content { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 0; }
    .course-code-badge { background: #1976d2; color: white; font-weight: 700; font-size: 0.8rem; padding: 4px 12px; border-radius: 6px; }

    .status-chip { font-size: 0.75rem !important; height: 24px !important; }
    .status-open { background: #e8f5e9 !important; color: #2e7d32 !important; }
    .status-waitlist { background: #fff3e0 !important; color: #e65100 !important; }
    .status-closed { background: #fce4ec !important; color: #c62828 !important; }
    .chip-icon { font-size: 14px !important; width: 14px !important; height: 14px !important; margin-right: 4px !important; }

    .course-name { font-size: 1.1rem; font-weight: 700; margin: 12px 0 6px; color: #1a237e; }
    .course-desc { color: #666; font-size: 0.875rem; line-height: 1.5; margin-bottom: 16px; }

    .course-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px; }
    .meta-item { display: flex; align-items: center; gap: 6px; font-size: 0.8rem; color: #555; }
    .meta-item mat-icon { font-size: 16px; width: 16px; height: 16px; color: #888; }

    .seat-info { margin-bottom: 12px; }
    .seat-header { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 0.85rem; }
    .seat-label { color: #555; display: flex; align-items: center; gap: 4px; }
    .warn-icon { font-size: 16px; width: 16px; height: 16px; color: #f57c00; }
    .seat-pct { font-weight: 600; }
    .seat-ok { color: #388e3c; } .seat-warn { color: #f57c00; } .seat-critical { color: #c62828; }

    .course-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 8px; }
    .tag-chip { background: #f5f5f5 !important; color: #555 !important; font-size: 0.7rem !important; height: 22px !important; }

    .card-actions { display: flex; justify-content: space-between; align-items: center; padding: 8px 16px 16px !important; }
    .course-fee { font-size: 1.1rem; font-weight: 700; color: #1976d2; }

    .no-results { text-align: center; padding: 80px; color: #999; }
    .no-results mat-icon { font-size: 64px; width: 64px; height: 64px; }
    .no-results h3 { margin: 8px 0 4px; }

    @media (max-width: 600px) { .courses-grid { grid-template-columns: 1fr; } }
  `]
})
export class CourseListComponent implements OnInit {
  allCourses: Course[] = [];
  filteredCourses: Course[] = [];
  departments: string[] = [];
  categories: string[] = [];
  searchText = '';
  selectedDept = '';
  selectedStatus = '';
  selectedCategory = '';

  constructor(private courseService: CourseService) {}

  ngOnInit(): void {
    this.courseService.getCourses().subscribe(courses => {
      this.allCourses = courses;
      this.filteredCourses = courses;
      this.departments = [...new Set(courses.map(c => c.department))].sort();
      this.categories = [...new Set(courses.map(c => c.category))].sort();
    });
  }

  filterCourses(): void {
    this.filteredCourses = this.allCourses.filter(course => {
      const matchText = !this.searchText ||
        [course.name, course.code, course.instructor, course.department]
          .join(' ').toLowerCase().includes(this.searchText.toLowerCase());
      const matchDept = !this.selectedDept || course.department === this.selectedDept;
      const matchStatus = !this.selectedStatus || course.status === this.selectedStatus;
      const matchCat = !this.selectedCategory || course.category === this.selectedCategory;
      return matchText && matchDept && matchStatus && matchCat;
    });
  }

  getAvailableSeats(course: Course): number {
    return course.maxSeats - course.enrolledCount;
  }

  getStatusIcon(status: string): string {
    return status === 'open' ? 'check_circle' : status === 'waitlist' ? 'access_time' : 'block';
  }

  getProgressColor(course: Course): 'primary' | 'accent' | 'warn' {
    const pct = (course.enrolledCount / course.maxSeats) * 100;
    if (pct >= 95) return 'warn';
    if (pct >= 80) return 'accent';
    return 'primary';
  }

  getSeatClass(course: Course): string {
    const pct = (course.enrolledCount / course.maxSeats) * 100;
    if (pct >= 95) return 'seat-critical';
    if (pct >= 80) return 'seat-warn';
    return 'seat-ok';
  }
}
