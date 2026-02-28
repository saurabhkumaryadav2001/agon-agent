import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Trophy, Users, ChevronRight, ArrowLeft,
  CheckCircle, XCircle, Target, Zap, Medal, Timer, BarChart3,
  BookOpen, Filter, Star, TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

type View = 'browse' | 'quiz' | 'result';

interface QuizResult {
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
  timeTaken: number;
}

interface LeaderboardEntry {
  rank: number;
  name: string;
  avatar?: string;
  score?: number;
  totalMarks?: number;
  percentage?: number;
  timeTaken?: number;
  totalScore?: number;
  quizzesAttempted?: number;
  avgPercentage?: number;
}

export default function Quiz() {
  const { quizzes, fetchQuizzes, token, isAuthenticated, apiUrl } = useApp();
  const [view, setView] = useState<View>('browse');
  const [selectedQuiz, setSelectedQuiz] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [quizData, setQuizData] = useState<{ questions: { text: string; options: string[] }[] } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [globalLeaderboard, setGlobalLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'quizzes' | 'leaderboard' | 'history'>('quizzes');
  const [filterSubject, setFilterSubject] = useState('All');
  const [filterDifficulty, setFilterDifficulty] = useState('All');
  const [attempts, setAttempts] = useState<{ quizId: { _id: string; title: string; subject: string }; score: number; totalMarks: number; percentage: number; completedAt: string }[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    fetchQuizzes();
    fetchGlobalLeaderboard();
  }, []);

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchAttempts();
    }
  }, [isAuthenticated, token]);

  const fetchGlobalLeaderboard = async () => {
    try {
      const res = await fetch(`${apiUrl}/leaderboard`);
      if (res.ok) setGlobalLeaderboard(await res.json());
    } catch { /* ignore */ }
  };

  const fetchAttempts = async () => {
    try {
      const res = await fetch(`${apiUrl}/quiz-attempts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setAttempts(await res.json());
    } catch { /* ignore */ }
  };

  const startQuiz = async (quizId: string) => {
    if (!isAuthenticated) {
      alert('Please login to take quizzes');
      return;
    }
    try {
      const res = await fetch(`${apiUrl}/quizzes/${quizId}`);
      if (!res.ok) throw new Error('Failed to load quiz');
      const data = await res.json();
      const quiz = quizzes.find((q) => q.id === quizId || q._id === quizId);
      setQuizData(data);
      setSelectedQuiz(quizId);
      setCurrentQuestion(0);
      setAnswers(new Array(data.questions.length).fill(null));
      setTimeLeft((quiz?.duration || 30) * 60);
      startTimeRef.current = Date.now();
      setView('quiz');
    } catch {
      alert('Failed to load quiz. Try again.');
    }
  };

  // Timer
  useEffect(() => {
    if (view !== 'quiz' || timeLeft <= 0) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [view, timeLeft <= 0]);

  const selectAnswer = (questionIdx: number, optionIdx: number) => {
    setAnswers((prev) => {
      const copy = [...prev];
      copy[questionIdx] = optionIdx;
      return copy;
    });
  };

  const handleSubmitQuiz = useCallback(async () => {
    if (!selectedQuiz || submitting) return;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    const timeTaken = Math.round((Date.now() - startTimeRef.current) / 1000);
    const finalAnswers = answers.map((a) => (a === null ? -1 : a));

    try {
      const res = await fetch(`${apiUrl}/quizzes/${selectedQuiz}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ answers: finalAnswers, timeTaken }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || 'Submission failed');
        setSubmitting(false);
        return;
      }
      const result = await res.json();
      setQuizResult(result);
      setView('result');

      // Refresh leaderboard
      const lbRes = await fetch(`${apiUrl}/quizzes/${selectedQuiz}/leaderboard`);
      if (lbRes.ok) setLeaderboard(await lbRes.json());
      fetchAttempts();
      fetchQuizzes();
    } catch {
      alert('Failed to submit quiz. Check your connection.');
    }
    setSubmitting(false);
  }, [selectedQuiz, answers, submitting, token, apiUrl]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const subjects = ['All', ...new Set(quizzes.map((q) => q.subject))];
  const filteredQuizzes = quizzes.filter((q) => {
    if (filterSubject !== 'All' && q.subject !== filterSubject) return false;
    if (filterDifficulty !== 'All' && q.difficulty !== filterDifficulty) return false;
    return true;
  });

  const attemptedQuizIds = new Set(attempts.map((a) => a.quizId?._id));

  // ===== BROWSE VIEW =====
  if (view === 'browse') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
        {/* Hero */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-12">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold mb-3">Quiz Arena</h1>
                <p className="text-emerald-100 text-lg mb-6">
                  Test your knowledge, compete with peers, and track your progress.
                </p>
                <div className="flex flex-wrap gap-4">
                  <div className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-3 flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    <span className="font-semibold">{quizzes.length} Quizzes</span>
                  </div>
                  <div className="bg-white/15 backdrop-blur-sm rounded-xl px-4 py-3 flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    <span className="font-semibold">
                      {quizzes.reduce((s, q) => s + q.participants, 0).toLocaleString()} Participants
                    </span>
                  </div>
                </div>
              </div>
              <div className="w-48 h-48 bg-white/10 rounded-3xl flex items-center justify-center">
                <Trophy className="w-24 h-24 text-yellow-300" />
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 -mt-6">
          {/* Tabs */}
          <div className="bg-white rounded-xl shadow-lg p-1.5 flex gap-1 mb-6">
            {(['quizzes', 'leaderboard', 'history'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all capitalize ${
                  activeTab === tab
                    ? 'bg-emerald-500 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab === 'quizzes' ? 'Available Quizzes' : tab === 'leaderboard' ? 'Leaderboard' : 'My History'}
              </button>
            ))}
          </div>

          {/* Quizzes Tab */}
          {activeTab === 'quizzes' && (
            <>
              {/* Filters */}
              <div className="flex flex-wrap gap-3 mb-6">
                <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 shadow-sm border">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    className="text-sm bg-transparent outline-none"
                  >
                    {subjects.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 shadow-sm border">
                  <BarChart3 className="w-4 h-4 text-gray-400" />
                  <select
                    value={filterDifficulty}
                    onChange={(e) => setFilterDifficulty(e.target.value)}
                    className="text-sm bg-transparent outline-none"
                  >
                    <option value="All">All Levels</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              {filteredQuizzes.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl shadow-lg">
                  <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No Quizzes Available</h3>
                  <p className="text-gray-400">Check back soon for new quizzes!</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 pb-12">
                  {filteredQuizzes.map((quiz) => {
                    const quizId = quiz.id || quiz._id || '';
                    const attempted = attemptedQuizIds.has(quizId);
                    return (
                      <motion.div
                        key={quizId}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow"
                      >
                        <div className={`h-2 ${
                          quiz.difficulty === 'Easy' ? 'bg-green-500' :
                          quiz.difficulty === 'Medium' ? 'bg-yellow-500' : 'bg-red-500'
                        }`} />
                        <div className="p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-semibold text-gray-800 text-lg">{quiz.title}</h3>
                              <p className="text-sm text-gray-500">{quiz.subject}</p>
                            </div>
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                              quiz.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                              quiz.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {quiz.difficulty}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 mb-4">
                            <div className="text-center bg-gray-50 rounded-lg py-2">
                              <p className="text-xs text-gray-500">Questions</p>
                              <p className="font-bold text-gray-800">{quiz.questions?.length || 0}</p>
                            </div>
                            <div className="text-center bg-gray-50 rounded-lg py-2">
                              <p className="text-xs text-gray-500">Duration</p>
                              <p className="font-bold text-gray-800">{quiz.duration}m</p>
                            </div>
                            <div className="text-center bg-gray-50 rounded-lg py-2">
                              <p className="text-xs text-gray-500">Marks</p>
                              <p className="font-bold text-gray-800">{quiz.totalMarks}</p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Users className="w-3.5 h-3.5" /> {quiz.participants} taken
                            </span>
                            {attempted ? (
                              <span className="flex items-center gap-1 text-sm font-medium text-emerald-600">
                                <CheckCircle className="w-4 h-4" /> Attempted
                              </span>
                            ) : (
                              <button
                                onClick={() => startQuiz(quiz.id || quiz._id || '')}
                                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm font-medium"
                              >
                                Start <ChevronRight className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Leaderboard Tab */}
          {activeTab === 'leaderboard' && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-12">
              <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" /> Global Leaderboard
              </h2>
              {globalLeaderboard.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No quiz attempts yet. Be the first!</p>
              ) : (
                <div className="space-y-2">
                  {globalLeaderboard.map((entry) => (
                    <div
                      key={entry.rank}
                      className={`flex items-center gap-4 p-3 rounded-lg ${
                        entry.rank <= 3 ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200' : 'bg-gray-50'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        entry.rank === 1 ? 'bg-yellow-400 text-white' :
                        entry.rank === 2 ? 'bg-gray-300 text-white' :
                        entry.rank === 3 ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {entry.rank}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{entry.name}</p>
                        <p className="text-xs text-gray-500">{entry.quizzesAttempted} quizzes | Avg {entry.avgPercentage}%</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-600">{entry.totalScore} pts</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-12">
              <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-500" /> My Quiz History
              </h2>
              {!isAuthenticated ? (
                <p className="text-center text-gray-400 py-8">Please login to see your quiz history.</p>
              ) : attempts.length === 0 ? (
                <p className="text-center text-gray-400 py-8">You haven't taken any quizzes yet.</p>
              ) : (
                <div className="space-y-3">
                  {attempts.map((a, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        a.percentage >= 80 ? 'bg-green-100' :
                        a.percentage >= 50 ? 'bg-yellow-100' : 'bg-red-100'
                      }`}>
                        <span className={`text-lg font-bold ${
                          a.percentage >= 80 ? 'text-green-600' :
                          a.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'
                        }`}>{a.percentage}%</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{a.quizId?.title || 'Quiz'}</p>
                        <p className="text-sm text-gray-500">
                          {a.quizId?.subject} | Score: {a.score}/{a.totalMarks}
                        </p>
                      </div>
                      <p className="text-xs text-gray-400">
                        {new Date(a.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ===== QUIZ TAKING VIEW =====
  if (view === 'quiz' && quizData) {
    const question = quizData.questions[currentQuestion];
    const totalQuestions = quizData.questions.length;
    const answeredCount = answers.filter((a) => a !== null).length;
    const progressPercent = ((currentQuestion + 1) / totalQuestions) * 100;

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Top Bar */}
        <div className="sticky top-0 z-50 bg-white shadow-sm border-b">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
            <button
              onClick={() => {
                if (confirm('Are you sure you want to leave? Your progress will be lost.')) {
                  if (timerRef.current) clearInterval(timerRef.current);
                  setView('browse');
                }
              }}
              className="flex items-center gap-1 text-gray-600 hover:text-gray-800 text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Exit
            </button>
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-mono font-bold text-lg ${
              timeLeft <= 60 ? 'bg-red-100 text-red-600 animate-pulse' :
              timeLeft <= 300 ? 'bg-yellow-100 text-yellow-700' : 'bg-emerald-100 text-emerald-700'
            }`}>
              <Timer className="w-5 h-5" />
              {formatTime(timeLeft)}
            </div>
            <span className="text-sm text-gray-500">
              {answeredCount}/{totalQuestions} answered
            </span>
          </div>
          {/* Progress bar */}
          <div className="h-1 bg-gray-200">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-[1fr_200px] gap-6">
            {/* Question Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl shadow-lg p-6 md:p-8"
              >
                <div className="flex items-center gap-3 mb-6">
                  <span className="bg-emerald-100 text-emerald-700 text-sm font-semibold px-3 py-1 rounded-full">
                    Q{currentQuestion + 1} of {totalQuestions}
                  </span>
                </div>

                <h2 className="text-xl font-semibold text-gray-800 mb-8 leading-relaxed">
                  {question.text}
                </h2>

                <div className="space-y-3">
                  {question.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectAnswer(currentQuestion, idx)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                        answers[currentQuestion] === idx
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-semibold shrink-0 ${
                          answers[currentQuestion] === idx
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-gray-300 text-gray-500'
                        }`}>
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <span className="text-base">{option}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t">
                  <button
                    onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                    disabled={currentQuestion === 0}
                    className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-40 transition-colors"
                  >
                    Previous
                  </button>
                  {currentQuestion === totalQuestions - 1 ? (
                    <button
                      onClick={handleSubmitQuiz}
                      disabled={submitting}
                      className="px-6 py-2.5 text-sm font-medium text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 disabled:opacity-50 transition-colors flex items-center gap-2"
                    >
                      {submitting ? 'Submitting...' : 'Submit Quiz'}
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => setCurrentQuestion(Math.min(totalQuestions - 1, currentQuestion + 1))}
                      className="px-5 py-2.5 text-sm font-medium text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 transition-colors flex items-center gap-1"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Question Navigator */}
            <div className="bg-white rounded-xl shadow-lg p-4 h-fit lg:sticky lg:top-20">
              <h3 className="text-sm font-semibold text-gray-600 mb-3">Questions</h3>
              <div className="grid grid-cols-5 gap-2">
                {quizData.questions.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentQuestion(idx)}
                    className={`w-9 h-9 rounded-lg text-xs font-semibold transition-all ${
                      idx === currentQuestion
                        ? 'bg-emerald-500 text-white ring-2 ring-emerald-300'
                        : answers[idx] !== null
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
              <div className="mt-4 space-y-1 text-xs text-gray-500">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-emerald-100" /> Answered
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-gray-100" /> Unanswered
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== RESULT VIEW =====
  if (view === 'result' && quizResult) {
    const { score, totalMarks, percentage, results, timeTaken } = quizResult;
    const grade =
      percentage >= 90 ? { label: 'Excellent!', color: 'text-emerald-600', bg: 'bg-emerald-100', icon: Star } :
      percentage >= 70 ? { label: 'Great Job!', color: 'text-blue-600', bg: 'bg-blue-100', icon: TrendingUp } :
      percentage >= 50 ? { label: 'Good Effort', color: 'text-yellow-600', bg: 'bg-yellow-100', icon: Target } :
      { label: 'Keep Trying', color: 'text-red-600', bg: 'bg-red-100', icon: Zap };
    const GradeIcon = grade.icon;

    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Score Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl p-8 mb-8 text-center"
          >
            <div className={`w-20 h-20 ${grade.bg} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <GradeIcon className={`w-10 h-10 ${grade.color}`} />
            </div>
            <h2 className={`text-2xl font-bold ${grade.color} mb-2`}>{grade.label}</h2>

            <div className="flex items-center justify-center gap-8 mt-6">
              <div>
                <p className="text-4xl font-bold text-gray-800">{percentage}%</p>
                <p className="text-sm text-gray-500">Score</p>
              </div>
              <div className="w-px h-12 bg-gray-200" />
              <div>
                <p className="text-4xl font-bold text-gray-800">{score}/{totalMarks}</p>
                <p className="text-sm text-gray-500">Marks</p>
              </div>
              <div className="w-px h-12 bg-gray-200" />
              <div>
                <p className="text-4xl font-bold text-gray-800">{formatTime(timeTaken)}</p>
                <p className="text-sm text-gray-500">Time</p>
              </div>
            </div>

            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={() => { setView('browse'); setQuizResult(null); }}
                className="px-6 py-2.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm font-medium"
              >
                Back to Quizzes
              </button>
            </div>
          </motion.div>

          {/* Detailed Results */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Detailed Review</h3>
            <div className="space-y-4">
              {results.map((r, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-xl border-2 ${
                    r.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {r.isCorrect ? (
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 mb-2">
                        Q{i + 1}. {r.questionText}
                      </p>
                      {!r.isCorrect && r.selectedAnswer >= 0 && (
                        <p className="text-sm text-red-600 mb-1">
                          Your answer: Option {String.fromCharCode(65 + r.selectedAnswer)}
                        </p>
                      )}
                      {!r.isCorrect && (
                        <p className="text-sm text-green-700">
                          Correct answer: Option {String.fromCharCode(65 + r.correctAnswer)}
                        </p>
                      )}
                      {r.explanation && (
                        <p className="text-sm text-gray-600 mt-2 bg-white/60 p-3 rounded-lg">
                          {r.explanation}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-semibold px-2 py-1 rounded-full bg-white">
                      {r.isCorrect ? `+${r.marks}` : '0'} marks
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Leaderboard for this quiz */}
          {leaderboard.length > 0 && (
            <div className="bg-white rounded-2xl shadow-xl p-6 mt-8 mb-12">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Medal className="w-5 h-5 text-yellow-500" /> Quiz Leaderboard
              </h3>
              <div className="space-y-2">
                {leaderboard.slice(0, 10).map((entry) => (
                  <div key={entry.rank} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      entry.rank === 1 ? 'bg-yellow-400 text-white' :
                      entry.rank === 2 ? 'bg-gray-300 text-white' :
                      entry.rank === 3 ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-600'
                    }`}>{entry.rank}</span>
                    <span className="flex-1 font-medium text-gray-700">{entry.name}</span>
                    <span className="text-sm font-semibold text-emerald-600">
                      {entry.score}/{entry.totalMarks} ({entry.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
