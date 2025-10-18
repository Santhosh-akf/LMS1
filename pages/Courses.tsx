
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Course, UserRole } from '../types';
import { getCourses, createCourse } from '../services/mockApi';
import CourseCard from '../components/CourseCard';
import Modal from '../components/Modal';
import { PlusIcon } from '../components/icons/Icons';

const Courses: React.FC = () => {
    const { user } = useAuth();
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newCourseTitle, setNewCourseTitle] = useState('');
    const [newCourseDesc, setNewCourseDesc] = useState('');
    const [newCourseDuration, setNewCourseDuration] = useState('');

    const fetchCourses = useCallback(async () => {
        setLoading(true);
        try {
            const allCourses = await getCourses();
            setCourses(allCourses);
        } catch (error) {
            console.error("Failed to fetch courses", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCourses();
    }, [fetchCourses]);

    const handleCreateCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        if (user && user.role === UserRole.Teacher) {
            try {
                await createCourse(newCourseTitle, newCourseDesc, newCourseDuration, user.id, user.name);
                setIsModalOpen(false);
                setNewCourseTitle('');
                setNewCourseDesc('');
                setNewCourseDuration('');
                fetchCourses(); // Refetch courses to show the new one
            } catch (error) {
                console.error("Failed to create course", error);
            }
        }
    };

    if (loading) {
        return <div className="text-center">Loading courses...</div>;
    }

    return (
        <div className="container mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">All Courses</h1>
                {user?.role === UserRole.Teacher && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center bg-primary-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-600 transition-colors duration-300"
                    >
                        <PlusIcon />
                        <span className="ml-2">Create Course</span>
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map(course => <CourseCard key={course.id} course={course} />)}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Course">
                <form onSubmit={handleCreateCourse}>
                    <div className="mb-4">
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                        <input type="text" id="title" value={newCourseTitle} onChange={(e) => setNewCourseTitle(e.target.value)} required className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                        <textarea id="description" value={newCourseDesc} onChange={(e) => setNewCourseDesc(e.target.value)} required rows={4} className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600"></textarea>
                    </div>
                    <div className="mb-6">
                        <label htmlFor="duration" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Duration (e.g., 8 Weeks)</label>
                        <input type="text" id="duration" value={newCourseDuration} onChange={(e) => setNewCourseDuration(e.target.value)} required className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <div className="flex justify-end space-x-4">
                         <button type="button" onClick={() => setIsModalOpen(false)} className="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-600 hover:bg-gray-50 dark:hover:bg-gray-500">Cancel</button>
                         <button type="submit" className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700">Create Course</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Courses;
