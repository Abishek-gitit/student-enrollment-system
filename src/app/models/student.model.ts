export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  year: number;
  gpa: number;
  enrolledCourses: number[];
  profileImage?: string;
  registeredDate: string;
  status: 'active' | 'inactive' | 'suspended';
}

export class StudentClass implements Student {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  year: number;
  gpa: number;
  enrolledCourses: number[];
  profileImage?: string;
  registeredDate: string;
  status: 'active' | 'inactive' | 'suspended';

  constructor(data: Partial<Student> = {}) {
    this.id = data.id ?? 0;
    this.firstName = data.firstName ?? '';
    this.lastName = data.lastName ?? '';
    this.email = data.email ?? '';
    this.phone = data.phone ?? '';
    this.department = data.department ?? '';
    this.year = data.year ?? 1;
    this.gpa = data.gpa ?? 0.0;
    this.enrolledCourses = data.enrolledCourses ?? [];
    this.profileImage = data.profileImage;
    this.registeredDate = data.registeredDate ?? new Date().toISOString();
    this.status = data.status ?? 'active';
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get courseCount(): number {
    return this.enrolledCourses.length;
  }
}
