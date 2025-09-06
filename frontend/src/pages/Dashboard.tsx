import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
  Users, 
  GraduationCap, 
  BookOpen, 
  TrendingUp,
  Calendar,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { reportsAPI } from '@/lib/api';
import { DashboardStats, MonthlyTrend, CourseComparison } from '@/types';
import { formatPercentage } from '@/lib/utils';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--destructive))', 'hsl(var(--muted))'];

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrend[]>([]);
  const [courseComparison, setCourseComparison] = useState<CourseComparison[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await reportsAPI.getDashboardStats();
        setStats(data.stats);
        setMonthlyTrends(data.monthly_trends);
        setCourseComparison(data.course_comparison);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: 'Total Students',
      value: stats?.total_students || 0,
      icon: Users,
      description: 'Enrolled students',
      color: 'text-blue-400',
    },
    {
      title: 'Total Faculty',
      value: stats?.total_faculty || 0,
      icon: GraduationCap,
      description: 'Teaching staff',
      color: 'text-green-400',
    },
    {
      title: 'Total Courses',
      value: stats?.total_courses || 0,
      icon: BookOpen,
      description: 'Active courses',
      color: 'text-purple-400',
    },
    {
      title: 'Today\'s Attendance',
      value: formatPercentage(stats?.today_attendance_percentage || 0),
      icon: TrendingUp,
      description: 'Overall attendance rate',
      color: 'text-amber-400',
    },
  ];

  const attendanceData = monthlyTrends.map(trend => ({
    date: new Date(trend.attendance_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    present: trend.present_records,
    absent: trend.total_records - trend.present_records,
    total: trend.total_records,
    percentage: trend.total_records > 0 ? (trend.present_records / trend.total_records) * 100 : 0,
  }));

  const courseData = courseComparison.map(course => ({
    name: course.course_name,
    present: course.present_records,
    absent: course.total_records - course.present_records,
    percentage: course.total_records > 0 ? (course.present_records / course.total_records) * 100 : 0,
  }));

  const pieData = [
    { name: 'Present', value: stats?.today_attendance_percentage || 0, color: 'hsl(var(--primary))' },
    { name: 'Absent', value: 100 - (stats?.today_attendance_percentage || 0), color: 'hsl(var(--destructive))' },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your attendance management system
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{card.value}</div>
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Attendance Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Attendance Trends</CardTitle>
            <CardDescription>
              Daily attendance over the last 30 days
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceData}>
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

        {/* Course Attendance Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Course Attendance Comparison</CardTitle>
            <CardDescription>
              Attendance rates by course (last 30 days)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={courseData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    angle={-45}
                    textAnchor="end"
                    height={80}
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
                    formatter={(value: any) => [`${value.toFixed(1)}%`, 'Attendance Rate']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="percentage" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Today's Overview</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Overall Attendance</span>
              <span className="text-lg font-semibold text-foreground">
                {formatPercentage(stats?.today_attendance_percentage || 0)}
              </span>
            </div>
            <Progress 
              value={stats?.today_attendance_percentage || 0} 
              className="h-2"
            />
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span className="text-muted-foreground">Present</span>
              </div>
              <div className="flex items-center space-x-2">
                <XCircle className="h-4 w-4 text-red-400" />
                <span className="text-muted-foreground">Absent</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Attendance Distribution</CardTitle>
            <CardDescription>Today's present vs absent ratio</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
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
                    formatter={(value: any) => [`${value.toFixed(1)}%`, 'Percentage']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Badge variant="outline" className="w-full justify-start">
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark Today's Attendance
              </Badge>
              <Badge variant="outline" className="w-full justify-start">
                <Users className="h-4 w-4 mr-2" />
                View Student Reports
              </Badge>
              <Badge variant="outline" className="w-full justify-start">
                <BookOpen className="h-4 w-4 mr-2" />
                Manage Courses
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
