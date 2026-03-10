import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Enrollment } from '../models/enrollment.model';

@Injectable({
  providedIn: 'root'
})
export class EnrollmentService {
  private apiUrl = 'assets/data/db.json';
  private enrollmentsSubject = new BehaviorSubject<Enrollment[]>([]);
  public enrollments$ = this.enrollmentsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadEnrollments();
  }

  private loadEnrollments(): void {
    this.http.get<{ enrollments: Enrollment[] }>(this.apiUrl).pipe(
      map(res => res.enrollments)
    ).subscribe(enrollments => this.enrollmentsSubject.next(enrollments));
  }

  getEnrollments(): Observable<Enrollment[]> {
    return this.enrollments$;
  }

  getEnrollmentsByStudent(studentId: number): Observable<Enrollment[]> {
    return this.enrollments$.pipe(
      map(enrollments => enrollments.filter(e => e.studentId === studentId))
    );
  }

  getEnrollmentsByCourse(courseId: number): Observable<Enrollment[]> {
    return this.enrollments$.pipe(
      map(enrollments => enrollments.filter(e => e.courseId === courseId))
    );
  }

  createEnrollment(studentId: number, courseId: number, notes?: string): Observable<Enrollment> {
    const current = this.enrollmentsSubject.value;
    const existing = current.find(e => e.studentId === studentId && e.courseId === courseId);
    if (existing) {
      return throwError(() => new Error('Student is already enrolled in this course'));
    }
    const newId = current.length > 0 ? Math.max(...current.map(e => e.id)) + 1 : 1;
    const newEnrollment: Enrollment = {
      id: newId,
      studentId,
      courseId,
      enrollmentDate: new Date().toISOString().split('T')[0],
      status: 'enrolled',
      notes: notes || ''
    };
    this.enrollmentsSubject.next([...current, newEnrollment]);
    return of(newEnrollment);
  }

  dropEnrollment(enrollmentId: number): Observable<void> {
    const current = this.enrollmentsSubject.value;
    const updated = current.map(e =>
      e.id === enrollmentId ? { ...e, status: 'dropped' as const } : e
    );
    this.enrollmentsSubject.next(updated);
    return of(undefined);
  }

  getTotalEnrollments(): Observable<number> {
    return this.enrollments$.pipe(
      map(e => e.filter(en => en.status === 'enrolled').length)
    );
  }
}
