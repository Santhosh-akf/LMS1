
import React from 'react';
import { Link } from 'react-router-dom';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
}

const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <img src={`https://picsum.photos/seed/${course.id}/400/200`} alt={course.title} className="w-full h-40 object-cover" />
      <div className="p-6">
        <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">{course.title}</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4 h-20 overflow-hidden text-ellipsis">{course.description}</p>
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
          <span>Taught by: {course.teacherName}</span>
          <span>{course.duration}</span>
        </div>
        <Link
          to={`/courses/${course.id}`}
          className="w-full text-center block bg-primary-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-600 transition-colors duration-300"
        >
          View Course
        </Link>
      </div>
    </div>
  );
};

export default CourseCard;
