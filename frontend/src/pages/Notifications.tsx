import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Bell, 
  CheckCircle, 
  Info, 
  Check,
  AlertTriangle, 
  XCircle,
  
  Filter
} from 'lucide-react';
import { notificationsAPI } from '@/lib/api';
import { Notification } from '@/types';
import { formatDateTime, getNotificationTypeColor } from '@/lib/utils';

// Mock notifications data
const mockNotifications: Notification[] = [
  {
    notification_id: 1,
    title: 'Welcome to SAMS',
    message: 'Welcome to the Student Attendance Management System! You can now start managing attendance for your courses.',
    type: 'info',
    user_type: 'all',
    is_read: false,
    created_at: '2024-01-20T10:00:00Z',
  },
  {
    notification_id: 2,
    title: 'System Maintenance',
    message: 'Scheduled maintenance on Sunday 2AM-4AM. The system will be temporarily unavailable.',
    type: 'warning',
    user_type: 'all',
    is_read: false,
    created_at: '2024-01-19T15:30:00Z',
  },
  {
    notification_id: 3,
    title: 'New Course Added',
    message: 'Machine Learning course has been added for next semester. Students can now enroll.',
    type: 'info',
    user_type: 'student',
    is_read: true,
    created_at: '2024-01-18T09:15:00Z',
  },
  {
    notification_id: 4,
    title: 'Attendance Reminder',
    message: 'Please mark attendance for today\'s classes. Students are waiting for their attendance to be recorded.',
    type: 'warning',
    user_type: 'faculty',
    is_read: false,
    created_at: '2024-01-20T08:00:00Z',
  },
  {
    notification_id: 5,
    title: 'Password Reset Successful',
    message: 'Your password has been successfully reset. Please log in with your new credentials.',
    type: 'success',
    user_type: 'all',
    is_read: true,
    created_at: '2024-01-17T14:20:00Z',
  },
  {
    notification_id: 6,
    title: 'Low Attendance Alert',
    message: 'Student John Smith has attendance below 75% in Data Structures course. Please follow up.',
    type: 'error',
    user_type: 'faculty',
    is_read: false,
    created_at: '2024-01-16T11:45:00Z',
  },
];

export const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(false);

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'unread') {
      return !notification.is_read;
    }
    return true;
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      // In a real app, this would call the API
      setNotifications(prev => 
        prev.map(n => 
          n.notification_id === notificationId 
            ? { ...n, is_read: true }
            : n
        )
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      // In a real app, this would call the API
      setNotifications(prev => 
        prev.map(n => ({ ...n, is_read: true }))
      );
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-400" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-400" />;
      case 'info':
      default:
        return <Info className="h-5 w-5 text-blue-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Notifications</h1>
        <p className="text-muted-foreground">
          Stay updated with system alerts and important messages
        </p>
      </div>

      {/* Stats and Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Notifications
            </CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{notifications.length}</div>
            <p className="text-xs text-muted-foreground">All notifications</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Unread Notifications
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{unreadCount}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Actions
            </CardTitle>
            <Check className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0}
              size="sm"
              className="w-full"
            >
              Mark All as Read
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filter Notifications</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
            >
              All ({notifications.length})
            </Button>
            <Button
              variant={filter === 'unread' ? 'default' : 'outline'}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            {filteredNotifications.length} notifications found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications found'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.notification_id}
                  className={`p-4 border border-border rounded-lg transition-colors ${
                    notification.is_read 
                      ? 'bg-card hover:bg-accent/50' 
                      : 'bg-accent/20 border-primary/20'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-foreground">
                          {notification.title}
                        </h3>
                        <div className="flex items-center space-x-2">
                          <Badge 
                            className={getNotificationTypeColor(notification.type)}
                          >
                            {notification.type}
                          </Badge>
                          {!notification.is_read && (
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                          )}
                        </div>
                      </div>
                      
                      <p className="mt-1 text-sm text-muted-foreground">
                        {notification.message}
                      </p>
                      
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          {formatDateTime(notification.created_at)}
                        </span>
                        
                        {!notification.is_read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMarkAsRead(notification.notification_id)}
                            className="text-xs"
                          >
                            Mark as read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
