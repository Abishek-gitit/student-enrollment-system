import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Student } from '../models/student.model';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private apiUrl = 'assets/data/db.json';
  private studentsSubject = new BehaviorSubject<Student[]>([]);
  public students$ = this.studentsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadStudents();
  }

  private loadStudents(): void {
    this.http.get<{ students: Student[] }>(this.apiUrl).pipe(
      map(res => res.students),
      catchError(err => throwError(() => err))
    ).subscribe(students => this.studentsSubject.next(students));
  }

  getStudents(): Observable<Student[]> {
    return this.http.get<{ students: Student[] }>(this.apiUrl).pipe(
      map(res => res.students),
      catchError(err => throwError(() => new Error('Failed to fetch students')))
    );
  }

  getStudentById(id: number): Observable<Student | undefined> {
    return this.getStudents().pipe(
      map(students => students.find(s => s.id === id))
    );
  }

  addStudent(student: Omit<Student, 'id'>): Observable<Student> {
    const current = this.studentsSubject.value;
    const newId = current.length > 0 ? Math.max(...current.map(s => s.id)) + 1 : 1;
    const newStudent: Student = { ...student, id: newId };
    this.studentsSubject.next([...current, newStudent]);
    return new Observable(observer => {
      observer.next(newStudent);
      observer.complete();
    });
  }

  updateStudent(student: Student): Observable<Student> {
    const current = this.studentsSubject.value;
    const index = current.findIndex(s => s.id === student.id);
    if (index !== -1) {
      const updated = [...current];
      updated[index] = student;
      this.studentsSubject.next(updated);
    }
    return new Observable(observer => {
      observer.next(student);
      observer.complete();
    });
  }

  deleteStudent(id: number): Observable<void> {
    const current = this.studentsSubject.value;
    this.studentsSubject.next(current.filter(s => s.id !== id));
    return new Observable(observer => {
      observer.next();
      observer.complete();
    });
  }

  enrollStudentInCourse(studentId: number, courseId: number): Observable<Student> {
    const current = this.studentsSubject.value;
    const student = current.find(s => s.id === studentId);
    if (!student) {
      return throwError(() => new Error('Student not found'));
    }
    if (student.enrolledCourses.includes(courseId)) {
      return throwError(() => new Error('Already enrolled'));
    }
    const updated = { ...student, enrolledCourses: [...student.enrolledCourses, courseId] };
    return this.updateStudent(updated);
  }

  getDepartments(): Observable<string[]> {
    return this.getStudents().pipe(
      map(students => [...new Set(students.map(s => s.department))].sort())
    );
  }
}
