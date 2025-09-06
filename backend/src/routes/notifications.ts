import express from 'express';
import { body, validationResult } from 'express-validator';
import db from '../config/database';
import { authenticateToken, requireRole } from '../middleware/auth';
import { Notification } from '../types';

const router = express.Router();

// Get notifications for current user
router.get('/', authenticateToken, async (req: any, res) => {
  try {
    const { page = 1, limit = 10, unread_only = false } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

    let whereClause = 'user_type = "all"';
    const params: any[] = [];

    if (req.user.role === 'student') {
      whereClause += ' OR (user_type = "student" AND (user_id IS NULL OR user_id = ?))';
      params.push(req.user.id);
    } else if (req.user.role === 'faculty') {
      whereClause += ' OR (user_type = "faculty" AND (user_id IS NULL OR user_id = ?))';
      params.push(req.user.id);
    }

    if (unread_only === 'true') {
      whereClause += ' AND is_read = FALSE';
    }

    // Get total count
    const [countResult] = await db.execute(
      `SELECT COUNT(*) as total FROM notifications WHERE ${whereClause}`,
      params
    );

    const total = Array.isArray(countResult) ? (countResult[0] as any).total : 0;

    // Get notifications
    const [notifications] = await db.execute(
      `SELECT notification_id, title, message, type, user_id, user_type, is_read, created_at
       FROM notifications 
       WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit as string), offset]
    );

    res.json({
      notifications,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Mark notification as read
router.put('/:id/read', authenticateToken, async (req: any, res) => {
  try {
    const { id } = req.params;

    await db.execute(
      'UPDATE notifications SET is_read = TRUE WHERE notification_id = ?',
      [id]
    );

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Mark all notifications as read
router.put('/read-all', authenticateToken, async (req: any, res) => {
  try {
    let whereClause = 'user_type = "all"';
    const params: any[] = [];

    if (req.user.role === 'student') {
      whereClause += ' OR (user_type = "student" AND (user_id IS NULL OR user_id = ?))';
      params.push(req.user.id);
    } else if (req.user.role === 'faculty') {
      whereClause += ' OR (user_type = "faculty" AND (user_id IS NULL OR user_id = ?))';
      params.push(req.user.id);
    }

    await db.execute(
      `UPDATE notifications SET is_read = TRUE WHERE ${whereClause}`,
      params
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create notification (admin only)
router.post('/', authenticateToken, requireRole(['admin']), [
  body('title').isLength({ min: 1, max: 200 }),
  body('message').isLength({ min: 1 }),
  body('type').isIn(['info', 'success', 'warning', 'error']),
  body('user_type').isIn(['student', 'faculty', 'all']),
  body('user_id').optional().isInt()
], async (req: any, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid input', errors: errors.array() });
    }

    const { title, message, type, user_type, user_id } = req.body;

    await db.execute(
      'INSERT INTO notifications (title, message, type, user_type, user_id) VALUES (?, ?, ?, ?, ?)',
      [title, message, type, user_type, user_id || null]
    );

    res.status(201).json({ message: 'Notification created successfully' });
  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get unread notification count
router.get('/unread-count', authenticateToken, async (req: any, res) => {
  try {
    let whereClause = 'user_type = "all" AND is_read = FALSE';
    const params: any[] = [];

    if (req.user.role === 'student') {
      whereClause += ' OR (user_type = "student" AND is_read = FALSE AND (user_id IS NULL OR user_id = ?))';
      params.push(req.user.id);
    } else if (req.user.role === 'faculty') {
      whereClause += ' OR (user_type = "faculty" AND is_read = FALSE AND (user_id IS NULL OR user_id = ?))';
      params.push(req.user.id);
    }

    const [countResult] = await db.execute(
      `SELECT COUNT(*) as count FROM notifications WHERE ${whereClause}`,
      params
    );

    const count = Array.isArray(countResult) ? (countResult[0] as any).count : 0;

    res.json({ unread_count: count });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
