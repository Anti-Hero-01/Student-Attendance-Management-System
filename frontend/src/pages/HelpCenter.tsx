import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  HelpCircle, 
  MessageCircle, 
  Mail, 
  Phone,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Users,
  BarChart3,
  Settings
} from 'lucide-react';

const faqCategories = [
  {
    id: 'attendance',
    title: 'Attendance Management',
    icon: BookOpen,
    questions: [
      {
        question: 'How do I mark attendance for my course?',
        answer: 'To mark attendance, go to the Attendance page, select your course, choose the date, and toggle each student\'s status between Present and Absent. Click "Submit Attendance" when done.'
      },
      {
        question: 'Can I edit attendance after it\'s been marked?',
        answer: 'Yes, you can edit attendance records. Go to the Attendance page, find the record you want to modify, and click the edit button to update the status.'
      },
      {
        question: 'What happens if I forget to mark attendance?',
        answer: 'You can mark attendance for any past date. Simply select the desired date when marking attendance, and the system will record it accordingly.'
      }
    ]
  },
  {
    id: 'students',
    title: 'Student Management',
    icon: Users,
    questions: [
      {
        question: 'How do I view a student\'s attendance record?',
        answer: 'Go to the Students page, find the student you want to view, and click the "View" button. This will show their complete attendance history and statistics.'
      },
      {
        question: 'Can I add new students to the system?',
        answer: 'Yes, administrators can add new students through the Students page. Click the "Add Student" button and fill in the required information.'
      },
      {
        question: 'How do I filter students by department or semester?',
        answer: 'Use the filter options on the Students page. You can filter by department, semester, or search by name, roll number, or email.'
      }
    ]
  },
  {
    id: 'reports',
    title: 'Reports & Analytics',
    icon: BarChart3,
    questions: [
      {
        question: 'How do I generate attendance reports?',
        answer: 'Go to the Reports page, select the type of report (Course or Student), choose the specific course or student, and click "Generate Report".'
      },
      {
        question: 'Can I export reports to PDF or CSV?',
        answer: 'Yes, you can export reports in both PDF and CSV formats. Use the export buttons on the Reports page after generating a report.'
      },
      {
        question: 'What information is included in the reports?',
        answer: 'Reports include attendance statistics, trends, percentages, and detailed breakdowns by date, course, or student depending on the report type.'
      }
    ]
  },
  {
    id: 'account',
    title: 'Account & Settings',
    icon: Settings,
    questions: [
      {
        question: 'How do I change my password?',
        answer: 'Go to Settings > Change Password, enter your current password and new password, then click "Update Password".'
      },
      {
        question: 'Can I update my profile information?',
        answer: 'Yes, you can update your name, email, department, and other profile information in the Settings page under "Profile Information".'
      },
      {
        question: 'How do I manage notification preferences?',
        answer: 'In the Settings page, go to "Notification Preferences" to enable or disable different types of notifications.'
      }
    ]
  }
];

const contactMethods = [
  {
    title: 'Email Support',
    description: 'Send us an email and we\'ll respond within 24 hours',
    icon: Mail,
    contact: 'support@sams.edu',
    action: 'Send Email'
  },
  {
    title: 'Live Chat',
    description: 'Chat with our support team in real-time',
    icon: MessageCircle,
    contact: 'Available 9 AM - 6 PM',
    action: 'Start Chat'
  },
  {
    title: 'Phone Support',
    description: 'Call us for immediate assistance',
    icon: Phone,
    contact: '+1 (555) 123-4567',
    action: 'Call Now'
  }
];

export const HelpCenter: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

  const filteredCategories = faqCategories.map(category => ({
    ...category,
    questions: category.questions.filter(q => 
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
  };

  const toggleQuestion = (questionId: string) => {
    setExpandedQuestion(expandedQuestion === questionId ? null : questionId);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Help Center</h1>
        <p className="text-muted-foreground">
          Find answers to common questions and get support
        </p>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Search className="h-5 w-5" />
            <span>Search Help</span>
          </CardTitle>
          <CardDescription>
            Search through our knowledge base for answers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search for help topics, questions, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Quick Help */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {contactMethods.map((method, index) => {
          const Icon = method.icon;
          return (
            <Card key={index} className="hover:bg-accent/50 transition-colors cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground">{method.title}</h3>
                    <p className="text-sm text-muted-foreground">{method.description}</p>
                    <p className="text-sm font-medium text-primary mt-1">{method.contact}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="w-full mt-4">
                  {method.action}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* FAQ Categories */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground">Frequently Asked Questions</h2>
        
        {filteredCategories.length === 0 ? (
          <Card>
            <CardContent className="py-8">
              <div className="text-center text-muted-foreground">
                No results found for "{searchQuery}". Try different keywords or browse our categories below.
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Card key={category.id}>
                  <CardHeader 
                    className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => toggleCategory(category.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Icon className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg">{category.title}</CardTitle>
                        <Badge variant="secondary" className="text-xs">
                          {category.questions.length} questions
                        </Badge>
                      </div>
                      {expandedCategory === category.id ? (
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </CardHeader>
                  
                  {expandedCategory === category.id && (
                    <CardContent className="pt-0">
                      <div className="space-y-4">
                        {category.questions.map((faq, index) => {
                          const questionId = `${category.id}-${index}`;
                          return (
                            <div key={index} className="border border-border rounded-lg">
                              <div 
                                className="p-4 cursor-pointer hover:bg-accent/50 transition-colors"
                                onClick={() => toggleQuestion(questionId)}
                              >
                                <div className="flex items-center justify-between">
                                  <h4 className="font-medium text-foreground">{faq.question}</h4>
                                  {expandedQuestion === questionId ? (
                                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </div>
                              </div>
                              
                              {expandedQuestion === questionId && (
                                <div className="px-4 pb-4">
                                  <p className="text-sm text-muted-foreground">{faq.answer}</p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Additional Help */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <HelpCircle className="h-5 w-5" />
            <span>Still Need Help?</span>
          </CardTitle>
          <CardDescription>
            Can't find what you're looking for? We're here to help!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-medium text-foreground">Documentation</h3>
              <p className="text-sm text-muted-foreground">
                Browse our comprehensive documentation for detailed guides and tutorials.
              </p>
              <Button variant="outline" className="w-full">
                View Documentation
              </Button>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-medium text-foreground">Video Tutorials</h3>
              <p className="text-sm text-muted-foreground">
                Watch step-by-step video guides to learn how to use SAMS effectively.
              </p>
              <Button variant="outline" className="w-full">
                Watch Tutorials
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
