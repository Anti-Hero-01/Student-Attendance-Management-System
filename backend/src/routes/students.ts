import express from 'express';
import db from '../config/database';
import { authenticateToken, requireRole } from '../middleware/auth';
import { AttendanceReport, Course } from '../types';

const router = express.Router();

// Get student's attendance report
router.get('/:id/attendance', authenticateToken, requireRole(['student', 'faculty', 'admin']), async (req: any, res) => {
  try {
    const { id } = req.params;
    const studentId = parseInt(id);

    // Check if user can access this student's data
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get student info
    const [studentData] = await db.execute(
      'SELECT name, roll_no, department, semester FROM students WHERE student_id = ?',
      [studentId]
    );

    if (!Array.isArray(studentData) || studentData.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Get attendance summary
    const [summary] = await db.execute(
      `SELECT 
         COUNT(*) as total_days,
         SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present_days,
         SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absent_days
       FROM attendance 
       WHERE student_id = ?`,
      [studentId]
    );

    const summaryData = Array.isArray(summary) ? summary[0] as any : null;
    const totalDays = summaryData?.total_days || 0;
    const presentDays = summaryData?.present_days || 0;
    const attendancePercentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    // Get recent attendance records
    const [recentAttendance] = await db.execute(
      `SELECT a.att_id, a.course_id, a.date, a.status, a.created_at,
              c.course_name, c.course_code
       FROM attendance a
       INNER JOIN courses c ON a.course_id = c.course_id
       WHERE a.student_id = ?
       ORDER BY a.date DESC
       LIMIT 20`,
      [studentId]
    );

    const report: AttendanceReport = {
      total_days: totalDays,
      present_days: presentDays,
      absent_days: summaryData?.absent_days || 0,
      attendance_percentage: Math.round(attendancePercentage * 100) / 100,
      recent_attendance: recentAttendance as any[]
    };

    res.json({ 
      student: studentData[0],
      report 
    });
  } catch (error) {
    console.error('Get student attendance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get student's enrolled courses
router.get('/:id/courses', authenticateToken, requireRole(['student', 'faculty', 'admin']), async (req: any, res) => {
  try {
    const { id } = req.params;
    const studentId = parseInt(id);

    // Check if user can access this student's data
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const [courses] = await db.execute(
      `SELECT c.course_id, c.course_name, c.course_code, c.semester, c.created_at, c.updated_at,
              f.name as faculty_name
       FROM courses c
       INNER JOIN student_courses sc ON c.course_id = sc.course_id
       INNER JOIN faculty f ON c.faculty_id = f.faculty_id
       WHERE sc.student_id = ?
       ORDER BY c.semester, c.course_name`,
      [studentId]
    );

    res.json({ courses });
  } catch (error) {
    console.error('Get student courses error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all students (admin/faculty only)
router.get('/', authenticateToken, requireRole(['faculty', 'admin']), async (req: any, res) => {
  try {
    const { page = 1, limit = 10, search = '', department = '', semester = '' } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

    let whereClause = '1=1';
    const params: any[] = [];

    if (search) {
      whereClause += ' AND (name LIKE ? OR roll_no LIKE ? OR email LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (department) {
      whereClause += ' AND department = ?';
      params.push(department);
    }

    if (semester) {
      whereClause += ' AND semester = ?';
      params.push(parseInt(semester as string));
    }

    // Get total count
    const [countResult] = await db.execute(
      `SELECT COUNT(*) as total FROM students WHERE ${whereClause}`,
      params
    );

    const total = Array.isArray(countResult) ? (countResult[0] as any).total : 0;

    // Get students
    const [students] = await db.execute(
      `SELECT student_id, name, roll_no, email, department, semester, created_at, updated_at
       FROM students 
       WHERE ${whereClause}
       ORDER BY name
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit as string), offset]
    );

    res.json({
      students,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
