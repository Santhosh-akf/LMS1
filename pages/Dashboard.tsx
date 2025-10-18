
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Course, UserRole, AttendanceRecord } from '../types';
import { getCourses, getAttendanceForStudent } from '../services/mockApi';
import CourseCard from '../components/CourseCard';
import AttendanceCalendar from '../components/AttendanceCalendar';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const [courses, setCourses] = useState<Course[]>([]);
    const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            try {
                const allCourses = await getCourses();
                if (user.role === UserRole.Student) {
                    setCourses(allCourses.filter(c => user.enrolledCourses.includes(c.id)));
                    const attendanceRecords = await getAttendanceForStudent(user.id);
                    setAttendance(attendanceRecords);
                } else if (user.role === UserRole.Teacher) {
                    setCourses(allCourses.filter(c => c.teacherId === user.id));
                }
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    const title = user?.role === UserRole.Student ? "My Enrolled Courses" : "My Courses";
    const emptyMessage = user?.role === UserRole.Student 
        ? "You are not enrolled in any courses yet." 
        : "You have not created any courses yet.";

    if (loading) {
        return <div className="text-center">Loading dashboard...</div>;
    }

    return (
        <div className="container mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <h1 className="text-3xl font-bold mb-6">{title}</h1>
                    {courses.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {courses.map(course => <CourseCard key={course.id} course={course} />)}
                        </div>
                    ) : (
                        <div className="text-center py-12 px-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
                            <p className="text-gray-500 dark:text-gray-400 mb-4">{emptyMessage}</p>
                            {user?.role === UserRole.Student && 
                                <Link to="/courses" className="text-primary-500 hover:underline font-semibold">Browse available courses</Link>
                            }
                        </div>
                    )}
                </div>
                {user?.role === UserRole.Student && (
                    <div>
                        <h2 className="text-2xl font-bold mb-6">My Attendance</h2>
                        <AttendanceCalendar records={attendance} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
