import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Flame, Target, CheckCircle, XCircle, ArrowLeft, BookOpen,
  Trophy, Calendar, Zap, Play,
  ChevronLeft, ChevronRight, Star,
} from 'lucide-react';
import { useApp, type DPP as DPPType } from '../context/AppContext';

type View = 'home' | 'practice' | 'result';

interface DPPResult {
  score: number;
  totalMarks: number;
  percentage: number;
  results: {
    questionText: string;
    selectedAnswer: number;
    correctAnswer: number;
    isCorrect: boolean;
    explanation?: string;
    marks: number;
  }[];
}

export default function DPPPage() {
  const { todayDPPs, userStreak, fetchTodayDPPs, fetchUserStreak, token, apiUrl } = useApp();
  const [view, setView] = useState<View>('home');
  const [selectedDPP, setSelectedDPP] = useState<DPPType | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [dppResult, setDppResult] = useState<DPPResult | null>(null);
  const [streakLeaderboard, setStreakLeaderboard] = useState<any[]>([]);
  const [completedDPPs, setCompletedDPPs] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTodayDPPs();
    if (token) {
      fetchUserStreak();
      fetchCompletedDPPs();
    }
    fetchStreakLeaderboard();
  }, [token]);

  const fetchCompletedDPPs = async () => {
    try {
      const res = await fetch(`${apiUrl}/dpp/completed`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCompletedDPPs(new Set(data.map((d: any) => d.dppId)));
      }
    } catch { /* ignore */ }
  };

  const fetchStreakLeaderboard = async () => {
    try {
      const res = await fetch(`${apiUrl}/dpp/streak-leaderboard`);
      if (res.ok) {
        const data = await res.json();
        setStreakLeaderboard(data);
      }
    } catch { /* ignore */ }
  };

  const startPractice = (dpp: DPPType) => {
    if (!token) {
      alert('Please login to practice');
      return;
    }
    setSelectedDPP(dpp);
    setAnswers(new Array(dpp.questions.length).fill(null));
    setCurrentQuestion(0);
    setView('practice');
  };

  const handleSubmitDPP = async () => {
    if (!selectedDPP) return;

    const finalAnswers = answers.map((a) => (a === null ? -1 : a));
    setLoading(true);

    try {
      const res = await fetch(`${apiUrl}/dpp/${selectedDPP.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ answers: finalAnswers }),
      });

      if (res.ok) {
        const result = await res.json();
        setDppResult(result);
        fetchUserStreak();
        fetchCompletedDPPs();
        setView('result');
      } else {
        const error = await res.json();
        alert(error.error || 'Failed to submit');
      }
    } catch (err) {
      console.error('Submit error:', err);
      alert('Failed to submit. Please try again.');
    }
    setLoading(false);
  };

  const subjectColors: Record<string, { bg: string; text: string; icon: string }> = {
    Physics: { bg: 'bg-blue-500', text: 'text-blue-600', icon: 'bg-blue-100' },
    Chemistry: { bg: 'bg-green-500', text: 'text-green-600', icon: 'bg-green-100' },
    Mathematics: { bg: 'bg-purple-500', text: 'text-purple-600', icon: 'bg-purple-100' },
    Biology: { bg: 'bg-pink-500', text: 'text-pink-600', icon: 'bg-pink-100' },
  };

  // Home View
  if (view === 'home') {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Hero with Streak */}
        <section className="bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white mb-6">
                <Zap className="w-5 h-5" />
                <span className="font-medium">Daily Practice Problems</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
                Build Your Streak, Build Your Future
              </h1>
              <p className="text-lg text-white/90 max-w-2xl mx-auto mb-8">
                Practice daily to maintain your streak and stay ahead in your preparation!
              </p>

              {/* Streak Display */}
              {token && userStreak && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex items-center space-x-6 px-8 py-4 bg-white/10 backdrop-blur-md rounded-2xl"
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <Flame className="w-12 h-12 text-yellow-300" />
                      {userStreak.currentStreak > 0 && (
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                          className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center text-xs font-bold text-orange-900"
                        >
                          {userStreak.currentStreak}
                        </motion.div>
                      )}
                    </div>
                    <div className="text-left">
                      <div className="text-3xl font-bold text-white">{userStreak.currentStreak} Day{userStreak.currentStreak !== 1 ? 's' : ''}</div>
                      <div className="text-white/70 text-sm">Current Streak</div>
                    </div>
                  </div>
                  <div className="h-12 w-px bg-white/20" />
                  <div className="text-left">
                    <div className="text-2xl font-bold text-white">{userStreak.longestStreak}</div>
                    <div className="text-white/70 text-sm">Best Streak</div>
                  </div>
                  <div className="h-12 w-px bg-white/20" />
                  <div className="text-left">
                    <div className="text-2xl font-bold text-white">{userStreak.totalCompleted}</div>
                    <div className="text-white/70 text-sm">Total Completed</div>
                  </div>
                </motion.div>
              )}

              {!token && (
                <p className="text-white/80 mt-4">Login to track your streak!</p>
              )}
            </motion.div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Today's DPPs */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                  <Calendar className="w-6 h-6 mr-2 text-orange-500" />
                  Today's Practice
                </h2>
                <span className="text-gray-500">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </span>
              </div>

              {todayDPPs.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                  <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600">No DPPs Available Today</h3>
                  <p className="text-gray-400 mt-2">Check back tomorrow for fresh practice problems!</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {todayDPPs.map((dpp) => {
                    const colors = subjectColors[dpp.subject] || subjectColors.Physics;
                    const isCompleted = completedDPPs.has(dpp.id || dpp._id || '');

                    return (
                      <motion.div
                        key={dpp.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
                      >
                        <div className={`h-2 ${colors.bg}`} />
                        <div className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className={`p-3 rounded-xl ${colors.icon}`}>
                              <BookOpen className={`w-6 h-6 ${colors.text}`} />
                            </div>
                            {isCompleted && (
                              <span className="flex items-center px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Done
                              </span>
                            )}
                          </div>

                          <h3 className="font-bold text-lg text-gray-900 mb-2">
                            {dpp.title || `${dpp.subject} DPP`}
                          </h3>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
                            <span className={`px-2 py-1 rounded-lg ${colors.icon} ${colors.text}`}>
                              {dpp.subject}
                            </span>
                            <span className="flex items-center">
                              <Target className="w-4 h-4 mr-1" />
                              {dpp.questions.length} Questions
                            </span>
                            <span className="flex items-center">
                              <Star className="w-4 h-4 mr-1" />
                              {dpp.totalMarks} Marks
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              dpp.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                              dpp.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {dpp.difficulty}
                            </span>

                            <button
                              onClick={() => startPractice(dpp)}
                              disabled={isCompleted}
                              className={`flex items-center px-4 py-2 rounded-xl font-medium transition-all ${
                                isCompleted
                                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  : `${colors.bg} text-white hover:opacity-90`
                              }`}
                            >
                              {isCompleted ? 'Completed' : (
                                <>
                                  <Play className="w-4 h-4 mr-2" />
                                  Start
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Streak Leaderboard */}
            <div>
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <Trophy className="w-6 h-6 text-yellow-500 mr-2" />
                  Streak Champions
                </h3>

                {streakLeaderboard.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No streaks yet. Be the first!</p>
                ) : (
                  <div className="space-y-3">
                    {streakLeaderboard.slice(0, 10).map((entry, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center p-3 rounded-xl ${
                          idx < 3 ? 'bg-gradient-to-r from-orange-50 to-yellow-50' : 'bg-gray-50'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          idx === 0 ? 'bg-yellow-400 text-yellow-900' :
                          idx === 1 ? 'bg-gray-300 text-gray-700' :
                          idx === 2 ? 'bg-amber-600 text-white' :
                          'bg-gray-200 text-gray-600'
                        }`}>
                          {idx + 1}
                        </div>
                        <div className="ml-3 flex-1">
                          <div className="font-medium text-gray-900 truncate">{entry.name}</div>
                          <div className="text-xs text-gray-500">{entry.totalCompleted} completed</div>
                        </div>
                        <div className="flex items-center text-orange-500 font-bold">
                          <Flame className="w-4 h-4 mr-1" />
                          {entry.currentStreak}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Motivational Banner */}
                <div className="mt-6 p-4 bg-gradient-to-r from-orange-100 to-red-100 rounded-xl">
                  <div className="flex items-start space-x-3">
                    <Zap className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="font-semibold text-gray-900">Stay Consistent!</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        Complete today's DPP to keep your streak alive. Consistency beats intensity!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Practice View
  if (view === 'practice' && selectedDPP) {
    const question = selectedDPP.questions[currentQuestion];
    const answered = answers.filter((a) => a !== null).length;
    const colors = subjectColors[selectedDPP.subject] || subjectColors.Physics;

    return (
      <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <div className="sticky top-0 z-40 bg-white shadow-sm">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <button
              onClick={() => {
                if (confirm('Are you sure you want to exit? Your progress will be lost.')) {
                  setView('home');
                  setSelectedDPP(null);
                }
              }}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Exit
            </button>
            <div className="text-center">
              <h2 className="font-bold text-gray-900">{selectedDPP.title || `${selectedDPP.subject} DPP`}</h2>
              <p className="text-sm text-gray-500">{selectedDPP.subject} - {selectedDPP.level}</p>
            </div>
            <button
              onClick={handleSubmitDPP}
              disabled={loading}
              className={`px-6 py-2 ${colors.bg} text-white rounded-xl font-semibold hover:opacity-90 disabled:opacity-50`}
            >
              {loading ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white border-b">
          <div className="max-w-5xl mx-auto px-4 py-2">
            <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
              <span>{answered} of {selectedDPP.questions.length} answered</span>
              <span>{Math.round((answered / selectedDPP.questions.length) * 100)}% complete</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${colors.bg}`}
                initial={{ width: 0 }}
                animate={{ width: `${(answered / selectedDPP.questions.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            {/* Question Header */}
            <div className="flex items-center justify-between mb-6">
              <span className={`px-4 py-2 rounded-xl font-medium ${colors.icon} ${colors.text}`}>
                Question {currentQuestion + 1} of {selectedDPP.questions.length}
              </span>
              <span className="text-gray-500">
                Marks: {question.marks || 1}
              </span>
            </div>

            {/* Question Text */}
            <h3 className="text-lg font-medium text-gray-900 mb-6">{question.text}</h3>

            {/* Options */}
            <div className="space-y-3">
              {question.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    const newAnswers = [...answers];
                    newAnswers[currentQuestion] = idx;
                    setAnswers(newAnswers);
                  }}
                  className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                    answers[currentQuestion] === idx
                      ? `border-2 ${colors.text.replace('text', 'border')} bg-opacity-10 ${colors.icon}`
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="font-medium mr-3">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {option}
                </button>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8">
              <button
                onClick={() => {
                  const newAnswers = [...answers];
                  newAnswers[currentQuestion] = null;
                  setAnswers(newAnswers);
                }}
                className="px-4 py-2 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50"
              >
                Clear Answer
              </button>

              <div className="flex space-x-3">
                <button
                  onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                  disabled={currentQuestion === 0}
                  className="flex items-center px-4 py-2 border border-gray-300 rounded-xl disabled:opacity-50"
                >
                  <ChevronLeft className="w-5 h-5 mr-1" />
                  Previous
                </button>
                <button
                  onClick={() => setCurrentQuestion(Math.min(selectedDPP.questions.length - 1, currentQuestion + 1))}
                  disabled={currentQuestion === selectedDPP.questions.length - 1}
                  className={`flex items-center px-4 py-2 ${colors.bg} text-white rounded-xl disabled:opacity-50`}
                >
                  Next
                  <ChevronRight className="w-5 h-5 ml-1" />
                </button>
              </div>
            </div>

            {/* Question Pills */}
            <div className="mt-8 pt-6 border-t">
              <p className="text-sm text-gray-500 mb-3">Quick Navigation</p>
              <div className="flex flex-wrap gap-2">
                {selectedDPP.questions.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentQuestion(idx)}
                    className={`w-10 h-10 rounded-lg font-medium transition-all ${
                      currentQuestion === idx ? 'ring-2 ring-offset-2 ring-gray-400' : ''
                    } ${
                      answers[idx] !== null
                        ? `${colors.bg} text-white`
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Result View
  if (view === 'result' && dppResult) {
    const colors = subjectColors[selectedDPP?.subject || 'Physics'] || subjectColors.Physics;
    const correct = dppResult.results.filter((r) => r.isCorrect).length;
    const incorrect = dppResult.results.filter((r) => !r.isCorrect && r.selectedAnswer !== -1).length;
    const unanswered = dppResult.results.filter((r) => r.selectedAnswer === -1).length;

    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <button
            onClick={() => {
              setView('home');
              setDppResult(null);
              setSelectedDPP(null);
            }}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to DPP
          </button>

          {/* Score Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-gradient-to-br ${colors.bg.replace('bg-', 'from-')}-500 to-${colors.bg.replace('bg-', '')}-700 rounded-3xl p-8 text-white mb-8`}
            style={{
              background: `linear-gradient(135deg, ${
                selectedDPP?.subject === 'Physics' ? '#3b82f6, #1d4ed8' :
                selectedDPP?.subject === 'Chemistry' ? '#22c55e, #15803d' :
                selectedDPP?.subject === 'Mathematics' ? '#a855f7, #7e22ce' :
                '#ec4899, #be185d'
              })`
            }}
          >
            <div className="text-center mb-8">
              <div className="inline-flex items-center space-x-2 mb-4">
                <Flame className="w-8 h-8 text-yellow-300" />
                <span className="text-xl font-bold">DPP Complete!</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">{selectedDPP?.title || `${selectedDPP?.subject} DPP`}</h2>
              {userStreak && (
                <p className="text-white/80">
                  Your streak: {userStreak.currentStreak} day{userStreak.currentStreak !== 1 ? 's' : ''}
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-5xl font-bold mb-2">{dppResult.score}</div>
                <div className="text-white/70">out of {dppResult.totalMarks}</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold mb-2">{dppResult.percentage}%</div>
                <div className="text-white/70">Score</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold mb-2">{correct}</div>
                <div className="text-white/70">Correct</div>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{correct}</div>
                  <div className="text-sm text-gray-500">Correct</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{incorrect}</div>
                  <div className="text-sm text-gray-500">Incorrect</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Target className="w-6 h-6 text-gray-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{unanswered}</div>
                  <div className="text-sm text-gray-500">Skipped</div>
                </div>
              </div>
            </div>
          </div>

          {/* Solution Video */}
          {selectedDPP?.solutionVideoUrl && (
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <Play className="w-6 h-6 text-red-500 mr-2" />
                Solution Video
              </h3>
              <div className="aspect-video rounded-xl overflow-hidden">
                <iframe
                  src={selectedDPP.solutionVideoUrl.replace('watch?v=', 'embed/')}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Detailed Solutions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Detailed Solutions</h3>
            <div className="space-y-6">
              {dppResult.results.map((result, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border-2 ${
                    result.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="font-medium text-gray-700">Q{idx + 1}.</span>
                    {result.isCorrect ? (
                      <span className="flex items-center text-green-600 text-sm">
                        <CheckCircle className="w-4 h-4 mr-1" /> Correct
                      </span>
                    ) : (
                      <span className="flex items-center text-red-600 text-sm">
                        <XCircle className="w-4 h-4 mr-1" /> Incorrect
                      </span>
                    )}
                  </div>
                  <p className="text-gray-900 mb-3">{result.questionText}</p>
                  <div className="flex flex-wrap gap-2 text-sm">
                    <span className={`px-3 py-1 rounded-full ${
                      result.isCorrect ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                    }`}>
                      Your Answer: {result.selectedAnswer === -1 ? 'Skipped' : String.fromCharCode(65 + result.selectedAnswer)}
                    </span>
                    <span className="px-3 py-1 bg-green-200 text-green-800 rounded-full">
                      Correct: {String.fromCharCode(65 + result.correctAnswer)}
                    </span>
                  </div>
                  {result.explanation && (
                    <p className="mt-3 text-gray-600 text-sm">
                      <strong>Explanation:</strong> {result.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
