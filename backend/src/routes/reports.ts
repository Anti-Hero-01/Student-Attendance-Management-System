import express from 'express';
import db from '../config/database';
import { authenticateToken, requireRole } from '../middleware/auth';
import { CourseReport } from '../types';

const router = express.Router();

// Get course-wise attendance report
router.get('/course/:courseId', authenticateToken, requireRole(['faculty', 'admin']), async (req: any, res) => {
  try {
    const { courseId } = req.params;
    const facultyId = req.user.id;

    // Verify faculty teaches this course (if not admin)
    if (req.user.role === 'faculty') {
      const [courseCheck] = await db.execute(
        'SELECT course_id FROM courses WHERE course_id = ? AND faculty_id = ?',
        [courseId, facultyId]
      );

      if (!Array.isArray(courseCheck) || courseCheck.length === 0) {
        return res.status(404).json({ message: 'Course not found or access denied' });
      }
    }

    // Get course info
    const [courseData] = await db.execute(
      `SELECT c.course_id, c.course_name, c.course_code, c.semester,
              f.name as faculty_name, f.department
       FROM courses c
       INNER JOIN faculty f ON c.faculty_id = f.faculty_id
       WHERE c.course_id = ?`,
      [courseId]
    );

    if (!Array.isArray(courseData) || courseData.length === 0) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Get total students enrolled
    const [enrollmentData] = await db.execute(
      'SELECT COUNT(*) as total_students FROM student_courses WHERE course_id = ?',
      [courseId]
    );

    const totalStudents = Array.isArray(enrollmentData) ? (enrollmentData[0] as any).total_students : 0;

    // Get attendance by date
    const [attendanceByDate] = await db.execute(
      `SELECT 
         a.date,
         COUNT(*) as total_count,
         SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as present_count,
         SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) as absent_count
       FROM attendance a
       WHERE a.course_id = ?
       GROUP BY a.date
       ORDER BY a.date DESC`,
      [courseId]
    );

    // Calculate average attendance
    const attendanceRecords = attendanceByDate as any[];
    const totalDays = attendanceRecords.length;
    const totalPossibleAttendance = totalStudents * totalDays;
    const totalPresentAttendance = attendanceRecords.reduce((sum, record) => sum + record.present_count, 0);
    const averageAttendance = totalPossibleAttendance > 0 ? (totalPresentAttendance / totalPossibleAttendance) * 100 : 0;

    const report: CourseReport = {
      course_id: parseInt(courseId),
      course_name: (courseData[0] as any).course_name,
      total_students: totalStudents,
      average_attendance: Math.round(averageAttendance * 100) / 100,
      attendance_by_date: attendanceRecords.map(record => ({
        date: record.date,
        present_count: record.present_count,
        absent_count: record.absent_count,
        total_count: record.total_count
      }))
    };

    res.json({ 
      course: courseData[0],
      report 
    });
  } catch (error) {
    console.error('Get course report error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get student-wise attendance report
router.get('/student/:studentId', authenticateToken, requireRole(['student', 'faculty', 'admin']), async (req: any, res) => {
  try {
    const { studentId } = req.params;
    const studentIdNum = parseInt(studentId);

    // Check if user can access this student's data
    if (req.user.role === 'student' && req.user.id !== studentIdNum) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get student info
    const [studentData] = await db.execute(
      'SELECT student_id, name, roll_no, email, department, semester FROM students WHERE student_id = ?',
      [studentIdNum]
    );

    if (!Array.isArray(studentData) || studentData.length === 0) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Get attendance by course
    const [attendanceByCourse] = await db.execute(
      `SELECT 
         c.course_id,
         c.course_name,
         c.course_code,
         COUNT(*) as total_days,
         SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as present_days,
         SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) as absent_days
       FROM attendance a
       INNER JOIN courses c ON a.course_id = c.course_id
       WHERE a.student_id = ?
       GROUP BY c.course_id, c.course_name, c.course_code
       ORDER BY c.course_name`,
      [studentIdNum]
    );

    const courseReports = (attendanceByCourse as any[]).map(course => {
      const totalDays = course.total_days;
      const presentDays = course.present_days;
      const attendancePercentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

      return {
        course_id: course.course_id,
        course_name: course.course_name,
        course_code: course.course_code,
        total_days: totalDays,
        present_days: presentDays,
        absent_days: course.absent_days,
        attendance_percentage: Math.round(attendancePercentage * 100) / 100
      };
    });

    // Calculate overall attendance
    const totalDays = courseReports.reduce((sum, course) => sum + course.total_days, 0);
    const totalPresentDays = courseReports.reduce((sum, course) => sum + course.present_days, 0);
    const overallAttendancePercentage = totalDays > 0 ? (totalPresentDays / totalDays) * 100 : 0;

    res.json({
      student: studentData[0],
      overall_attendance: {
        total_days: totalDays,
        present_days: totalPresentDays,
        absent_days: totalDays - totalPresentDays,
        attendance_percentage: Math.round(overallAttendancePercentage * 100) / 100
      },
      course_reports: courseReports
    });
  } catch (error) {
    console.error('Get student report error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get dashboard statistics
router.get('/dashboard', authenticateToken, requireRole(['faculty', 'admin']), async (req: any, res) => {
  try {
    // Get total students
    const [studentCount] = await db.execute('SELECT COUNT(*) as total FROM students');
    const totalStudents = Array.isArray(studentCount) ? (studentCount[0] as any).total : 0;

    // Get total faculty
    const [facultyCount] = await db.execute('SELECT COUNT(*) as total FROM faculty');
    const totalFaculty = Array.isArray(facultyCount) ? (facultyCount[0] as any).total : 0;

    // Get total courses
    const [courseCount] = await db.execute('SELECT COUNT(*) as total FROM courses');
    const totalCourses = Array.isArray(courseCount) ? (courseCount[0] as any).total : 0;

    // Get today's attendance percentage
    const [todayAttendance] = await db.execute(
      `SELECT 
         COUNT(*) as total_records,
         SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present_records
       FROM attendance 
       WHERE date = CURDATE()`
    );

    const todayData = Array.isArray(todayAttendance) ? todayAttendance[0] as any : null;
    const todayAttendancePercentage = todayData && todayData.total_records > 0 
      ? (todayData.present_records / todayData.total_records) * 100 
      : 0;

    // Get monthly attendance trends (last 30 days)
    const [monthlyTrends] = await db.execute(
      `SELECT 
         DATE(date) as attendance_date,
         COUNT(*) as total_records,
         SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present_records
       FROM attendance 
       WHERE date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY DATE(date)
       ORDER BY attendance_date`
    );

    // Get course attendance comparison
    const [courseComparison] = await db.execute(
      `SELECT 
         c.course_name,
         COUNT(a.att_id) as total_records,
         SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as present_records
       FROM courses c
       LEFT JOIN attendance a ON c.course_id = a.course_id
       WHERE a.date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY c.course_id, c.course_name
       ORDER BY present_records DESC
       LIMIT 10`
    );

    res.json({
      stats: {
        total_students: totalStudents,
        total_faculty: totalFaculty,
        total_courses: totalCourses,
        today_attendance_percentage: Math.round(todayAttendancePercentage * 100) / 100
      },
      monthly_trends: monthlyTrends,
      course_comparison: courseComparison
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
