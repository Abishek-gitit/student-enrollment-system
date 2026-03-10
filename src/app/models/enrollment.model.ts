export interface Enrollment {
  id: number;
  studentId: number;
  courseId: number;
  enrollmentDate: string;
  status: 'enrolled' | 'completed' | 'dropped' | 'waitlisted';
  grade?: string;
  notes?: string;
}

export class EnrollmentClass implements Enrollment {
  id: number;
  studentId: number;
  courseId: number;
  enrollmentDate: string;
  status: 'enrolled' | 'completed' | 'dropped' | 'waitlisted';
  grade?: string;
  notes?: string;

  constructor(data: Partial<Enrollment> = {}) {
    this.id = data.id ?? 0;
    this.studentId = data.studentId ?? 0;
    this.courseId = data.courseId ?? 0;
    this.enrollmentDate = data.enrollmentDate ?? new Date().toISOString();
    this.status = data.status ?? 'enrolled';
    this.grade = data.grade;
    this.notes = data.notes;
  }
}
