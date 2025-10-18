
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getGradesForStudent, getAssignmentsForCourse, getCourses } from '../services/mockApi';
import { Submission, Assignment, Course } from '../types';

interface GradeDetails extends Submission {
    assignmentTitle: string;
    courseTitle: string;
}

const MyGrades: React.FC = () => {
    const { user } = useAuth();
    const [grades, setGrades] = useState<GradeDetails[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGrades = async () => {
            if (user) {
                try {
                    const submissions = await getGradesForStudent(user.id);
                    const allCourses = await getCourses();
                    const allAssignments = (await Promise.all(allCourses.map(c => getAssignmentsForCourse(c.id)))).flat();

                    const detailedGrades = submissions.map(sub => {
                        const assignment = allAssignments.find(a => a.id === sub.assignmentId);
                        const course = allCourses.find(c => c.id === assignment?.courseId);
                        return {
                            ...sub,
                            assignmentTitle: assignment?.title || 'Unknown Assignment',
                            courseTitle: course?.title || 'Unknown Course',
                        };
                    });

                    setGrades(detailedGrades);
                } catch (error) {
                    console.error("Failed to fetch grades", error);
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchGrades();
    }, [user]);

    if (loading) {
        return <div className="text-center">Loading grades...</div>;
    }

    const getGradeColor = (grade: number | null) => {
        if (grade === null) return 'bg-gray-100 text-gray-800';
        if (grade >= 80) return 'bg-green-100 text-green-800';
        if (grade >= 60) return 'bg-yellow-100 text-yellow-800';
        return 'bg-red-100 text-red-800';
    }

    return (
        <div className="container mx-auto">
            <h1 className="text-3xl font-bold mb-6">My Grades</h1>
            {grades.length > 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Course</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Assignment</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Grade</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Feedback</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {grades.map(grade => (
                                <tr key={grade.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{grade.courseTitle}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{grade.assignmentTitle}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                                        {/* FIX: Improve null grade display and color logic */}
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getGradeColor(grade.grade)}`}>
                                            {grade.grade !== null ? `${grade.grade}/100` : 'Not Graded'}
                                        </span>
                                    </td>
                                    {/* FIX: Improve null feedback display */}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{grade.feedback ?? 'No feedback yet.'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-center text-gray-500 dark:text-gray-400">You have no graded assignments yet.</p>
            )}
        </div>
    );
};

export default MyGrades;
