import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  CheckCircle, 
  XCircle, 
  Calendar,
  Users,
  BookOpen,
  TrendingUp
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { facultyAPI, studentsAPI } from '@/lib/api';
import { Course, Student, Attendance as AttendanceType} from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate, getStatusColor, formatPercentage } from '@/lib/utils';

export const Attendance: React.FC = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance ] = useState<AttendanceType[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState<Record<number, 'Present' | 'Absent'>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.role === 'faculty') {
      fetchCourses();
    } else if (user?.role === 'student') {
      fetchStudentAttendance();
    }
  }, [user]);

  useEffect(() => {
    if (selectedCourse) {
      fetchCourseStudents();
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const response = await facultyAPI.getCourses();
      setCourses(response.courses);
      if (response.courses.length > 0) {
        setSelectedCourse(response.courses[0].course_id);
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    }
  };

  const fetchCourseStudents = async () => {
    if (!selectedCourse) return;
    
    setLoading(true);
    try {
      const response = await facultyAPI.getCourseStudents(selectedCourse);
      setStudents(response.students);
      
      // Initialize attendance data
      const initialData: Record<number, 'Present' | 'Absent'> = {};
      response.students.forEach(student => {
        initialData[student.student_id] = 'Present'; // Default to present
      });
      setAttendanceData(initialData);
    } catch (error) {
      console.error('Failed to fetch course students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentAttendance = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const response = await studentsAPI.getAttendance(user.id);
      setAttendance(response.report.recent_attendance);
    } catch (error) {
      console.error('Failed to fetch student attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAttendanceChange = (studentId: number, status: 'Present' | 'Absent') => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleSubmitAttendance = async () => {
    if (!selectedCourse) return;
    
    setSubmitting(true);
    try {
      const attendanceRecords = Object.entries(attendanceData).map(([studentId, status]) => ({
        student_id: parseInt(studentId),
        status,
      }));

      await facultyAPI.markAttendance({
        course_id: selectedCourse,
        date: selectedDate,
        attendance: attendanceRecords,
      });

      // Reset form
      const initialData: Record<number, 'Present' | 'Absent'> = {};
      students.forEach(student => {
        initialData[student.student_id] = 'Present';
      });
      setAttendanceData(initialData);
      
      alert('Attendance marked successfully!');
    } catch (error) {
      console.error('Failed to submit attendance:', error);
      alert('Failed to mark attendance. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getAttendanceStats = () => {
    const total = attendance.length;
    const present = attendance.filter(a => a.status === 'Present').length;
    const absent = total - present;
    const percentage = total > 0 ? (present / total) * 100 : 0;

    return { total, present, absent, percentage };
  };

  const pieData = [
    { name: 'Present', value: getAttendanceStats().present, color: 'hsl(var(--primary))' },
    { name: 'Absent', value: getAttendanceStats().absent, color: 'hsl(var(--destructive))' },
  ];

  if (user?.role === 'faculty') {
    return (
      <div className="space-y-6">
        {/* Page header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Attendance</h1>
          <p className="text-muted-foreground">
            Mark attendance for your courses
          </p>
        </div>

        {/* Course and Date Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Mark Attendance</CardTitle>
            <CardDescription>
              Select a course and date to mark attendance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="course">Course</Label>
                <Select
                  value={selectedCourse?.toString() || ''}
                  onValueChange={(value) => setSelectedCourse(parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.course_id} value={course.course_id.toString()}>
                        {course.course_name} ({course.course_code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Student List */}
        {selectedCourse && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Students ({students.length})</span>
              </CardTitle>
              <CardDescription>
                Click to toggle attendance status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">
                  Loading students...
                </div>
              ) : (
                <div className="space-y-3">
                  {students.map((student) => (
                    <div
                      key={student.student_id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium">
                            {student.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium text-foreground">{student.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {student.roll_no} • {student.department}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          variant={attendanceData[student.student_id] === 'Present' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handleAttendanceChange(student.student_id, 'Present')}
                          className="flex items-center space-x-1"
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>Present</span>
                        </Button>
                        <Button
                          variant={attendanceData[student.student_id] === 'Absent' ? 'destructive' : 'outline'}
                          size="sm"
                          onClick={() => handleAttendanceChange(student.student_id, 'Absent')}
                          className="flex items-center space-x-1"
                        >
                          <XCircle className="h-4 w-4" />
                          <span>Absent</span>
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {students.length > 0 && (
                    <div className="pt-4 border-t border-border">
                      <Button
                        onClick={handleSubmitAttendance}
                        disabled={submitting}
                        className="w-full"
                      >
                        {submitting ? 'Submitting...' : 'Submit Attendance'}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Student view
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Attendance</h1>
        <p className="text-muted-foreground">
          View your attendance records and statistics
        </p>
      </div>

      {/* Attendance Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Days
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {getAttendanceStats().total}
            </div>
            <p className="text-xs text-muted-foreground">Days recorded</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Present Days
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {getAttendanceStats().present}
            </div>
            <p className="text-xs text-muted-foreground">Days present</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Attendance Rate
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {formatPercentage(getAttendanceStats().percentage)}
            </div>
            <Progress 
              value={getAttendanceStats().percentage} 
              className="h-2 mt-2"
            />
          </CardContent>
        </Card>
      </div>

      {/* Attendance Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Distribution</CardTitle>
          <CardDescription>Present vs Absent breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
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

      {/* Recent Attendance Records */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Attendance Records</CardTitle>
          <CardDescription>Your latest attendance entries</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading attendance records...
            </div>
          ) : attendance.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No attendance records found
            </div>
          ) : (
            <div className="space-y-3">
              {attendance.map((record) => (
                <div
                  key={record.att_id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="font-medium text-foreground">
                        {record.course_name}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(record.date)}
                      </div>
                    </div>
                  </div>
                  
                  <Badge 
                    className={getStatusColor(record.status)}
                  >
                    {record.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
