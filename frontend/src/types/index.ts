export interface User {
  id: number;
  name: string;
  email: string;
  role: 'student' | 'faculty' | 'admin';
  department?: string;
  semester?: number;
  roll_no?: string;
}

export interface Student {
  student_id: number;
  name: string;
  roll_no: string;
  email: string;
  department: string;
  semester: number;
  created_at: string;
  updated_at: string;
}

export interface Faculty {
  faculty_id: number;
  name: string;
  email: string;
  department: string;
  created_at: string;
  updated_at: string;
}

export interface Course {
  course_id: number;
  course_name: string;
  course_code: string;
  faculty_id: number;
  semester: number;
  faculty_name?: string;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  att_id: number;
  student_id: number;
  course_id: number;
  date: string;
  status: 'Present' | 'Absent';
  marked_by: number;
  student_name?: string;
  course_name?: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  notification_id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  user_id?: number;
  user_type: 'student' | 'faculty' | 'all';
  is_read: boolean;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface AttendanceRequest {
  course_id: number;
  date: string;
  attendance: Array<{
    student_id: number;
    status: 'Present' | 'Absent';
  }>;
}

export interface AttendanceReport {
  total_days: number;
  present_days: number;
  absent_days: number;
  attendance_percentage: number;
  recent_attendance: Attendance[];
}

export interface CourseReport {
  course_id: number;
  course_name: string;
  total_students: number;
  average_attendance: number;
  attendance_by_date: Array<{
    date: string;
    present_count: number;
    absent_count: number;
    total_count: number;
  }>;
}

export interface DashboardStats {
  total_students: number;
  total_faculty: number;
  total_courses: number;
  today_attendance_percentage: number;
}

export interface MonthlyTrend {
  attendance_date: string;
  total_records: number;
  present_records: number;
}

export interface CourseComparison {
  course_name: string;
  total_records: number;
  present_records: number;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
