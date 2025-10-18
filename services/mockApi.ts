import { User, UserRole, Course, Assignment, Submission, Notification, AttendanceRecord, DiscussionPost } from '../types';

// --- UTILITIES ---
const getFromStorage = <T>(key: string, defaultValue: T): T => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error reading ${key} from localStorage`, error);
        return defaultValue;
    }
};

const saveToStorage = <T>(key: string, value: T) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error saving ${key} to localStorage`, error);
    }
};

const generateId = () => `id_${new Date().getTime()}_${Math.random().toString(36).substr(2, 9)}`;

// --- DATA INITIALIZATION ---
// Note: This is a simplified password check. Do not use in production.
type UserWithPassword = User & { password?: string };

const initialUsers: UserWithPassword[] = [
    { id: '1', name: 'Alice Smith', email: 'alice@test.com', password: 'password', role: UserRole.Student, enrolledCourses: ['c1', 'c2'], isVerified: true },
    { id: '2', name: 'Bob Johnson', email: 'bob@test.com', password: 'password', role: UserRole.Teacher, enrolledCourses: [], isVerified: true },
    { id: '3', name: 'Charlie Brown', email: 'charlie@test.com', password: 'password', role: UserRole.Student, enrolledCourses: ['c1'], isVerified: true },
];

const initialCourses: Course[] = [
    { id: 'c1', title: 'Introduction to React', description: 'Learn the fundamentals of React, including components, state, props, and hooks.', teacherId: '2', teacherName: 'Bob Johnson', duration: '8 Weeks' },
    { id: 'c2', title: 'Advanced TypeScript', description: 'Deep dive into advanced TypeScript features like generics, decorators, and mapped types.', teacherId: '2', teacherName: 'Bob Johnson', duration: '6 Weeks' },
    { id: 'c3', title: 'UI/UX Design Principles', description: 'Explore the core principles of user interface and user experience design.', teacherId: '2', teacherName: 'Bob Johnson', duration: '10 Weeks' },
];

const initialAssignments: Assignment[] = [
    { id: 'a1', courseId: 'c1', title: 'Component Project', description: 'Build a small application using React components.', dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() }, // Due in 2 days
    { id: 'a2', courseId: 'c1', title: 'Hooks API Quiz', description: 'A short quiz on React hooks.', dueDate: '2024-08-30T23:59:59Z' },
];

const initialSubmissions: Submission[] = [
    { id: 's1', assignmentId: 'a2', studentId: '1', studentName: 'Alice Smith', submittedAt: '2024-08-14T10:00:00Z', grade: 95, feedback: 'Great work on the component structure!', content: 'Here is my project submission.' },
];

const initialAttendance: AttendanceRecord[] = [
    { studentId: '1', date: '2024-07-20', status: 'present' },
    { studentId: '1', date: '2024-07-21', status: 'present' },
    { studentId: '1', date: '2024-07-22', status: 'absent' },
];

const initialPosts: DiscussionPost[] = [
    { id: 'p1', courseId: 'c1', authorId: '1', authorName: 'Alice Smith', content: 'Does anyone have a good resource for learning about the `useEffect` hook?', timestamp: '2024-07-20T10:00:00Z', replies: [
        { id: 'p2', courseId: 'c1', authorId: '2', authorName: 'Bob Johnson', content: 'The official React docs are a great place to start!', timestamp: '2024-07-20T11:00:00Z', replies: []}
    ]}
];


let users: UserWithPassword[] = getFromStorage('lms_users', initialUsers);
let courses: Course[] = getFromStorage('lms_courses', initialCourses);
let assignments: Assignment[] = getFromStorage('lms_assignments', initialAssignments);
let submissions: Submission[] = getFromStorage('lms_submissions', initialSubmissions);
let attendance: AttendanceRecord[] = getFromStorage('lms_attendance', initialAttendance);
let posts: DiscussionPost[] = getFromStorage('lms_posts', initialPosts);


// --- API FUNCTIONS ---

// Auth
export const mockLogin = (email: string, password: string): Promise<User> => new Promise((resolve, reject) => {
    setTimeout(() => {
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            if (!user.isVerified) {
                return reject(new Error('Please verify your email before logging in.'));
            }
            const { password, ...userToReturn } = user;
            resolve(userToReturn);
        } else {
            reject(new Error('Invalid email or password'));
        }
    }, 500);
});

export const mockRegister = (name: string, email: string, password: string, role: 'student' | 'teacher'): Promise<User> => new Promise((resolve, reject) => {
    setTimeout(() => {
        if (users.some(u => u.email === email)) {
            return reject(new Error('User with this email already exists'));
        }
        const newUser: UserWithPassword = { 
            id: generateId(), 
            name, 
            email, 
            password, 
            // FIX: Cast role from string literal to UserRole enum to satisfy UserWithPassword type.
            role: role as UserRole, 
            enrolledCourses: [],
            isVerified: false 
        };
        users.push(newUser);
        saveToStorage('lms_users', users);
        const { password: _, ...userToReturn } = newUser;
        resolve(userToReturn);
    }, 500);
});

export const mockVerifyEmail = (email: string): Promise<boolean> => new Promise((resolve, reject) => {
    setTimeout(() => {
        const user = users.find(u => u.email === email);
        if (user) {
            user.isVerified = true;
            saveToStorage('lms_users', users);
            resolve(true);
        } else {
            reject(new Error('User not found.'));
        }
    }, 500);
});


export const mockLogout = () => Promise.resolve();

// Courses
export const getCourses = (): Promise<Course[]> => Promise.resolve(courses);
export const getCourseById = (id: string): Promise<Course | undefined> => Promise.resolve(courses.find(c => c.id === id));
export const createCourse = (title: string, description: string, duration: string, teacherId: string, teacherName: string): Promise<Course> => new Promise((resolve) => {
    const newCourse: Course = { id: generateId(), title, description, duration, teacherId, teacherName };
    courses.push(newCourse);
    saveToStorage('lms_courses', courses);
    resolve(newCourse);
});
export const mockEnrollCourse = (userId: string, courseId: string): Promise<User> => new Promise((resolve, reject) => {
    const user = users.find(u => u.id === userId);
    if (!user) return reject(new Error("User not found"));
    if (!user.enrolledCourses.includes(courseId)) {
        user.enrolledCourses.push(courseId);
        saveToStorage('lms_users', users);
    }
    const { password, ...userToReturn } = user;
    resolve(userToReturn);
});
export const getStudentsForCourse = (courseId: string): Promise<User[]> => {
    const studentUsers = users.filter(u => u.role === UserRole.Student && u.enrolledCourses.includes(courseId));
    return Promise.resolve(studentUsers.map(({ password, ...user }) => user));
};

// Assignments & Submissions
export const getAssignmentsForCourse = (courseId: string): Promise<Assignment[]> => Promise.resolve(assignments.filter(a => a.courseId === courseId));
export const getGradesForStudent = (studentId: string): Promise<Submission[]> => Promise.resolve(submissions.filter(s => s.studentId === studentId));
export const getSubmissionsForAssignment = (assignmentId: string): Promise<Submission[]> => Promise.resolve(submissions.filter(s => s.assignmentId === assignmentId));
export const createAssignment = (courseId: string, title: string, description: string, dueDate: string): Promise<Assignment> => {
    const newAssignment: Assignment = { id: generateId(), courseId, title, description, dueDate };
    assignments.push(newAssignment);
    saveToStorage('lms_assignments', assignments);
    return Promise.resolve(newAssignment);
};
export const submitAssignment = (assignmentId: string, studentId: string, studentName: string, content: string): Promise<Submission> => {
    const newSubmission: Submission = { id: generateId(), assignmentId, studentId, studentName, content, submittedAt: new Date().toISOString(), grade: null, feedback: null };
    submissions.push(newSubmission);
    saveToStorage('lms_submissions', submissions);
    return Promise.resolve(newSubmission);
}
export const gradeSubmission = (submissionId: string, grade: number, feedback: string): Promise<Submission> => {
    const submission = submissions.find(s => s.id === submissionId);
    if (!submission) return Promise.reject(new Error("Submission not found"));
    submission.grade = grade;
    submission.feedback = feedback;
    saveToStorage('lms_submissions', submissions);
    return Promise.resolve(submission);
}

// Attendance
export const getAttendanceForStudent = (studentId: string): Promise<AttendanceRecord[]> => Promise.resolve(attendance.filter(a => a.studentId === studentId));
export const saveAttendance = (courseId: string, records: AttendanceRecord[]): Promise<void> => new Promise(resolve => {
    // Get all students for the course
    const studentIdsInCourse = users
        .filter(u => u.enrolledCourses.includes(courseId))
        .map(u => u.id);

    // Get today's date string
    const today = new Date().toISOString().split('T')[0];

    // Filter out old records for the students in this course on this day
    let updatedAttendance = attendance.filter(att => 
        !(studentIdsInCourse.includes(att.studentId) && att.date === today)
    );
    
    // Add the new records
    updatedAttendance.push(...records);
    
    attendance = updatedAttendance;
    saveToStorage('lms_attendance', attendance);
    resolve();
});

// Notifications
export const getNotificationsForUser = (user: User): Promise<Notification[]> => {
    const notifications: Notification[] = [];
    const readNotifications = getFromStorage('lms_read_notifications', [] as string[]);

    if (user.role === UserRole.Student) {
        // Find all assignments for courses the user is enrolled in
        const userAssignments = assignments.filter(a => user.enrolledCourses.includes(a.courseId));
        
        // Find which of those assignments have been submitted
        const studentSubmissions = submissions.filter(s => s.studentId === user.id);
        const submittedAssignmentIds = new Set(studentSubmissions.map(s => s.assignmentId));

        // Create notifications for upcoming due dates on unsubmitted assignments
        userAssignments.forEach(assignment => {
            const dueDate = new Date(assignment.dueDate);
            const now = new Date();
            const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
            
            if (!submittedAssignmentIds.has(assignment.id) && dueDate > now && dueDate <= threeDaysFromNow) {
                const notifId = `notif_due_${assignment.id}`;
                notifications.push({
                    id: notifId,
                    userId: user.id,
                    message: `Reminder: "${assignment.title}" is due soon.`,
                    link: `/courses/${assignment.courseId}`,
                    read: readNotifications.includes(notifId),
                    createdAt: new Date().toISOString(),
                });
            }
        });
    }
    return Promise.resolve(notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
};

// Discussion Forum
export const getDiscussionPosts = (courseId: string): Promise<DiscussionPost[]> => Promise.resolve(posts.filter(p => p.courseId === courseId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));

export const createDiscussionPost = (courseId: string, authorId: string, authorName: string, content: string, parentId?: string): Promise<DiscussionPost> => {
    const newPost: DiscussionPost = { id: generateId(), courseId, authorId, authorName, content, timestamp: new Date().toISOString(), replies: []};
    
    if (parentId) {
        const findAndAddReply = (currentPosts: DiscussionPost[]): boolean => {
            for (const p of currentPosts) {
                if (p.id === parentId) {
                    p.replies.unshift(newPost); // Add to the beginning to show newest first
                    return true;
                }
                if (p.replies && p.replies.length > 0) {
                    if (findAndAddReply(p.replies)) {
                        return true;
                    }
                }
            }
            return false;
        };
        findAndAddReply(posts);
    } else {
        posts.unshift(newPost); // Add to the beginning of the top-level posts
    }
    
    saveToStorage('lms_posts', posts);
    return Promise.resolve(newPost);
};