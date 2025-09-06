import express from 'express';
import { body, validationResult } from 'express-validator';
import db from '../config/database';
import { authenticateToken, requireRole } from '../middleware/auth';
import { AttendanceRequest, Course } from '../types';

const router = express.Router();

// Get courses taught by faculty
router.get('/courses', authenticateToken, requireRole(['faculty']), async (req: any, res) => {
  try {
    const facultyId = req.user.id;
    
    const [courses] = await db.execute(
      `SELECT c.course_id, c.course_name, c.course_code, c.semester, c.created_at, c.updated_at
       FROM courses c 
       WHERE c.faculty_id = ?
       ORDER BY c.semester, c.course_name`,
      [facultyId]
    );

    res.json({ courses });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get students enrolled in a course
router.get('/courses/:courseId/students', authenticateToken, requireRole(['faculty']), async (req: any, res) => {
  try {
    const { courseId } = req.params;
    const facultyId = req.user.id;

    // Verify faculty teaches this course
    const [courseCheck] = await db.execute(
      'SELECT course_id FROM courses WHERE course_id = ? AND faculty_id = ?',
      [courseId, facultyId]
    );

    if (!Array.isArray(courseCheck) || courseCheck.length === 0) {
      return res.status(404).json({ message: 'Course not found or access denied' });
    }

    const [students] = await db.execute(
      `SELECT s.student_id, s.name, s.roll_no, s.email, s.department, s.semester
       FROM students s
       INNER JOIN student_courses sc ON s.student_id = sc.student_id
       WHERE sc.course_id = ?
       ORDER BY s.name`,
      [courseId]
    );

    res.json({ students });
  } catch (error) {
    console.error('Get course students error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Mark attendance for a course
router.post('/attendance', authenticateToken, requireRole(['faculty']), [
  body('course_id').isInt(),
  body('date').isISO8601(),
  body('attendance').isArray(),
  body('attendance.*.student_id').isInt(),
  body('attendance.*.status').isIn(['Present', 'Absent'])
], async (req: any, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid input', errors: errors.array() });
    }

    const { course_id, date, attendance }: AttendanceRequest = req.body;
    const facultyId = req.user.id;

    // Verify faculty teaches this course
    const [courseCheck] = await db.execute(
      'SELECT course_id FROM courses WHERE course_id = ? AND faculty_id = ?',
      [course_id, facultyId]
    );

    if (!Array.isArray(courseCheck) || courseCheck.length === 0) {
      return res.status(404).json({ message: 'Course not found or access denied' });
    }

    // Check if attendance already marked for this date
    const [existingAttendance] = await db.execute(
      'SELECT att_id FROM attendance WHERE course_id = ? AND date = ?',
      [course_id, date]
    );

    if (Array.isArray(existingAttendance) && existingAttendance.length > 0) {
      return res.status(400).json({ message: 'Attendance already marked for this date' });
    }

    // Insert attendance records
    for (const record of attendance) {
      await db.execute(
        'INSERT INTO attendance (student_id, course_id, date, status, marked_by) VALUES (?, ?, ?, ?, ?)',
        [record.student_id, course_id, date, record.status, facultyId]
      );
    }

    res.status(201).json({ message: 'Attendance marked successfully' });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update attendance record
router.put('/attendance/:id', authenticateToken, requireRole(['faculty']), [
  body('status').isIn(['Present', 'Absent'])
], async (req: any, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid input', errors: errors.array() });
    }

    const { id } = req.params;
    const { status } = req.body;
    const facultyId = req.user.id;

    // Verify faculty marked this attendance
    const [attendanceCheck] = await db.execute(
      'SELECT att_id FROM attendance WHERE att_id = ? AND marked_by = ?',
      [id, facultyId]
    );

    if (!Array.isArray(attendanceCheck) || attendanceCheck.length === 0) {
      return res.status(404).json({ message: 'Attendance record not found or access denied' });
    }

    await db.execute(
      'UPDATE attendance SET status = ? WHERE att_id = ?',
      [status, id]
    );

    res.json({ message: 'Attendance updated successfully' });
  } catch (error) {
    console.error('Update attendance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get attendance history for a course
router.get('/courses/:courseId/attendance', authenticateToken, requireRole(['faculty']), async (req: any, res) => {
  try {
    const { courseId } = req.params;
    const facultyId = req.user.id;

    // Verify faculty teaches this course
    const [courseCheck] = await db.execute(
      'SELECT course_id FROM courses WHERE course_id = ? AND faculty_id = ?',
      [courseId, facultyId]
    );

    if (!Array.isArray(courseCheck) || courseCheck.length === 0) {
      return res.status(404).json({ message: 'Course not found or access denied' });
    }

    const [attendance] = await db.execute(
      `SELECT a.att_id, a.student_id, a.date, a.status, a.created_at,
              s.name as student_name, s.roll_no
       FROM attendance a
       INNER JOIN students s ON a.student_id = s.student_id
       WHERE a.course_id = ?
       ORDER BY a.date DESC, s.name`,
      [courseId]
    );

    res.json({ attendance });
  } catch (error) {
    console.error('Get course attendance error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
