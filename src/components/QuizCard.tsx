import { Clock, Users, Trophy, Play } from 'lucide-react';
import type { Quiz } from '../context/AppContext';
import { Link } from 'react-router-dom';

interface QuizCardProps {
  quiz: Quiz;
}

export default function QuizCard({ quiz }: QuizCardProps) {
  const getDifficultyColor = () => {
    switch (quiz.difficulty) {
      case 'Easy':
        return 'bg-green-100 text-green-700';
      case 'Medium':
        return 'bg-amber-100 text-amber-700';
      case 'Hard':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <span className="text-xs font-medium text-emerald-600 uppercase tracking-wide">
              {quiz.subject}
            </span>
            <h3 className="text-lg font-bold text-gray-900 mt-1">
              {quiz.title}
            </h3>
          </div>
          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getDifficultyColor()}`}>
            {quiz.difficulty}
          </span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <Clock className="w-5 h-5 text-gray-500 mx-auto mb-1" />
            <span className="text-sm font-bold text-gray-900">{quiz.duration}m</span>
            <p className="text-xs text-gray-500">Duration</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <Trophy className="w-5 h-5 text-gray-500 mx-auto mb-1" />
            <span className="text-sm font-bold text-gray-900">{quiz.totalMarks}</span>
            <p className="text-xs text-gray-500">Marks</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <Users className="w-5 h-5 text-gray-500 mx-auto mb-1" />
            <span className="text-sm font-bold text-gray-900">{quiz.participants.toLocaleString()}</span>
            <p className="text-xs text-gray-500">Participants</p>
          </div>
        </div>

        {/* Questions Preview */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <span>{quiz.questions.length} Questions</span>
          <span>Multiple Choice</span>
        </div>

        {/* Start Button */}
        <Link
          to={`/quiz/${quiz.id}`}
          className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl hover:shadow-lg transition-all flex items-center justify-center space-x-2"
        >
          <Play className="w-5 h-5" />
          <span>Start Quiz</span>
        </Link>
      </div>
    </div>
  );
}
