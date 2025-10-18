
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Course, Assignment, Submission, User, UserRole } from '../types';
import { getCourseById, getAssignmentsForCourse, getSubmissionsForAssignment, getStudentsForCourse, createAssignment, gradeSubmission, submitAssignment } from '../services/mockApi';
import { useNotifications } from '../hooks/useNotifications';
import Modal from '../components/Modal';
import { AssignmentIcon, StudentsIcon, DiscussionIcon, PlusIcon } from '../components/icons/Icons';
import { useAuth as useAppAuth } from '../hooks/useAuth';
import DiscussionForum from '../components/DiscussionForum';

type Tab = 'assignments' | 'students' | 'discussion';

const CourseDetail: React.FC = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const { user, enrollInCourse } = useAppAuth();
    const navigate = useNavigate();

    const [course, setCourse] = useState<Course | null>(null);
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [students, setStudents] = useState<User[]>([]);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState<Tab>('assignments');
    
    const isEnrolled = user?.enrolledCourses.includes(courseId || '') || user?.id === course?.teacherId;

    const fetchData = useCallback(async () => {
        if (!courseId) {
            setError("Course ID is missing.");
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const courseData = await getCourseById(courseId);
            if (!courseData) {
                setError("Course not found.");
                navigate('/404');
                return;
            }
            setCourse(courseData);
            const assignmentsData = await getAssignmentsForCourse(courseId);
            setAssignments(assignmentsData);
            
            if(user?.role === UserRole.Teacher && user.id === courseData.teacherId) {
                const studentsData = await getStudentsForCourse(courseId);
                setStudents(studentsData);
                const allSubmissions = (await Promise.all(assignmentsData.map(a => getSubmissionsForAssignment(a.id)))).flat();
                setSubmissions(allSubmissions);
            } else if (user?.role === UserRole.Student) {
                const studentSubmissions = (await Promise.all(assignmentsData.map(a => getSubmissionsForAssignment(a.id))))
                    .flat()
                    .filter(s => s.studentId === user.id);
                setSubmissions(studentSubmissions);
            }
        } catch (err) {
            setError("Failed to fetch course data.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [courseId, navigate, user]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    const handleEnroll = async () => {
        if (courseId) {
            try {
                await enrollInCourse(courseId);
                // Optionally show a success message
            } catch (error) {
                console.error("Failed to enroll", error);
            }
        }
    };

    if (loading) return <div className="text-center">Loading course details...</div>;
    if (error) return <div className="text-center text-red-500">{error}</div>;
    if (!course) return null;
    
    if (!isEnrolled && user?.role === UserRole.Student) {
        return (
            <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
                <p className="text-gray-600 dark:text-gray-400 mb-6">{course.description}</p>
                <button 
                    onClick={handleEnroll}
                    className="bg-primary-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-600 transition-colors"
                >
                    Enroll in this Course
                </button>
            </div>
        );
    }

    return (
        <div className="container mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
                <h1 className="text-4xl font-bold mb-2">{course.title}</h1>
                <p className="text-lg text-gray-600 dark:text-gray-400">Taught by {course.teacherName}</p>
            </div>

            <div className="mb-6">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <TabButton icon={<AssignmentIcon />} label="Assignments" isActive={activeTab === 'assignments'} onClick={() => setActiveTab('assignments')} />
                        {user?.role === UserRole.Teacher && <TabButton icon={<StudentsIcon />} label="Students" isActive={activeTab === 'students'} onClick={() => setActiveTab('students')} />}
                        <TabButton icon={<DiscussionIcon />} label="Discussion" isActive={activeTab === 'discussion'} onClick={() => setActiveTab('discussion')} />
                    </nav>
                </div>
            </div>

            <div>
                {activeTab === 'assignments' && <AssignmentsTab courseId={course.id} assignments={assignments} submissions={submissions} user={user!} refreshData={fetchData} />}
                {activeTab === 'students' && user?.role === UserRole.Teacher && <StudentsTab students={students} />}
                {activeTab === 'discussion' && <DiscussionForum courseId={course.id} />}
            </div>
        </div>
    );
};

const TabButton: React.FC<{icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void}> = ({ icon, label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`${
            isActive
                ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600'
        } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
    >
        <span className="mr-2">{icon}</span>
        {label}
    </button>
);


const AssignmentsTab: React.FC<{courseId: string, assignments: Assignment[], submissions: Submission[], user: User, refreshData: () => void}> = ({ courseId, assignments, submissions, user, refreshData }) => {
    const [isAssignmentModalOpen, setAssignmentModalOpen] = useState(false);
    const [isSubmissionModalOpen, setSubmissionModalOpen] = useState(false);
    const [isGradingModalOpen, setGradingModalOpen] = useState(false);
    
    const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
    const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

    // Form states
    const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
    const [newAssignmentDesc, setNewAssignmentDesc] = useState('');
    const [newAssignmentDueDate, setNewAssignmentDueDate] = useState('');
    const [submissionContent, setSubmissionContent] = useState('');
    const [grade, setGrade] = useState<number | ''>('');
    const [feedback, setFeedback] = useState('');

    const handleCreateAssignment = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createAssignment(courseId, newAssignmentTitle, newAssignmentDesc, new Date(newAssignmentDueDate).toISOString());
            setNewAssignmentTitle('');
            setNewAssignmentDesc('');
            setNewAssignmentDueDate('');
            setAssignmentModalOpen(false);
            refreshData();
        } catch (error) {
            console.error("Failed to create assignment", error);
        }
    };
    
    const handleSubmitAssignment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedAssignment) {
            try {
                await submitAssignment(selectedAssignment.id, user.id, user.name, submissionContent);
                setSubmissionContent('');
                setSubmissionModalOpen(false);
                refreshData();
            } catch (error) {
                console.error("Failed to submit assignment", error);
            }
        }
    };
    
    const handleGradeSubmission = async (e: React.FormEvent) => {
        e.preventDefault();
        if(selectedSubmission && grade !== '') {
            try {
                await gradeSubmission(selectedSubmission.id, grade, feedback);
                setGrade('');
                setFeedback('');
                setGradingModalOpen(false);
                refreshData();
            } catch (error) {
                console.error("Failed to grade submission", error);
            }
        }
    };
    
    const openSubmissionModal = (assignment: Assignment) => {
        setSelectedAssignment(assignment);
        setSubmissionModalOpen(true);
    };

    const openGradingModal = (submission: Submission) => {
        setSelectedSubmission(submission);
        setGrade(submission.grade ?? '');
        setFeedback(submission.feedback ?? '');
        setGradingModalOpen(true);
    }

    return (
        <div>
            {user.role === UserRole.Teacher && (
                <div className="flex justify-end mb-4">
                    <button onClick={() => setAssignmentModalOpen(true)} className="flex items-center bg-primary-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-600 transition-colors">
                        <PlusIcon /> <span className="ml-2">Create Assignment</span>
                    </button>
                </div>
            )}

            <div className="space-y-4">
                {assignments.map(assignment => {
                    const studentSubmission = user.role === UserRole.Student ? submissions.find(s => s.assignmentId === assignment.id) : null;
                    const assignmentSubmissions = user.role === UserRole.Teacher ? submissions.filter(s => s.assignmentId === assignment.id) : [];

                    return (
                        <div key={assignment.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                            <h3 className="text-xl font-bold">{assignment.title}</h3>
                            <p className="text-gray-600 dark:text-gray-400 my-2">{assignment.description}</p>
                            <p className="text-sm text-gray-500">Due: {new Date(assignment.dueDate).toLocaleDateString()}</p>
                            
                            {user.role === UserRole.Student && (
                                <div className="mt-4">
                                    {studentSubmission ? (
                                        <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded">
                                            <p className="font-semibold">Submitted on {new Date(studentSubmission.submittedAt).toLocaleDateString()}</p>
                                            {studentSubmission.grade !== null ? (
                                                <p>Grade: {studentSubmission.grade}/100</p>
                                            ) : (
                                                <p>Status: Awaiting Grade</p>
                                            )}
                                        </div>
                                    ) : (
                                        <button onClick={() => openSubmissionModal(assignment)} className="bg-green-500 text-white font-bold py-1 px-3 rounded hover:bg-green-600">Submit</button>
                                    )}
                                </div>
                            )}

                            {user.role === UserRole.Teacher && (
                                <div className="mt-4">
                                    <h4 className="font-semibold">Submissions ({assignmentSubmissions.length})</h4>
                                    <ul className="list-disc pl-5 mt-2">
                                        {assignmentSubmissions.map(sub => (
                                            <li key={sub.id} className="flex justify-between items-center">
                                                <span>{sub.studentName} - {sub.grade !== null ? `Graded: ${sub.grade}/100` : 'Not Graded'}</span>
                                                <button onClick={() => openGradingModal(sub)} className="text-sm text-primary-500 hover:underline">View & Grade</button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Modals */}
            <Modal isOpen={isAssignmentModalOpen} onClose={() => setAssignmentModalOpen(false)} title="Create New Assignment">
                <form onSubmit={handleCreateAssignment}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium">Title</label>
                        <input type="text" value={newAssignmentTitle} onChange={e => setNewAssignmentTitle(e.target.value)} required className="w-full mt-1 input-style" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium">Description</label>
                        <textarea value={newAssignmentDesc} onChange={e => setNewAssignmentDesc(e.target.value)} required rows={4} className="w-full mt-1 input-style"></textarea>
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium">Due Date</label>
                        <input type="date" value={newAssignmentDueDate} onChange={e => setNewAssignmentDueDate(e.target.value)} required className="w-full mt-1 input-style" />
                    </div>
                    <div className="flex justify-end"><button type="submit" className="btn-primary">Create</button></div>
                </form>
            </Modal>
            
            <Modal isOpen={isSubmissionModalOpen} onClose={() => setSubmissionModalOpen(false)} title={`Submit: ${selectedAssignment?.title}`}>
                <form onSubmit={handleSubmitAssignment}>
                     <div className="mb-4">
                        <label className="block text-sm font-medium">Your Submission</label>
                        <textarea value={submissionContent} onChange={e => setSubmissionContent(e.target.value)} required rows={8} className="w-full mt-1 input-style"></textarea>
                    </div>
                    <div className="flex justify-end"><button type="submit" className="btn-primary">Submit Assignment</button></div>
                </form>
            </Modal>
            
            <Modal isOpen={isGradingModalOpen} onClose={() => setGradingModalOpen(false)} title={`Grade: ${selectedSubmission?.studentName}`}>
                {selectedSubmission && <div className="mb-4 p-2 bg-gray-100 dark:bg-gray-700 rounded"><strong>Submission:</strong> {selectedSubmission.content}</div>}
                <form onSubmit={handleGradeSubmission}>
                     <div className="mb-4">
                        <label className="block text-sm font-medium">Grade (out of 100)</label>
                        <input type="number" min="0" max="100" value={grade} onChange={e => setGrade(e.target.value === '' ? '' : parseInt(e.target.value, 10))} required className="w-full mt-1 input-style" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium">Feedback</label>
                        <textarea value={feedback} onChange={e => setFeedback(e.target.value)} rows={4} className="w-full mt-1 input-style"></textarea>
                    </div>
                    <div className="flex justify-end"><button type="submit" className="btn-primary">Save Grade</button></div>
                </form>
            </Modal>
        </div>
    );
};


const StudentsTab: React.FC<{students: User[]}> = ({ students }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
        <h3 className="text-xl font-bold mb-4">Enrolled Students ({students.length})</h3>
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {students.map(student => (
                <li key={student.id} className="py-2">{student.name}</li>
            ))}
        </ul>
    </div>
);


export default CourseDetail;
