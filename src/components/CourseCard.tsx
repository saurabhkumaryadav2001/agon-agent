import { Link } from 'react-router-dom';
import { Star, Users, Clock, BookOpen, CheckCircle } from 'lucide-react';
import type { Course } from '../context/AppContext';

interface CourseCardProps {
  course: Course;
}

export default function CourseCard({ course }: CourseCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={course.image}
          alt={course.title}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-emerald-700 text-xs font-semibold rounded-full">
            {course.category}
          </span>
        </div>
        {course.originalPrice && (
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 bg-red-500 text-white text-xs font-semibold rounded-full">
              {Math.round((1 - course.price / course.originalPrice) * 100)}% OFF
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Title */}
        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
          {course.title}
        </h3>

        {/* Instructor */}
        <p className="text-sm text-gray-500 mb-3">{course.instructor}</p>

        {/* Stats */}
        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="font-medium">{course.rating}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="w-4 h-4" />
            <span>{course.students.toLocaleString()}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>{course.duration}</span>
          </div>
        </div>

        {/* Level */}
        <div className="flex items-center space-x-2 mb-4">
          <BookOpen className="w-4 h-4 text-emerald-500" />
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
            course.level === 'Beginner' ? 'bg-green-100 text-green-700' :
            course.level === 'Intermediate' ? 'bg-blue-100 text-blue-700' :
            'bg-purple-100 text-purple-700'
          }`}>
            {course.level}
          </span>
        </div>

        {/* Price & CTA */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold text-emerald-600">
              ₹{course.price.toLocaleString()}
            </span>
            {course.originalPrice && (
              <span className="text-sm text-gray-400 line-through">
                ₹{course.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
          
          {course.enrolled ? (
            <div className="flex items-center space-x-2 text-emerald-600">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Enrolled</span>
            </div>
          ) : (
            <Link
              to={`/courses/${course.id}`}
              className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Enroll Now
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
