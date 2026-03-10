import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Course } from '../models/course.model';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private apiUrl = 'assets/data/db.json';
  private coursesSubject = new BehaviorSubject<Course[]>([]);
  public courses$ = this.coursesSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadCourses();
  }

  private loadCourses(): void {
    this.http.get<{ courses: Course[] }>(this.apiUrl).pipe(
      map(res => res.courses)
    ).subscribe(courses => this.coursesSubject.next(courses));
  }

  getCourses(): Observable<Course[]> {
    return this.http.get<{ courses: Course[] }>(this.apiUrl).pipe(
      map(res => res.courses),
      catchError(err => throwError(() => new Error('Failed to fetch courses')))
    );
  }

  getCourseById(id: number): Observable<Course | undefined> {
    return this.getCourses().pipe(
      map(courses => courses.find(c => c.id === id))
    );
  }

  getCoursesByIds(ids: number[]): Observable<Course[]> {
    return this.getCourses().pipe(
      map(courses => courses.filter(c => ids.includes(c.id)))
    );
  }

  addCourse(course: Omit<Course, 'id'>): Observable<Course> {
    const current = this.coursesSubject.value;
    const newId = current.length > 0 ? Math.max(...current.map(c => c.id)) + 1 : 1;
    const newCourse: Course = { ...course, id: newId };
    this.coursesSubject.next([...current, newCourse]);
    return new Observable(observer => {
      observer.next(newCourse);
      observer.complete();
    });
  }

  updateCourseEnrollment(courseId: number, increment: boolean): Observable<Course> {
    const current = this.coursesSubject.value;
    const course = current.find(c => c.id === courseId);
    if (!course) return throwError(() => new Error('Course not found'));
    const updated = {
      ...course,
      enrolledCount: increment ? course.enrolledCount + 1 : course.enrolledCount - 1,
      status: this.calculateStatus(course.maxSeats, increment ? course.enrolledCount + 1 : course.enrolledCount - 1)
    };
    const updatedList = current.map(c => c.id === courseId ? updated : c);
    this.coursesSubject.next(updatedList);
    return new Observable(observer => {
      observer.next(updated);
      observer.complete();
    });
  }

  private calculateStatus(maxSeats: number, enrolledCount: number): 'open' | 'closed' | 'waitlist' {
    const percent = (enrolledCount / maxSeats) * 100;
    if (percent >= 100) return 'closed';
    if (percent >= 85) return 'waitlist';
    return 'open';
  }

  getDepartments(): Observable<string[]> {
    return this.getCourses().pipe(
      map(courses => [...new Set(courses.map(c => c.department))].sort())
    );
  }

  getCategories(): Observable<string[]> {
    return this.getCourses().pipe(
      map(courses => [...new Set(courses.map(c => c.category))].sort())
    );
  }
}
