import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Download, 
  FileText, 
  TrendingUp,
  Users,
  BookOpen,
  Calendar
} from 'lucide-react';
import { reportsAPI } from '@/lib/api';
import { CourseReport } from '@/types';
import { formatDate, formatPercentage } from '@/lib/utils';

// Mock data for demonstration
const mockCourseReports = [
  {
    course_id: 1,
    course_name: 'Data Structures and Algorithms',
    total_students: 25,
    average_attendance: 85.5,
    attendance_by_date: [
      { date: '2024-01-15', present_count: 23, absent_count: 2, total_count: 25 },
      { date: '2024-01-16', present_count: 24, absent_count: 1, total_count: 25 },
      { date: '2024-01-17', present_count: 22, absent_count: 3, total_count: 25 },
      { date: '2024-01-18', present_count: 25, absent_count: 0, total_count: 25 },
      { date: '2024-01-19', present_count: 21, absent_count: 4, total_count: 25 },
    ]
  },
  {
    course_id: 2,
    course_name: 'Database Management Systems',
    total_students: 30,
    average_attendance: 78.2,
    attendance_by_date: [
      { date: '2024-01-15', present_count: 25, absent_count: 5, total_count: 30 },
      { date: '2024-01-16', present_count: 28, absent_count: 2, total_count: 30 },
      { date: '2024-01-17', present_count: 26, absent_count: 4, total_count: 30 },
      { date: '2024-01-18', present_count: 29, absent_count: 1, total_count: 30 },
      { date: '2024-01-19', present_count: 24, absent_count: 6, total_count: 30 },
    ]
  }
];

const mockStudentReports = [
  {
    student_id: 1,
    student_name: 'John Smith',
    overall_attendance: {
      total_days: 20,
      present_days: 18,
      absent_days: 2,
      attendance_percentage: 90.0
    },
    course_reports: [
      {
        course_id: 1,
        course_name: 'Data Structures',
        course_code: 'CS301',
        total_days: 10,
        present_days: 9,
        absent_days: 1,
        attendance_percentage: 90.0
      },
      {
        course_id: 2,
        course_name: 'Database Systems',
        course_code: 'CS302',
        total_days: 10,
        present_days: 9,
        absent_days: 1,
        attendance_percentage: 90.0
      }
    ]
  }
];

export const Reports: React.FC = () => {
  const [selectedReport, setSelectedReport] = useState<'course' | 'student'>('course');
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [courseReport, setCourseReport] = useState<CourseReport | null>(null);
  const [studentReport, setStudentReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedReport === 'course' && selectedCourse) {
      fetchCourseReport();
    } else if (selectedReport === 'student' && selectedStudent) {
      fetchStudentReport();
    }
  }, [selectedReport, selectedCourse, selectedStudent]);

  const fetchCourseReport = async () => {
    setLoading(true);
    try {
      // In a real app, this would call the API
      const report = mockCourseReports.find(r => r.course_id.toString() === selectedCourse);
      setCourseReport(report || null);
    } catch (error) {
      console.error('Failed to fetch course report:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentReport = async () => {
    setLoading(true);
    try {
      // In a real app, this would call the API
      const report = mockStudentReports.find(r => r.student_id.toString() === selectedStudent);
      setStudentReport(report || null);
    } catch (error) {
      console.error('Failed to fetch student report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (format: 'csv' | 'pdf') => {
    // In a real app, this would trigger the export
    console.log(`Exporting ${selectedReport} report as ${format}`);
  };

  const courseChartData = courseReport?.attendance_by_date.map(day => ({
    date: new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    present: day.present_count,
    absent: day.absent_count,
    percentage: day.total_count > 0 ? (day.present_count / day.total_count) * 100 : 0
  })) || [];

  const studentPieData = studentReport ? [
    { name: 'Present', value: studentReport.overall_attendance.present_days, color: 'hsl(var(--primary))' },
    { name: 'Absent', value: studentReport.overall_attendance.absent_days, color: 'hsl(var(--destructive))' }
  ] : [];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Reports</h1>
        <p className="text-muted-foreground">
          Generate and view attendance reports
        </p>
      </div>

      {/* Report Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Report Configuration</CardTitle>
          <CardDescription>
            Select the type of report and parameters
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Report Type</label>
              <Select value={selectedReport} onValueChange={(value: 'course' | 'student') => setSelectedReport(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="course">Course Report</SelectItem>
                  <SelectItem value="student">Student Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {selectedReport === 'course' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Course</label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a course" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockCourseReports.map((course) => (
                      <SelectItem key={course.course_id} value={course.course_id.toString()}>
                        {course.course_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {selectedReport === 'student' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Student</label>
                <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a student" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockStudentReports.map((student) => (
                      <SelectItem key={student.student_id} value={student.student_id.toString()}>
                        {student.student_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Export</label>
              <div className="flex space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleExport('csv')}
                  className="flex items-center space-x-1"
                >
                  <Download className="h-4 w-4" />
                  <span>CSV</span>
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleExport('pdf')}
                  className="flex items-center space-x-1"
                >
                  <FileText className="h-4 w-4" />
                  <span>PDF</span>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Course Report */}
      {selectedReport === 'course' && courseReport && (
        <div className="space-y-6">
          {/* Course Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5" />
                <span>{courseReport.course_name}</span>
              </CardTitle>
              <CardDescription>
                Course attendance overview and statistics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Total Students</div>
                  <div className="text-2xl font-bold text-foreground">{courseReport.total_students}</div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Average Attendance</div>
                  <div className="text-2xl font-bold text-foreground">
                    {formatPercentage(courseReport.average_attendance)}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Total Days</div>
                  <div className="text-2xl font-bold text-foreground">{courseReport.attendance_by_date.length}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Attendance Trends</CardTitle>
              <CardDescription>
                Present vs Absent students by date
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                      }}
                    />
                    <Bar 
                      dataKey="present" 
                      fill="hsl(var(--primary))" 
                      name="Present"
                      radius={[2, 2, 0, 0]}
                    />
                    <Bar 
                      dataKey="absent" 
                      fill="hsl(var(--destructive))" 
                      name="Absent"
                      radius={[2, 2, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Student Report */}
      {selectedReport === 'student' && studentReport && (
        <div className="space-y-6">
          {/* Student Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>{studentReport.student_name}</span>
              </CardTitle>
              <CardDescription>
                Student attendance overview and statistics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Total Days</div>
                  <div className="text-2xl font-bold text-foreground">
                    {studentReport.overall_attendance.total_days}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Present Days</div>
                  <div className="text-2xl font-bold text-foreground text-green-400">
                    {studentReport.overall_attendance.present_days}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Absent Days</div>
                  <div className="text-2xl font-bold text-foreground text-red-400">
                    {studentReport.overall_attendance.absent_days}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Attendance Rate</div>
                  <div className="text-2xl font-bold text-foreground">
                    {formatPercentage(studentReport.overall_attendance.attendance_percentage)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Overall Attendance Distribution</CardTitle>
                <CardDescription>Present vs Absent breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={studentPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {studentPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '6px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Course-wise Attendance</CardTitle>
                <CardDescription>Attendance by individual courses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {studentReport.course_reports.map((course: any) => (
                    <div key={course.course_id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-foreground">{course.course_name}</div>
                          <div className="text-sm text-muted-foreground">{course.course_code}</div>
                        </div>
                        <Badge variant="outline">
                          {formatPercentage(course.attendance_percentage)}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {course.present_days} present, {course.absent_days} absent out of {course.total_days} days
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {loading && (
        <Card>
          <CardContent className="py-8">
            <div className="text-center text-muted-foreground">
              Loading report...
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
