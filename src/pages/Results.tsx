import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ExternalLink, GraduationCap, Bell,
  Trophy, Medal, Brain, Target, Flame, Award,
  ChevronRight, CheckCircle, BarChart3,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';

interface Topper {
  _id: string;
  name: string;
  score: number;
  totalMarks: number;
  percentage: number;
  rank: number;
  percentile: number;
  exam?: string;
}

export default function Results() {
  const { token, testAttempts, quizAttempts, apiUrl } = useApp();
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<'my-results' | 'toppers' | 'boards'>('toppers');
  const [toppers, setToppers] = useState<Topper[]>([]);
  const [streakLeaders, setStreakLeaders] = useState<any[]>([]);
  const [selectedExam, setSelectedExam] = useState('All');

  const boards = [
    { name: 'CBSE', fullName: 'Central Board of Secondary Education', link: 'https://cbseresults.nic.in', color: 'bg-blue-500' },
    { name: 'Maharashtra', fullName: 'Maharashtra State Board (MSBSHSE)', link: 'https://mahresult.nic.in', color: 'bg-orange-500' },
    { name: 'ICSE', fullName: 'Council for Indian School Certificate', link: 'https://cisce.org', color: 'bg-purple-500' },
    { name: 'UP Board', fullName: 'Uttar Pradesh Board', link: 'https://upresults.nic.in', color: 'bg-green-500' },
    { name: 'Bihar Board', fullName: 'Bihar School Examination Board', link: 'https://biharboardonline.com', color: 'bg-red-500' },
    { name: 'Rajasthan', fullName: 'Board of Secondary Education, Rajasthan', link: 'https://rajeduboard.rajasthan.gov.in', color: 'bg-pink-500' },
  ];

  const competitiveExams = [
    { name: 'JEE Main', link: 'https://jeemain.nta.nic.in', status: 'Check Results', color: 'bg-indigo-500' },
    { name: 'JEE Advanced', link: 'https://jeeadv.ac.in', status: 'Check Results', color: 'bg-indigo-600' },
    { name: 'NEET UG', link: 'https://neet.nta.nic.in', status: 'Check Results', color: 'bg-green-600' },
    { name: 'MHT-CET', link: 'https://cetcell.mahacet.org', status: 'Check Results', color: 'bg-orange-600' },
  ];

  useEffect(() => {
    fetchToppers();
    fetchStreakLeaders();
  }, []);

  const fetchToppers = async () => {
    try {
      const res = await fetch(`${apiUrl}/results/toppers`);
      if (res.ok) {
        const data = await res.json();
        setToppers(data);
      }
    } catch {
      setToppers([
        { _id: '1', name: 'Rahul Sharma', score: 285, totalMarks: 300, percentage: 95, rank: 1, percentile: 99.9, exam: 'JEE' },
        { _id: '2', name: 'Priya Patel', score: 278, totalMarks: 300, percentage: 92.7, rank: 2, percentile: 99.5, exam: 'NEET' },
        { _id: '3', name: 'Arjun Kumar', score: 272, totalMarks: 300, percentage: 90.7, rank: 3, percentile: 99.2, exam: 'JEE' },
        { _id: '4', name: 'Sneha Gupta', score: 268, totalMarks: 300, percentage: 89.3, rank: 4, percentile: 98.8, exam: 'NEET' },
        { _id: '5', name: 'Vikram Singh', score: 265, totalMarks: 300, percentage: 88.3, rank: 5, percentile: 98.5, exam: 'MHT-CET' },
      ]);
    }
  };

  const fetchStreakLeaders = async () => {
    try {
      const res = await fetch(`${apiUrl}/dpp/streak-leaderboard`);
      if (res.ok) {
        const data = await res.json();
        setStreakLeaders(data.slice(0, 5));
      }
    } catch { /* ignore */ }
  };

  const myTestResults = testAttempts || [];
  const myQuizResults = quizAttempts || [];

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { color: 'bg-yellow-400 text-yellow-900', icon: '🥇' };
    if (rank === 2) return { color: 'bg-gray-300 text-gray-800', icon: '🥈' };
    if (rank === 3) return { color: 'bg-amber-600 text-white', icon: '🥉' };
    return { color: 'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-gray-300', icon: rank.toString() };
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-900' : 'bg-gray-50'}`}>
      {/* Hero Section - Teal/Cyan Theme */}
      <section className="bg-gradient-to-br from-teal-500 via-cyan-600 to-blue-600 py-16 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-300/20 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white mb-6">
              <Trophy className="w-5 h-5 text-yellow-300" />
              <span className="font-medium">Results & Achievements</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
              Results Portal
            </h1>
            <p className="text-lg text-cyan-100 max-w-2xl mx-auto">
              Check your test scores, see where you stand among lakhs of students, and access board exam results
            </p>
          </motion.div>
        </div>
      </section>

      {/* Tab Navigation */}
      <section className={`sticky top-16 z-30 shadow-sm border-b transition-colors ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 py-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab('toppers')}
              className={`px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all flex items-center space-x-2 ${
                activeTab === 'toppers'
                  ? 'bg-teal-600 text-white'
                  : isDark ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Trophy className="w-5 h-5" />
              <span>Platform Toppers</span>
            </button>
            {token && (
              <button
                onClick={() => setActiveTab('my-results')}
                className={`px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all flex items-center space-x-2 ${
                  activeTab === 'my-results'
                    ? 'bg-teal-600 text-white'
                    : isDark ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                <span>My Results</span>
              </button>
            )}
            <button
              onClick={() => setActiveTab('boards')}
              className={`px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all flex items-center space-x-2 ${
                activeTab === 'boards'
                  ? 'bg-teal-600 text-white'
                  : isDark ? 'text-gray-300 hover:bg-slate-700' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <GraduationCap className="w-5 h-5" />
              <span>Board Results</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Platform Toppers Tab */}
        {activeTab === 'toppers' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Top 3 Highlight */}
            <div className="grid md:grid-cols-3 gap-6">
              {toppers.slice(0, 3).map((topper, index) => {
                const badge = getRankBadge(index + 1);
                return (
                  <motion.div
                    key={topper._id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`relative rounded-2xl shadow-xl overflow-hidden ${
                      index === 0 ? 'md:-mt-4 md:scale-105 ring-4 ring-yellow-400/50' : ''
                    } ${isDark ? 'bg-slate-800' : 'bg-white'}`}
                  >
                    <div className={`h-2 ${index === 0 ? 'bg-yellow-400' : index === 1 ? 'bg-gray-400' : 'bg-amber-600'}`} />
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-12 h-12 ${badge.color} rounded-full flex items-center justify-center text-2xl font-bold`}>
                          {badge.icon}
                        </div>
                        {topper.exam && (
                          <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                            topper.exam === 'JEE' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' :
                            topper.exam === 'NEET' ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' :
                            'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300'
                          }`}>
                            {topper.exam}
                          </span>
                        )}
                      </div>
                      <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{topper.name}</h3>
                      <div className="mt-4 grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-3xl font-bold text-teal-500">{topper.percentage}%</p>
                          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Score</p>
                        </div>
                        <div>
                          <p className="text-3xl font-bold text-cyan-500">{topper.percentile?.toFixed(1)}%</p>
                          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Percentile</p>
                        </div>
                      </div>
                      <div className={`mt-4 pt-4 border-t flex items-center justify-between ${isDark ? 'border-slate-700' : ''}`}>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{topper.score}/{topper.totalMarks} marks</span>
                        <span className="text-sm font-medium text-teal-500">AIR #{topper.rank}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Full Leaderboard */}
            <div className={`rounded-2xl shadow-lg overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
              <div className={`p-6 border-b ${isDark ? 'bg-gradient-to-r from-teal-900/50 to-cyan-900/50 border-slate-700' : 'bg-gradient-to-r from-teal-50 to-cyan-50'}`}>
                <h2 className={`text-xl font-bold flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <Medal className="w-6 h-6 text-teal-500 mr-2" />
                  Test Series Leaderboard
                </h2>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Top performers across all mock tests</p>
              </div>
              
              {/* Filter */}
              <div className={`p-4 border-b flex space-x-2 ${isDark ? 'border-slate-700' : ''}`}>
                {['All', 'JEE', 'NEET', 'MHT-CET'].map((exam) => (
                  <button
                    key={exam}
                    onClick={() => setSelectedExam(exam)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedExam === exam
                        ? 'bg-teal-600 text-white'
                        : isDark ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {exam}
                  </button>
                ))}
              </div>

              <div className={`divide-y ${isDark ? 'divide-slate-700' : ''}`}>
                {toppers
                  .filter((t) => selectedExam === 'All' || t.exam === selectedExam)
                  .map((topper, index) => {
                    const badge = getRankBadge(index + 1);
                    return (
                      <div key={topper._id} className={`p-4 flex items-center justify-between ${isDark ? 'hover:bg-slate-700/50' : 'hover:bg-gray-50'}`}>
                        <div className="flex items-center space-x-4">
                          <div className={`w-10 h-10 ${badge.color} rounded-full flex items-center justify-center font-bold`}>
                            {index < 3 ? badge.icon : index + 1}
                          </div>
                          <div>
                            <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{topper.name}</h4>
                            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{topper.exam || 'Test Series'}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-6">
                          <div className="text-right">
                            <p className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{topper.score}/{topper.totalMarks}</p>
                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Score</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-teal-500">{topper.percentage}%</p>
                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Percentage</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-cyan-500">{topper.percentile?.toFixed(1)}%</p>
                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Percentile</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>

              <div className={`p-4 text-center ${isDark ? 'bg-slate-700/50' : 'bg-gray-50'}`}>
                <Link to="/test-series" className="text-teal-500 font-medium hover:text-teal-400 flex items-center justify-center space-x-1">
                  <span>Take a Test to See Your Rank</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* DPP Streak Leaders */}
            {streakLeaders.length > 0 && (
              <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-6 text-white">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <Flame className="w-6 h-6 mr-2" />
                  DPP Streak Champions
                </h2>
                <div className="grid md:grid-cols-5 gap-4">
                  {streakLeaders.map((leader, idx) => (
                    <div key={idx} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                      <div className="text-3xl font-bold">{leader.currentStreak}</div>
                      <div className="text-xs text-orange-100">days</div>
                      <div className="mt-2 font-medium truncate">{leader.name}</div>
                    </div>
                  ))}
                </div>
                <Link to="/dpp" className="mt-4 inline-flex items-center text-orange-100 hover:text-white">
                  <span>Build Your Streak</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            )}
          </motion.div>
        )}

        {/* My Results Tab */}
        {activeTab === 'my-results' && token && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Summary Cards */}
            <div className="grid md:grid-cols-4 gap-4">
              <div className={`rounded-xl p-5 shadow-md ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isDark ? 'bg-teal-900/50' : 'bg-teal-100'}`}>
                    <Brain className="w-6 h-6 text-teal-500" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{myTestResults.length}</p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Tests Taken</p>
                  </div>
                </div>
              </div>
              <div className={`rounded-xl p-5 shadow-md ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isDark ? 'bg-cyan-900/50' : 'bg-cyan-100'}`}>
                    <Trophy className="w-6 h-6 text-cyan-500" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{myQuizResults.length}</p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Quizzes Taken</p>
                  </div>
                </div>
              </div>
              <div className={`rounded-xl p-5 shadow-md ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isDark ? 'bg-green-900/50' : 'bg-green-100'}`}>
                    <Target className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {myTestResults.length > 0 
                        ? Math.round(myTestResults.reduce((s, t) => s + t.percentage, 0) / myTestResults.length)
                        : 0}%
                    </p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Avg Score</p>
                  </div>
                </div>
              </div>
              <div className={`rounded-xl p-5 shadow-md ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isDark ? 'bg-yellow-900/50' : 'bg-yellow-100'}`}>
                    <Medal className="w-6 h-6 text-yellow-500" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      #{myTestResults.length > 0 ? Math.min(...myTestResults.map(t => t.rank || 999)) : '-'}
                    </p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Best Rank</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Test Series Results */}
            <div className={`rounded-2xl shadow-lg overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
              <div className={`p-6 border-b ${isDark ? 'border-slate-700' : ''}`}>
                <h2 className={`text-xl font-bold flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <Brain className="w-6 h-6 text-teal-500 mr-2" />
                  My Test Series Results
                </h2>
              </div>
              {myTestResults.length > 0 ? (
                <div className={`divide-y ${isDark ? 'divide-slate-700' : ''}`}>
                  {myTestResults.map((attempt) => (
                    <div key={attempt.id} className={`p-4 ${isDark ? 'hover:bg-slate-700/50' : 'hover:bg-gray-50'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center">
                            <Brain className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Mock Test</h4>
                            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                              {new Date(attempt.completedAt).toLocaleDateString()} at {new Date(attempt.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <p className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{attempt.score}/{attempt.totalMarks}</p>
                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Score</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xl font-bold text-teal-500">{attempt.percentage}%</p>
                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Percentage</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xl font-bold text-cyan-500">#{attempt.rank}</p>
                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>AIR</p>
                          </div>
                          <div className="text-center">
                            <p className="text-xl font-bold text-green-500">{attempt.percentile?.toFixed(1)}%</p>
                            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Percentile</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center">
                  <Brain className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-slate-600' : 'text-gray-300'}`} />
                  <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>No Test Results Yet</h3>
                  <p className={`mb-6 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Take a mock test to see your All India Rank</p>
                  <Link to="/test-series" className="px-6 py-3 bg-teal-600 text-white rounded-xl font-medium hover:bg-teal-700 transition-colors">
                    Start Test Series
                  </Link>
                </div>
              )}
            </div>

            {/* Quiz Results */}
            <div className={`rounded-2xl shadow-lg overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
              <div className={`p-6 border-b ${isDark ? 'border-slate-700' : ''}`}>
                <h2 className={`text-xl font-bold flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <Trophy className="w-6 h-6 text-cyan-500 mr-2" />
                  My Quiz Results
                </h2>
              </div>
              {myQuizResults.length > 0 ? (
                <div className={`divide-y ${isDark ? 'divide-slate-700' : ''}`}>
                  {myQuizResults.map((quiz, idx) => (
                    <div key={idx} className={`p-4 flex items-center justify-between ${isDark ? 'hover:bg-slate-700/50' : 'hover:bg-gray-50'}`}>
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDark ? 'bg-cyan-900/50' : 'bg-cyan-100'}`}>
                          <Trophy className="w-5 h-5 text-cyan-500" />
                        </div>
                        <div>
                          <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Quiz #{quiz.quizId}</h4>
                          <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{new Date(quiz.completedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{quiz.score}/{quiz.totalMarks}</p>
                          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{quiz.percentage}%</p>
                        </div>
                        <CheckCircle className={`w-6 h-6 ${quiz.percentage >= 60 ? 'text-green-500' : 'text-red-500'}`} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center">
                  <Trophy className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-slate-600' : 'text-gray-300'}`} />
                  <h3 className={`text-xl font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>No Quiz Results Yet</h3>
                  <p className={`mb-6 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Take quizzes to test your knowledge</p>
                  <Link to="/quiz" className="px-6 py-3 bg-cyan-600 text-white rounded-xl font-medium hover:bg-cyan-700 transition-colors">
                    Start Quiz
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Board Results Tab */}
        {activeTab === 'boards' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Competitive Exams */}
            <div>
              <h2 className={`text-2xl font-bold mb-6 flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <Award className="w-6 h-6 text-teal-500 mr-2" />
                Competitive Exam Results
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {competitiveExams.map((exam, index) => (
                  <motion.a
                    key={exam.name}
                    href={exam.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`rounded-2xl p-6 shadow-md hover:shadow-xl transition-all group ${isDark ? 'bg-slate-800' : 'bg-white'}`}
                  >
                    <div className={`w-12 h-12 ${exam.color} rounded-xl flex items-center justify-center mb-4`}>
                      <GraduationCap className="w-6 h-6 text-white" />
                    </div>
                    <h3 className={`text-lg font-bold group-hover:text-teal-500 transition-colors ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {exam.name}
                    </h3>
                    <div className="mt-3 flex items-center justify-between">
                      <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{exam.status}</span>
                      <ExternalLink className={`w-4 h-4 group-hover:text-teal-500 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Board Exam Results */}
            <div>
              <h2 className={`text-2xl font-bold mb-6 flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <GraduationCap className="w-6 h-6 text-cyan-500 mr-2" />
                Board Exam Results
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {boards.map((board, index) => (
                  <motion.a
                    key={board.name}
                    href={board.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`rounded-2xl p-6 shadow-md hover:shadow-xl transition-all group ${isDark ? 'bg-slate-800' : 'bg-white'}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className={`w-12 h-12 ${board.color} rounded-xl flex items-center justify-center`}>
                        <GraduationCap className="w-6 h-6 text-white" />
                      </div>
                      <ExternalLink className={`w-5 h-5 group-hover:text-teal-500 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                    </div>
                    <h3 className={`text-lg font-bold mt-4 group-hover:text-teal-500 transition-colors ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {board.name}
                    </h3>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{board.fullName}</p>
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Result Notification */}
            <div className="bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl p-8 text-white">
              <div className="grid lg:grid-cols-2 gap-8 items-center">
                <div>
                  <Bell className="w-12 h-12 mb-4" />
                  <h3 className="text-2xl font-bold mb-2">Get Result Alerts</h3>
                  <p className="text-teal-100 mb-4">
                    Subscribe to get notified instantly when board and competitive exam results are announced
                  </p>
                </div>
                <div className="space-y-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className={`w-full px-4 py-3 rounded-xl ${isDark ? 'bg-slate-800 text-white placeholder-gray-400' : 'text-gray-900'}`}
                  />
                  <input
                    type="tel"
                    placeholder="Enter your phone number"
                    className={`w-full px-4 py-3 rounded-xl ${isDark ? 'bg-slate-800 text-white placeholder-gray-400' : 'text-gray-900'}`}
                  />
                  <button className="w-full py-3 bg-white text-teal-600 font-bold rounded-xl hover:shadow-lg transition-all">
                    Subscribe for Alerts
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* CTA Section */}
      <section className={`py-16 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-teal-500 to-cyan-600 rounded-2xl p-8 lg:p-12 text-center text-white">
            <h2 className="text-3xl font-bold mb-4">
              Ready to See Your Name Here?
            </h2>
            <p className="text-teal-100 mb-8 max-w-xl mx-auto">
              Take our mock tests with All India Ranking and compete with lakhs of students across the country
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/test-series"
                className="px-8 py-4 bg-white text-teal-600 font-bold rounded-xl hover:shadow-lg transition-all"
              >
                Start Test Series
              </Link>
              <Link
                to="/dpp"
                className="px-8 py-4 bg-teal-400/30 backdrop-blur-sm text-white border-2 border-white/30 font-bold rounded-xl hover:bg-teal-400/50 transition-all"
              >
                Daily Practice
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
