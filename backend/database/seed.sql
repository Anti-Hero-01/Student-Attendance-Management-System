-- SAMS Database Seed Data
USE sams_db;

-- Insert sample faculty
INSERT INTO faculty (name, email, password, department) VALUES
('Dr. Sarah Johnson', 'sarah.johnson@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Computer Science'),
('Prof. Michael Chen', 'michael.chen@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mathematics'),
('Dr. Emily Davis', 'emily.davis@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Physics'),
('Prof. David Wilson', 'david.wilson@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Computer Science'),
('Dr. Lisa Brown', 'lisa.brown@university.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Chemistry');

-- Insert sample students
INSERT INTO students (name, roll_no, email, password, department, semester) VALUES
('John Smith', 'CS2024001', 'john.smith@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Computer Science', 3),
('Alice Johnson', 'CS2024002', 'alice.johnson@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Computer Science', 3),
('Bob Wilson', 'CS2024003', 'bob.wilson@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Computer Science', 3),
('Carol Davis', 'MATH2024001', 'carol.davis@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mathematics', 2),
('David Brown', 'MATH2024002', 'david.brown@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mathematics', 2),
('Eva Garcia', 'PHY2024001', 'eva.garcia@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Physics', 4),
('Frank Miller', 'CS2024004', 'frank.miller@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Computer Science', 3),
('Grace Lee', 'CHEM2024001', 'grace.lee@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Chemistry', 1),
('Henry Taylor', 'CS2024005', 'henry.taylor@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Computer Science', 3),
('Ivy Chen', 'MATH2024003', 'ivy.chen@student.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Mathematics', 2);

-- Insert sample courses
INSERT INTO courses (course_name, course_code, faculty_id, semester) VALUES
('Data Structures and Algorithms', 'CS301', 1, 3),
('Database Management Systems', 'CS302', 1, 3),
('Calculus III', 'MATH301', 2, 2),
('Linear Algebra', 'MATH302', 2, 2),
('Quantum Mechanics', 'PHY401', 3, 4),
('Thermodynamics', 'PHY402', 3, 4),
('Software Engineering', 'CS303', 4, 3),
('Machine Learning', 'CS401', 4, 4),
('Organic Chemistry', 'CHEM201', 5, 1),
('Physical Chemistry', 'CHEM202', 5, 1);

-- Insert student-course enrollments
INSERT INTO student_courses (student_id, course_id) VALUES
-- CS students in CS courses
(1, 1), (1, 2), (1, 7), -- John Smith
(2, 1), (2, 2), (2, 7), -- Alice Johnson
(3, 1), (3, 2), (3, 7), -- Bob Wilson
(7, 1), (7, 2), (7, 7), -- Frank Miller
(9, 1), (9, 2), (9, 7), -- Henry Taylor

-- Math students in Math courses
(4, 3), (4, 4), -- Carol Davis
(5, 3), (5, 4), -- David Brown
(10, 3), (10, 4), -- Ivy Chen

-- Physics students in Physics courses
(6, 5), (6, 6), -- Eva Garcia

-- Chemistry students in Chemistry courses
(8, 9), (8, 10); -- Grace Lee

-- Insert sample attendance records (last 30 days)
INSERT INTO attendance (student_id, course_id, date, status, marked_by) VALUES
-- CS301 - Data Structures (last 10 days)
(1, 1, DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'Present', 1),
(2, 1, DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'Present', 1),
(3, 1, DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'Absent', 1),
(7, 1, DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'Present', 1),
(9, 1, DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'Present', 1),

(1, 1, DATE_SUB(CURDATE(), INTERVAL 8 DAY), 'Present', 1),
(2, 1, DATE_SUB(CURDATE(), INTERVAL 8 DAY), 'Present', 1),
(3, 1, DATE_SUB(CURDATE(), INTERVAL 8 DAY), 'Present', 1),
(7, 1, DATE_SUB(CURDATE(), INTERVAL 8 DAY), 'Absent', 1),
(9, 1, DATE_SUB(CURDATE(), INTERVAL 8 DAY), 'Present', 1),

(1, 1, DATE_SUB(CURDATE(), INTERVAL 7 DAY), 'Present', 1),
(2, 1, DATE_SUB(CURDATE(), INTERVAL 7 DAY), 'Absent', 1),
(3, 1, DATE_SUB(CURDATE(), INTERVAL 7 DAY), 'Present', 1),
(7, 1, DATE_SUB(CURDATE(), INTERVAL 7 DAY), 'Present', 1),
(9, 1, DATE_SUB(CURDATE(), INTERVAL 7 DAY), 'Present', 1),

(1, 1, DATE_SUB(CURDATE(), INTERVAL 6 DAY), 'Present', 1),
(2, 1, DATE_SUB(CURDATE(), INTERVAL 6 DAY), 'Present', 1),
(3, 1, DATE_SUB(CURDATE(), INTERVAL 6 DAY), 'Present', 1),
(7, 1, DATE_SUB(CURDATE(), INTERVAL 6 DAY), 'Present', 1),
(9, 1, DATE_SUB(CURDATE(), INTERVAL 6 DAY), 'Absent', 1),

(1, 1, DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'Present', 1),
(2, 1, DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'Present', 1),
(3, 1, DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'Present', 1),
(7, 1, DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'Present', 1),
(9, 1, DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'Present', 1),

(1, 1, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present', 1),
(2, 1, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present', 1),
(3, 1, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Absent', 1),
(7, 1, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present', 1),
(9, 1, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present', 1),

(1, 1, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present', 1),
(2, 1, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present', 1),
(3, 1, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present', 1),
(7, 1, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present', 1),
(9, 1, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present', 1),

(1, 1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present', 1),
(2, 1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Absent', 1),
(3, 1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present', 1),
(7, 1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present', 1),
(9, 1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present', 1),

(1, 1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present', 1),
(2, 1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present', 1),
(3, 1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present', 1),
(7, 1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present', 1),
(9, 1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present', 1),

(1, 1, CURDATE(), 'Present', 1),
(2, 1, CURDATE(), 'Present', 1),
(3, 1, CURDATE(), 'Present', 1),
(7, 1, CURDATE(), 'Present', 1),
(9, 1, CURDATE(), 'Present', 1);

-- Insert sample notifications
INSERT INTO notifications (title, message, type, user_type) VALUES
('Welcome to SAMS', 'Welcome to the Student Attendance Management System!', 'info', 'all'),
('System Maintenance', 'Scheduled maintenance on Sunday 2AM-4AM', 'warning', 'all'),
('New Course Added', 'Machine Learning course has been added for next semester', 'info', 'student'),
('Attendance Reminder', 'Please mark attendance for today\'s classes', 'warning', 'faculty'),
('Password Reset', 'Your password has been successfully reset', 'success', 'all');

-- Insert admin user
INSERT INTO admins (name, email, password) VALUES
('Admin User', 'admin@sams.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');
