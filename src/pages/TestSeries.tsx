import { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Brain, Trophy, Users, ArrowLeft, CheckCircle, XCircle,
  Target, Medal, Timer, Clock, FileText,
} from 'lucide-react';
import { useApp, type TestSeries as TestSeriesType } from '../context/AppContext';

type View = 'browse' | 'test' | 'result';
type Exam = 'All' | 'JEE' | 'NEET' | 'MHT-CET';

interface TestResult {
  score: number;
  totalMarks: number;
  percentage: number;
  rank: number;
  percentile: number;
  timeTaken: number;
  results: {
    questionText: string;
    selectedAnswer: number;
    correctAnswer: number;
    isCorrect: boolean;
    explanation?: string;
    marks: number;
  }[];
}

export default function TestSeriesPage() {
  const { testSeries, testAttempts, fetchTestSeries, fetchTestAttempts, token, apiUrl } = useApp();
  const [view, setView] = useState<View>('browse');
  const [selectedExam, setSelectedExam] = useState<Exam>('All');
  const [selectedTest, setSelectedTest] = useState<string | null>(null);
  const [testData, setTestData] = useState<TestSeriesType | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(0);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const startTimeRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const attemptedTestIds = useMemo(() => {
    return new Set(testAttempts.map((a) => a.testId));
  }, [testAttempts]);

  useEffect(() => {
    fetchTestSeries();
    if (token) fetchTestAttempts();
  }, [token]);

  const filteredTests = useMemo(() => {
    if (selectedExam === 'All') return testSeries;
    return testSeries.filter((t) => t.exam === selectedExam);
  }, [testSeries, selectedExam]);

  const fetchTestData = async (testId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/test-series/${testId}`);
      if (res.ok) {
        const data = await res.json();
        setTestData(data);
        setAnswers(new Array(data.questions.length).fill(null));
        setTimeLeft(data.duration * 60);
        startTimeRef.current = Date.now();
      }
    } catch (err) {
      console.error('Failed to fetch test:', err);
    }
    setLoading(false);
  };

  const fetchLeaderboard = async (testId: string) => {
    try {
      const res = await fetch(`${apiUrl}/test-series/${testId}/leaderboard`);
      if (res.ok) {
        const data = await res.json();
        setLeaderboard(data);
      }
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
    }
  };

  const startTest = async (testId: string) => {
    if (!token) {
      alert('Please login to take the test');
      return;
    }
    setSelectedTest(testId);
    await fetchTestData(testId);
    setView('test');
    setCurrentQuestion(0);
    setMarkedForReview(new Set());
  };

  // Timer
  useEffect(() => {
    if (view !== 'test' || timeLeft <= 0) return;
    
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [view]);

  const handleSubmitTest = async () => {
    if (!testData || !selectedTest) return;
    
    if (timerRef.current) clearInterval(timerRef.current);
    
    const timeTaken = Math.round((Date.now() - startTimeRef.current) / 1000);
    const finalAnswers = answers.map((a) => (a === null ? -1 : a));

    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/test-series/${selectedTest}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ answers: finalAnswers, timeTaken }),
      });

      if (res.ok) {
        const result = await res.json();
        setTestResult(result);
        await fetchLeaderboard(selectedTest);
        fetchTestAttempts();
        setView('result');
      } else {
        const error = await res.json();
        alert(error.error || 'Failed to submit test');
      }
    } catch (err) {
      console.error('Submit error:', err);
      alert('Failed to submit test. Please try again.');
    }
    setLoading(false);
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getQuestionStatus = (index: number) => {
    if (markedForReview.has(index)) return 'review';
    if (answers[index] !== null) return 'answered';
    return 'unanswered';
  };

  // Browse View
  if (view === 'browse') {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Hero */}
        <section className="bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white mb-6">
                <FileText className="w-5 h-5" />
                <span className="font-medium">Free Mock Tests</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
                Test Series for JEE, NEET & MHT-CET
              </h1>
              <p className="text-lg text-white/90 max-w-2xl mx-auto">
                Take full-length mock tests, get instant results with detailed analysis, and see your All India Rank!
              </p>
            </motion.div>
          </div>
        </section>

        {/* Exam Filter Tabs */}
        <section className="sticky top-16 z-30 bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex space-x-2 overflow-x-auto">
              {(['All', 'JEE', 'NEET', 'MHT-CET'] as Exam[]).map((exam) => (
                <button
                  key={exam}
                  onClick={() => setSelectedExam(exam)}
                  className={`px-6 py-2 rounded-xl font-medium whitespace-nowrap transition-all ${
                    selectedExam === exam
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {exam === 'All' ? 'All Exams' : exam}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Tests Grid */}
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {filteredTests.length === 0 ? (
              <div className="text-center py-16">
                <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600">No Tests Available</h3>
                <p className="text-gray-400">Check back soon for new mock tests!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTests.map((test) => {
                  const attempted = attemptedTestIds.has(test.id || test._id || '');
                  return (
                    <motion.div
                      key={test.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow"
                    >
                      {/* Exam Badge */}
                      <div className={`h-2 ${
                        test.exam === 'JEE' ? 'bg-blue-500' :
                        test.exam === 'NEET' ? 'bg-green-500' : 'bg-orange-500'
                      }`} />
                      
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            test.exam === 'JEE' ? 'bg-blue-50 text-blue-600' :
                            test.exam === 'NEET' ? 'bg-green-50 text-green-600' :
                            'bg-orange-50 text-orange-600'
                          }`}>
                            {test.exam}
                          </span>
                          {attempted && (
                            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-sm font-medium">
                              Attempted
                            </span>
                          )}
                        </div>

                        <h3 className="font-bold text-lg text-gray-900 mb-2">{test.title}</h3>
                        
                        {test.description && (
                          <p className="text-gray-500 text-sm mb-4 line-clamp-2">{test.description}</p>
                        )}

                        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                          <div className="flex items-center text-gray-500">
                            <Clock className="w-4 h-4 mr-2" />
                            {test.duration} mins
                          </div>
                          <div className="flex items-center text-gray-500">
                            <Target className="w-4 h-4 mr-2" />
                            {test.totalMarks} marks
                          </div>
                          <div className="flex items-center text-gray-500">
                            <FileText className="w-4 h-4 mr-2" />
                            {test.questions?.length || 0} Qs
                          </div>
                          <div className="flex items-center text-gray-500">
                            <Users className="w-4 h-4 mr-2" />
                            {test.participants}
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            test.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                            test.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {test.difficulty}
                          </span>
                          
                          <button
                            onClick={() => startTest(test.id)}
                            disabled={attempted}
                            className={`px-4 py-2 rounded-xl font-medium transition-all ${
                              attempted
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700'
                            }`}
                          >
                            {attempted ? 'Completed' : 'Start Test'}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  // Test Taking View
  if (view === 'test' && testData) {
    const question = testData.questions[currentQuestion];
    const answered = answers.filter((a) => a !== null).length;
    const marked = markedForReview.size;

    return (
      <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <div className="sticky top-0 z-40 bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-gray-900">{testData.title}</h2>
              <p className="text-sm text-gray-500">{testData.exam} Mock Test</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${
                timeLeft < 300 ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'
              }`}>
                <Timer className="w-5 h-5" />
                <span className="font-mono font-bold text-lg">{formatTime(timeLeft)}</span>
              </div>
              <button
                onClick={handleSubmitTest}
                disabled={loading}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Test'}
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
          {/* Main Question Area */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <span className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl font-medium">
                  Question {currentQuestion + 1} of {testData.questions.length}
                </span>
                <span className="text-gray-500">
                  Marks: {question.marks || 1}
                </span>
              </div>

              <h3 className="text-lg font-medium text-gray-900 mb-6">{question.text}</h3>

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
                        ? 'border-indigo-500 bg-indigo-50'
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

              <div className="flex items-center justify-between mt-8">
                <div className="flex space-x-3">
                  <button
                    onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                    disabled={currentQuestion === 0}
                    className="px-4 py-2 border border-gray-300 rounded-xl disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => {
                      const newAnswers = [...answers];
                      newAnswers[currentQuestion] = null;
                      setAnswers(newAnswers);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-xl text-gray-600"
                  >
                    Clear
                  </button>
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setMarkedForReview((prev) => {
                        const newSet = new Set(prev);
                        if (newSet.has(currentQuestion)) {
                          newSet.delete(currentQuestion);
                        } else {
                          newSet.add(currentQuestion);
                        }
                        return newSet;
                      });
                    }}
                    className={`px-4 py-2 rounded-xl border ${
                      markedForReview.has(currentQuestion)
                        ? 'bg-purple-50 border-purple-300 text-purple-700'
                        : 'border-gray-300'
                    }`}
                  >
                    {markedForReview.has(currentQuestion) ? 'Marked' : 'Mark for Review'}
                  </button>
                  <button
                    onClick={() => setCurrentQuestion(Math.min(testData.questions.length - 1, currentQuestion + 1))}
                    disabled={currentQuestion === testData.questions.length - 1}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Question Palette */}
          <div className="w-72 hidden lg:block">
            <div className="bg-white rounded-2xl shadow-lg p-4 sticky top-24">
              <h4 className="font-semibold mb-4">Question Palette</h4>
              
              <div className="flex flex-wrap gap-2 mb-6">
                {testData.questions.map((_, idx) => {
                  const status = getQuestionStatus(idx);
                  return (
                    <button
                      key={idx}
                      onClick={() => setCurrentQuestion(idx)}
                      className={`w-10 h-10 rounded-lg font-medium transition-all ${
                        currentQuestion === idx ? 'ring-2 ring-indigo-500' : ''
                      } ${
                        status === 'answered' ? 'bg-green-500 text-white' :
                        status === 'review' ? 'bg-purple-500 text-white' :
                        'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-500 rounded mr-2" />
                  <span>Answered ({answered})</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-purple-500 rounded mr-2" />
                  <span>Marked for Review ({marked})</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-gray-100 border rounded mr-2" />
                  <span>Not Answered ({testData.questions.length - answered})</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Result View
  if (view === 'result' && testResult) {
    const correct = testResult.results.filter((r) => r.isCorrect).length;
    const incorrect = testResult.results.filter((r) => !r.isCorrect && r.selectedAnswer !== -1).length;
    const unanswered = testResult.results.filter((r) => r.selectedAnswer === -1).length;

    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4">
          <button
            onClick={() => {
              setView('browse');
              setTestResult(null);
              setTestData(null);
            }}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Tests
          </button>

          {/* Score Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white mb-8"
          >
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">Test Completed!</h2>
              <p className="text-white/80">{testData?.title}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-5xl font-bold mb-2">{testResult.score}</div>
                <div className="text-white/70">out of {testResult.totalMarks}</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold mb-2">{testResult.percentage}%</div>
                <div className="text-white/70">Score</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold mb-2">#{testResult.rank}</div>
                <div className="text-white/70">All India Rank</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold mb-2">{testResult.percentile}%</div>
                <div className="text-white/70">Percentile</div>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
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
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Timer className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{formatTime(testResult.timeTaken)}</div>
                  <div className="text-sm text-gray-500">Time Taken</div>
                </div>
              </div>
            </div>
          </div>

          {/* Leaderboard */}
          {leaderboard.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <Trophy className="w-6 h-6 text-yellow-500 mr-2" />
                Top Performers
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-gray-500 text-sm border-b">
                      <th className="pb-3">Rank</th>
                      <th className="pb-3">Student</th>
                      <th className="pb-3">Score</th>
                      <th className="pb-3">Percentage</th>
                      <th className="pb-3">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.slice(0, 10).map((entry, idx) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="py-3">
                          {idx < 3 ? (
                            <Medal className={`w-6 h-6 ${
                              idx === 0 ? 'text-yellow-500' :
                              idx === 1 ? 'text-gray-400' : 'text-amber-600'
                            }`} />
                          ) : (
                            <span className="text-gray-600">#{entry.rank}</span>
                          )}
                        </td>
                        <td className="py-3 font-medium text-gray-900">{entry.name}</td>
                        <td className="py-3">{entry.score}/{entry.totalMarks}</td>
                        <td className="py-3">{entry.percentage}%</td>
                        <td className="py-3 text-gray-500">{formatTime(entry.timeTaken || 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Detailed Solutions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Detailed Solutions</h3>
            <div className="space-y-6">
              {testResult.results.map((result, idx) => (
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
