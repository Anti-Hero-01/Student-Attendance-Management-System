# Student Attendance Management System (SAMS)

A modern, dark-first web application for managing student attendance with a comprehensive dashboard, reporting system, and role-based access control.

## Features

- **Dark Mode Only**: Beautiful dark theme with consistent design tokens
- **Role-Based Access**: Student, Faculty, and Admin roles with different permissions
- **Attendance Management**: Mark and track attendance with real-time updates
- **Comprehensive Reports**: Generate detailed attendance reports with charts and analytics
- **Responsive Design**: Fully responsive layout that works on desktop and mobile
- **Real-time Notifications**: Stay updated with system alerts and important messages
- **Modern UI**: Built with shadcn/ui components and Tailwind CSS

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- shadcn/ui components
- Recharts for data visualization
- Lucide React for icons
- React Router for navigation

### Backend
- Node.js with Express
- TypeScript
- MySQL database
- JWT authentication
- bcryptjs for password hashing

## Prerequisites

- Node.js 18+ 
- MySQL 8.0+
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sams
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   
   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Set up the database**
   ```bash
   # Create MySQL database
   mysql -u root -p
   ```
   
   ```sql
   -- Run the schema file
   source backend/database/schema.sql
   
   -- Run the seed data
   source backend/database/seed.sql
   ```

4. **Configure environment variables**
   ```bash
   # Copy the example environment file
   cp backend/env.example backend/.env
   
   # Edit the .env file with your database credentials
   PORT=5000
   JWT_SECRET=your-super-secret-jwt-key-here
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your-mysql-password
   DB_NAME=sams_db
   ```

## Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the frontend development server**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Demo Credentials

The application comes with pre-seeded demo accounts:

### Student Account
- **Email**: john.smith@student.edu
- **Password**: password

### Faculty Account
- **Email**: sarah.johnson@university.edu
- **Password**: password

### Admin Account
- **Email**: admin@sams.edu
- **Password**: password

## Project Structure

```
sams/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── middleware/      # Authentication middleware
│   │   ├── routes/          # API routes
│   │   ├── types/           # TypeScript type definitions
│   │   └── server.ts        # Express server setup
│   ├── database/
│   │   ├── schema.sql       # Database schema
│   │   └── seed.sql         # Sample data
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── ui/          # shadcn/ui components
│   │   │   └── layout/      # Layout components
│   │   ├── contexts/        # React contexts
│   │   ├── hooks/           # Custom hooks
│   │   ├── lib/             # Utility functions
│   │   ├── pages/           # Page components
│   │   └── types/           # TypeScript types
│   └── package.json
└── package.json
```

## Key Features

### Dashboard
- KPI cards showing total students, faculty, courses, and attendance percentage
- Monthly attendance trends with interactive charts
- Course attendance comparison
- Today's attendance overview with pie charts

### Attendance Management
- **Faculty**: Mark attendance for courses with date selection
- **Students**: View personal attendance records and statistics
- Real-time attendance status updates

### Student Management
- View all students with search and filter capabilities
- Filter by department, semester, or search by name/roll number
- Pagination for large student lists

### Faculty Management
- Manage faculty members and their information
- Department-wise faculty statistics

### Reports
- **Course Reports**: Detailed attendance analysis by course
- **Student Reports**: Individual student attendance history
- Export functionality (CSV/PDF)
- Interactive charts and visualizations

### Notifications
- Real-time notification system
- Filter by read/unread status
- Mark notifications as read
- Different notification types (info, success, warning, error)

### Settings
- Profile management
- Password change functionality
- Notification preferences
- Account information

### Help Center
- Comprehensive FAQ system
- Search functionality
- Contact support options
- Categorized help topics

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration (admin only)
- `GET /api/auth/profile` - Get current user profile

### Faculty
- `GET /api/faculty/courses` - Get courses taught by faculty
- `GET /api/faculty/courses/:id/students` - Get students in a course
- `POST /api/faculty/attendance` - Mark attendance
- `PUT /api/faculty/attendance/:id` - Update attendance record

### Students
- `GET /api/students` - Get all students (with pagination and filters)
- `GET /api/students/:id/attendance` - Get student attendance report
- `GET /api/students/:id/courses` - Get student's enrolled courses

### Reports
- `GET /api/reports/course/:id` - Get course attendance report
- `GET /api/reports/student/:id` - Get student attendance report
- `GET /api/reports/dashboard` - Get dashboard statistics

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all notifications as read

## Development

### Building for Production

1. **Build the frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Build the backend**
   ```bash
   cd backend
   npm run build
   ```

3. **Start production server**
   ```bash
   cd backend
   npm start
   ```

### Code Quality

- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting
- Consistent naming conventions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Check the Help Center in the application
- Create an issue in the repository
- Contact the development team

---

**SAMS** - Modern, dark-first attendance system for educational institutions.
