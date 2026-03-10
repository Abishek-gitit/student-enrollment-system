import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-add-student-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule, MatDividerModule],
  template: `
    <div class="dialog-header">
      <mat-icon class="dialog-icon">person_add</mat-icon>
      <h2 mat-dialog-title>Add New Student</h2>
    </div>
    <mat-divider></mat-divider>
    <mat-dialog-content>
      <form [formGroup]="studentForm" class="student-form">
        <div class="form-row">
          <mat-form-field appearance="outline" class="half-field">
            <mat-label>First Name</mat-label>
            <input matInput formControlName="firstName" placeholder="Enter first name">
            <mat-error *ngIf="f['firstName'].hasError('required')">First name is required</mat-error>
            <mat-error *ngIf="f['firstName'].hasError('minlength')">Minimum 2 characters</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline" class="half-field">
            <mat-label>Last Name</mat-label>
            <input matInput formControlName="lastName" placeholder="Enter last name">
            <mat-error *ngIf="f['lastName'].hasError('required')">Last name is required</mat-error>
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-field">
          <mat-label>Email Address</mat-label>
          <mat-icon matPrefix>email</mat-icon>
          <input matInput formControlName="email" type="email" placeholder="student@edu.com">
          <mat-error *ngIf="f['email'].hasError('required')">Email is required</mat-error>
          <mat-error *ngIf="f['email'].hasError('email')">Enter a valid email address</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-field">
          <mat-label>Phone Number</mat-label>
          <mat-icon matPrefix>phone</mat-icon>
          <input matInput formControlName="phone" placeholder="10-digit phone number">
          <mat-error *ngIf="f['phone'].hasError('required')">Phone is required</mat-error>
          <mat-error *ngIf="f['phone'].hasError('pattern')">Enter valid 10-digit number</mat-error>
        </mat-form-field>

        <div class="form-row">
          <mat-form-field appearance="outline" class="half-field">
            <mat-label>Department</mat-label>
            <mat-select formControlName="department">
              <mat-option *ngFor="let d of departments" [value]="d">{{ d }}</mat-option>
            </mat-select>
            <mat-error *ngIf="f['department'].hasError('required')">Department is required</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline" class="half-field">
            <mat-label>Year</mat-label>
            <mat-select formControlName="year">
              <mat-option [value]="1">Year 1</mat-option>
              <mat-option [value]="2">Year 2</mat-option>
              <mat-option [value]="3">Year 3</mat-option>
              <mat-option [value]="4">Year 4</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-field">
          <mat-label>GPA (0.0 - 10.0)</mat-label>
          <input matInput formControlName="gpa" type="number" step="0.1" min="0" max="10">
          <mat-error *ngIf="f['gpa'].hasError('required')">GPA is required</mat-error>
          <mat-error *ngIf="f['gpa'].hasError('min') || f['gpa'].hasError('max')">GPA must be between 0.0 and 10.0</mat-error>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-divider></mat-divider>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" (click)="submit()" [disabled]="studentForm.invalid">
        <mat-icon>save</mat-icon> Add Student
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-header { display: flex; align-items: center; gap: 12px; padding: 20px 24px 16px; }
    .dialog-icon { color: #1976d2; font-size: 28px; width: 28px; height: 28px; }
    h2[mat-dialog-title] { margin: 0; font-size: 1.3rem; }
    mat-dialog-content { padding: 20px 24px !important; }
    .student-form { display: flex; flex-direction: column; gap: 8px; min-width: 500px; }
    .form-row { display: flex; gap: 16px; }
    .half-field { flex: 1; }
    .full-field { width: 100%; }
  `]
})
export class AddStudentDialogComponent {
  studentForm: FormGroup;
  departments = ['Computer Science', 'Mathematics', 'Physics', 'Electronics', 'Chemistry', 'Mechanical', 'Civil'];

  constructor(private fb: FormBuilder, private dialogRef: MatDialogRef<AddStudentDialogComponent>) {
    this.studentForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      department: ['', Validators.required],
      year: [1, Validators.required],
      gpa: [0, [Validators.required, Validators.min(0), Validators.max(10)]]
    });
  }

  get f() { return this.studentForm.controls; }

  submit(): void {
    if (this.studentForm.valid) {
      this.dialogRef.close({
        ...this.studentForm.value,
        enrolledCourses: [],
        registeredDate: new Date().toISOString().split('T')[0],
        status: 'active'
      });
    } else {
      this.studentForm.markAllAsTouched();
    }
  }
}
