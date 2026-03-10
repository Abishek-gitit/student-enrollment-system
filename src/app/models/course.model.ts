export interface Course {
  id: number;
  code: string;
  name: string;
  description: string;
  instructor: string;
  department: string;
  credits: number;
  maxSeats: number;
  enrolledCount: number;
  schedule: string;
  startDate: string;
  endDate: string;
  fee: number;
  category: string;
  status: 'open' | 'closed' | 'waitlist';
  tags: string[];
}

export class CourseClass implements Course {
  id: number;
  code: string;
  name: string;
  description: string;
  instructor: string;
  department: string;
  credits: number;
  maxSeats: number;
  enrolledCount: number;
  schedule: string;
  startDate: string;
  endDate: string;
  fee: number;
  category: string;
  status: 'open' | 'closed' | 'waitlist';
  tags: string[];

  constructor(data: Partial<Course> = {}) {
    this.id = data.id ?? 0;
    this.code = data.code ?? '';
    this.name = data.name ?? '';
    this.description = data.description ?? '';
    this.instructor = data.instructor ?? '';
    this.department = data.department ?? '';
    this.credits = data.credits ?? 3;
    this.maxSeats = data.maxSeats ?? 30;
    this.enrolledCount = data.enrolledCount ?? 0;
    this.schedule = data.schedule ?? '';
    this.startDate = data.startDate ?? '';
    this.endDate = data.endDate ?? '';
    this.fee = data.fee ?? 0;
    this.category = data.category ?? '';
    this.status = data.status ?? 'open';
    this.tags = data.tags ?? [];
  }

  get availableSeats(): number {
    return this.maxSeats - this.enrolledCount;
  }

  get isLimitedSeats(): boolean {
    return this.availableSeats <= 5;
  }

  get occupancyPercent(): number {
    return Math.round((this.enrolledCount / this.maxSeats) * 100);
  }
}
