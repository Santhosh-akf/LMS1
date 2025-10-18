export enum UserRole {
  Student = 'student',
  Teacher = 'teacher',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  enrolledCourses: string[];
  isVerified: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  teacherId: string;
  teacherName: string;
  duration: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  dueDate: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  submittedAt: string; // ISO string
  grade: number | null;
  feedback: string | null;
  content: string; 
}

export interface AttendanceRecord {
  studentId: string;
  date: string; // YYYY-MM-DD
  status: 'present' | 'absent' | 'late';
}

export interface Notification {
    id: string;
    userId: string;
    message: string;
    link: string;
    read: boolean;
    createdAt: string;
}

export interface DiscussionPost {
    id: string;
    courseId: string;
    authorId: string;
    authorName: string;
    content: string;
    timestamp: string; // ISO string
    replies: DiscussionPost[];
}