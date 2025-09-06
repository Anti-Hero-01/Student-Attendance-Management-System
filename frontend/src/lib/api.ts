import axios from 'axios';
import { 
  LoginRequest, 
  LoginResponse, 
  User, 
  Student, 
  Course, 
  Attendance, 
  AttendanceReport, 
  CourseReport,
  DashboardStats,
  Notification,
  PaginationResponse
} from '@/types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  getProfile: async (): Promise<{ user: User }> => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
};

// Students API
export const studentsAPI = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    semester?: string;
  }): Promise<PaginationResponse<Student>> => {
    const response = await api.get('/students', { params });
    return response.data;
  },

  getAttendance: async (id: number): Promise<{ student: Student; report: AttendanceReport }> => {
    const response = await api.get(`/students/${id}/attendance`);
    return response.data;
  },

  getCourses: async (id: number): Promise<{ courses: Course[] }> => {
    const response = await api.get(`/students/${id}/courses`);
    return response.data;
  },
};

// Faculty API
export const facultyAPI = {
  getCourses: async (): Promise<{ courses: Course[] }> => {
    const response = await api.get('/faculty/courses');
    return response.data;
  },

  getCourseStudents: async (courseId: number): Promise<{ students: Student[] }> => {
    const response = await api.get(`/faculty/courses/${courseId}/students`);
    return response.data;
  },

  markAttendance: async (data: {
    course_id: number;
    date: string;
    attendance: Array<{
      student_id: number;
      status: 'Present' | 'Absent';
    }>;
  }): Promise<{ message: string }> => {
    const response = await api.post('/faculty/attendance', data);
    return response.data;
  },

  updateAttendance: async (id: number, status: 'Present' | 'Absent'): Promise<{ message: string }> => {
    const response = await api.put(`/faculty/attendance/${id}`, { status });
    return response.data;
  },

  getCourseAttendance: async (courseId: number): Promise<{ attendance: Attendance[] }> => {
    const response = await api.get(`/faculty/courses/${courseId}/attendance`);
    return response.data;
  },
};

// Reports API
export const reportsAPI = {
  getCourseReport: async (courseId: number): Promise<{ course: Course; report: CourseReport }> => {
    const response = await api.get(`/reports/course/${courseId}`);
    return response.data;
  },

  getStudentReport: async (studentId: number): Promise<{
    student: Student;
    overall_attendance: {
      total_days: number;
      present_days: number;
      absent_days: number;
      attendance_percentage: number;
    };
    course_reports: Array<{
      course_id: number;
      course_name: string;
      course_code: string;
      total_days: number;
      present_days: number;
      absent_days: number;
      attendance_percentage: number;
    }>;
  }> => {
    const response = await api.get(`/reports/student/${studentId}`);
    return response.data;
  },

  getDashboardStats: async (): Promise<{
    stats: DashboardStats;
    monthly_trends: Array<{
      attendance_date: string;
      total_records: number;
      present_records: number;
    }>;
    course_comparison: Array<{
      course_name: string;
      total_records: number;
      present_records: number;
    }>;
  }> => {
    const response = await api.get('/reports/dashboard');
    return response.data;
  },
};

// Notifications API
export const notificationsAPI = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    unread_only?: boolean;
  }): Promise<PaginationResponse<Notification>> => {
    const response = await api.get('/notifications', { params });
    return response.data;
  },

  markAsRead: async (id: number): Promise<{ message: string }> => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  },

  markAllAsRead: async (): Promise<{ message: string }> => {
    const response = await api.put('/notifications/read-all');
    return response.data;
  },

  getUnreadCount: async (): Promise<{ unread_count: number }> => {
    const response = await api.get('/notifications/unread-count');
    return response.data;
  },
};

export default api;
