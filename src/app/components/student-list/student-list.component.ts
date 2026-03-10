import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { StudentService } from '../../services/student.service';
import { Student } from '../../models/student.model';
import { AddStudentDialogComponent } from './add-student-dialog.component';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [
    CommonModule, RouterModule, FormsModule, ReactiveFormsModule,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule,
    MatCardModule, MatChipsModule, MatDialogModule, MatSelectModule,
    MatSnackBarModule, MatTooltipModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h1 class="page-title">Students</h1>
          <p class="page-subtitle">Manage registered students</p>
        </div>
        <button mat-raised-button color="primary" (click)="openAddDialog()" class="add-btn">
          <mat-icon>person_add</mat-icon> Add Student
        </button>
      </div>

      <!-- Filters -->
      <mat-card class="filter-card">
        <mat-card-content>
          <div class="filter-row">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>Search students</mat-label>
              <mat-icon matPrefix>search</mat-icon>
              <input matInput [(ngModel)]="searchText" (ngModelChange)="applyFilter()" placeholder="Name, email, department...">
              <button *ngIf="searchText" matSuffix mat-icon-button (click)="clearSearch()">
                <mat-icon>close</mat-icon>
              </button>
            </mat-form-field>
            <mat-form-field appearance="outline" class="dept-filter">
              <mat-label>Department</mat-label>
              <mat-select [(ngModel)]="selectedDept" (ngModelChange)="applyFilter()">
                <mat-option value="">All Departments</mat-option>
                <mat-option *ngFor="let dept of departments" [value]="dept">{{ dept }}</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline" class="status-filter">
              <mat-label>Status</mat-label>
              <mat-select [(ngModel)]="selectedStatus" (ngModelChange)="applyFilter()">
                <mat-option value="">All</mat-option>
                <mat-option value="active">Active</mat-option>
                <mat-option value="inactive">Inactive</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Table -->
      <mat-card class="table-card">
        <mat-card-content>
          <div class="table-container">
            <table mat-table [dataSource]="dataSource" matSort class="students-table">

              <ng-container matColumnDef="avatar">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let student">
                  <div class="table-avatar" [ngClass]="'avatar-' + (student.id % 5)">
                    {{ student.firstName[0] }}{{ student.lastName[0] }}
                  </div>
                </td>
              </ng-container>

              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
                <td mat-cell *matCellDef="let student">
                  <div class="name-cell">
                    <a [routerLink]="['/students', student.id]" class="student-link">
                      {{ student.firstName }} {{ student.lastName }}
                    </a>
                    <span class="student-email">{{ student.email }}</span>
                  </div>
                </td>
              </ng-container>

              <ng-container matColumnDef="department">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Department</th>
                <td mat-cell *matCellDef="let student">{{ student.department }}</td>
              </ng-container>

              <ng-container matColumnDef="year">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Year</th>
                <td mat-cell *matCellDef="let student">Year {{ student.year }}</td>
              </ng-container>

              <ng-container matColumnDef="gpa">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>GPA</th>
                <td mat-cell *matCellDef="let student">
                  <span class="gpa-badge" [ngClass]="getGpaClass(student.gpa)">
                    {{ student.gpa | number:'1.1-1' }}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="courses">
                <th mat-header-cell *matHeaderCellDef>Enrolled</th>
                <td mat-cell *matCellDef="let student">
                  <span class="courses-count">{{ student.enrolledCourses.length }} courses</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
                <td mat-cell *matCellDef="let student">
                  <mat-chip [ngClass]="student.status === 'active' ? 'chip-active' : 'chip-inactive'">
                    {{ student.status }}
                  </mat-chip>
                </td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let student">
                  <a mat-icon-button [routerLink]="['/students', student.id]" matTooltip="View Details" color="primary">
                    <mat-icon>visibility</mat-icon>
                  </a>
                  <button mat-icon-button matTooltip="Delete" color="warn" (click)="deleteStudent(student)">
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="table-row"></tr>

              <tr class="mat-row" *matNoDataRow>
                <td class="mat-cell no-data" [attr.colspan]="displayedColumns.length">
                  <mat-icon>search_off</mat-icon>
                  <p>No students found matching your criteria</p>
                </td>
              </tr>
            </table>
          </div>
          <mat-paginator [pageSizeOptions]="[5, 10, 25]" showFirstLastButtons></mat-paginator>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
    .page-title { font-size: 2rem; font-weight: 700; margin: 0; color: #1a237e; font-family: 'DM Serif Display', serif; }
    .page-subtitle { color: #666; margin: 4px 0 0; }
    .add-btn { border-radius: 8px !important; display: flex; gap: 6px; align-items: center; }

    .filter-card { border-radius: 12px !important; margin-bottom: 20px; }
    .filter-row { display: flex; gap: 16px; flex-wrap: wrap; }
    .search-field { flex: 2; min-width: 250px; }
    .dept-filter, .status-filter { flex: 1; min-width: 160px; }

    .table-card { border-radius: 12px !important; overflow: hidden; }
    .table-container { overflow-x: auto; }
    .students-table { width: 100%; }
    .table-row:hover { background: #f8f9fa; }

    .table-avatar { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.8rem; color: white; }
    .avatar-0 { background: #1976d2; } .avatar-1 { background: #388e3c; } .avatar-2 { background: #f57c00; }
    .avatar-3 { background: #7b1fa2; } .avatar-4 { background: #c62828; }

    .name-cell { display: flex; flex-direction: column; }
    .student-link { color: #1976d2; text-decoration: none; font-weight: 600; font-size: 0.95rem; }
    .student-link:hover { text-decoration: underline; }
    .student-email { color: #888; font-size: 0.8rem; }

    .gpa-badge { padding: 2px 10px; border-radius: 12px; font-weight: 600; font-size: 0.85rem; }
    .gpa-high { background: #e8f5e9; color: #2e7d32; }
    .gpa-mid { background: #fff3e0; color: #e65100; }
    .gpa-low { background: #fce4ec; color: #c62828; }
    .courses-count { color: #555; font-size: 0.9rem; }
    .chip-active { background: #e8f5e9 !important; color: #2e7d32 !important; font-size: 0.75rem !important; }
    .chip-inactive { background: #fce4ec !important; color: #c62828 !important; font-size: 0.75rem !important; }

    .no-data { text-align: center; padding: 48px !important; color: #999; }
    .no-data mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 8px; }
    .no-data p { margin: 0; }
  `]
})
export class StudentListComponent implements OnInit {
  displayedColumns = ['avatar', 'name', 'department', 'year', 'gpa', 'courses', 'status', 'actions'];
  dataSource = new MatTableDataSource<Student>();
  searchText = '';
  selectedDept = '';
  selectedStatus = '';
  departments: string[] = [];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private studentService: StudentService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.studentService.getStudents().subscribe(students => {
      this.dataSource.data = students;
      this.departments = [...new Set(students.map(s => s.department))].sort();
      setTimeout(() => {
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.setupFilter();
      });
    });
  }

  setupFilter(): void {
    this.dataSource.filterPredicate = (data: Student, filter: string) => {
      const f = JSON.parse(filter);
      const matchText = !f.text || [data.firstName, data.lastName, data.email, data.department]
        .join(' ').toLowerCase().includes(f.text.toLowerCase());
      const matchDept = !f.dept || data.department === f.dept;
      const matchStatus = !f.status || data.status === f.status;
      return matchText && matchDept && matchStatus;
    };
  }

  applyFilter(): void {
    this.dataSource.filter = JSON.stringify({ text: this.searchText, dept: this.selectedDept, status: this.selectedStatus });
  }

  clearSearch(): void {
    this.searchText = '';
    this.applyFilter();
  }

  getGpaClass(gpa: number): string {
    if (gpa >= 8.5) return 'gpa-high';
    if (gpa >= 7.0) return 'gpa-mid';
    return 'gpa-low';
  }

  openAddDialog(): void {
    const ref = this.dialog.open(AddStudentDialogComponent, { width: '600px', disableClose: true });
    ref.afterClosed().subscribe(result => {
      if (result) {
        this.studentService.addStudent(result).subscribe(() => {
          this.snackBar.open('Student added successfully!', 'Close', { duration: 3000 });
          this.studentService.getStudents().subscribe(students => { this.dataSource.data = students; });
        });
      }
    });
  }

  deleteStudent(student: Student): void {
    if (confirm(`Delete ${student.firstName} ${student.lastName}?`)) {
      this.studentService.deleteStudent(student.id).subscribe(() => {
        this.snackBar.open('Student deleted', 'Undo', { duration: 3000 });
        this.dataSource.data = this.dataSource.data.filter(s => s.id !== student.id);
      });
    }
  }
}
