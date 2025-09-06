import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import db from '../config/database';
import { authenticateToken, requireRole } from '../middleware/auth';
import { User, LoginRequest, LoginResponse } from '../types';

const router = express.Router();

// Login endpoint
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid input', errors: errors.array() });
    }

    const { email, password }: LoginRequest = req.body;

    // Check if user exists in students table
    const [students] = await db.execute(
      'SELECT student_id as id, name, email, password, department, semester, roll_no FROM students WHERE email = ?',
      [email]
    );

    if (Array.isArray(students) && students.length > 0) {
      const student = students[0] as any;
      const isValidPassword = await bcrypt.compare(password, student.password);
      
      if (isValidPassword) {
        const user: User = {
          id: student.id,
          name: student.name,
          email: student.email,
          role: 'student',
          department: student.department,
          semester: student.semester,
          roll_no: student.roll_no
        };

        const token = jwt.sign(user, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: '24h' });
        
        const response: LoginResponse = { token, user };
        return res.json(response);
      }
    }

    // Check if user exists in faculty table
    const [faculty] = await db.execute(
      'SELECT faculty_id as id, name, email, password, department FROM faculty WHERE email = ?',
      [email]
    );

    if (Array.isArray(faculty) && faculty.length > 0) {
      const facultyMember = faculty[0] as any;
      const isValidPassword = await bcrypt.compare(password, facultyMember.password);
      
      if (isValidPassword) {
        const user: User = {
          id: facultyMember.id,
          name: facultyMember.name,
          email: facultyMember.email,
          role: 'faculty',
          department: facultyMember.department
        };

        const token = jwt.sign(user, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: '24h' });
        
        const response: LoginResponse = { token, user };
        return res.json(response);
      }
    }

    // Check if user exists in admins table
    const [admins] = await db.execute(
      'SELECT admin_id as id, name, email, password FROM admins WHERE email = ?',
      [email]
    );

    if (Array.isArray(admins) && admins.length > 0) {
      const admin = admins[0] as any;
      const isValidPassword = await bcrypt.compare(password, admin.password);
      
      if (isValidPassword) {
        const user: User = {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: 'admin'
        };

        const token = jwt.sign(user, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: '24h' });
        
        const response: LoginResponse = { token, user };
        return res.json(response);
      }
    }

    res.status(401).json({ message: 'Invalid credentials' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Register endpoint (admin only)
router.post('/register', authenticateToken, requireRole(['admin']), [
  body('name').isLength({ min: 2 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['student', 'faculty']),
  body('department').isLength({ min: 2 }),
  body('semester').optional().isInt({ min: 1, max: 8 }),
  body('roll_no').optional().isLength({ min: 3 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid input', errors: errors.array() });
    }

    const { name, email, password, role, department, semester, roll_no } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    if (role === 'student') {
      if (!semester || !roll_no) {
        return res.status(400).json({ message: 'Semester and roll number required for students' });
      }

      await db.execute(
        'INSERT INTO students (name, email, password, department, semester, roll_no) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, hashedPassword, department, semester, roll_no]
      );
    } else if (role === 'faculty') {
      await db.execute(
        'INSERT INTO faculty (name, email, password, department) VALUES (?, ?, ?, ?)',
        [name, email, hashedPassword, department]
      );
    }

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    if (error instanceof Error && error.message.includes('Duplicate entry')) {
      res.status(400).json({ message: 'Email already exists' });
    } else {
      res.status(500).json({ message: 'Internal server error' });
    }
  }
});

// Get current user profile
router.get('/profile', authenticateToken, (req: any, res) => {
  res.json({ user: req.user });
});

export default router;
