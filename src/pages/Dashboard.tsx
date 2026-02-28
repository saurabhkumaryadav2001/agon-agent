import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, 
  ShoppingBag, 
  Trophy, 
  MessageSquare,
  Settings,
  LogOut,
  ChevronRight,
  Edit3,
  Lock,
  Mail,
  Phone,
  Calendar,
  Brain,
  Flame,
  Video,
  Target,
  Medal,
  TrendingUp,
  Award,
  CheckCircle,
  AlertCircle,
  Save,
  Eye,
  EyeOff,
  Tag,
  DollarSign,
  Clock,
  Package,
  Image,
  CreditCard,
  Upload,
  Shield,
  Wallet,
  QrCode,
  Banknote,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { 
    user, courses, orders, quizAttempts, forumPosts, logout, enrolledCourses,
    testAttempts, userStreak, liveClasses, token, setUser, apiUrl
  } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'test-series' | 'dpp' | 'orders' | 'quizzes' | 'forum' | 'listings' | 'settings'>('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // My Listings state
  const [myListings, setMyListings] = useState<any[]>([]);
  const [listingsFilter, setListingsFilter] = useState('all');
  const [earningsSummary, setEarningsSummary] = useState({ 
    totalSold: 0, totalEarnings: 0, pendingPayments: 0, completedPayments: 0,
    pendingDelivery: 0, estimatedPendingEarnings: 0
  });
  const [listingsLoading, setListingsLoading] = useState(false);

  // Seller Activation
  const [showActivationForm, setShowActivationForm] = useState(false);
  const [activationLoading, setActivationLoading] = useState(false);
  const [sellerStatus, setSellerStatus] = useState<any>(null);
  const [financialForm, setFinancialForm] = useState({
    upiId: '', bankAccountNo: '', ifscCode: '', accountHolderName: '', preferredMethod: 'upi'
  });
  const [qrCodeFile, setQrCodeFile] = useState<File | null>(null);
  const [qrPreview, setQrPreview] = useState<string>('');

  // Profile form state
  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const API_URL = apiUrl || import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

  const fetchMyListings = async (status?: string) => {
    setListingsLoading(true);
    try {
      const s = status || listingsFilter;
      const res = await fetch(`${API_URL}/books/my-listings?status=${s}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMyListings(data.listings || []);
        setEarningsSummary(data.summary || { totalSold: 0, totalEarnings: 0, pendingPayments: 0, completedPayments: 0 });
      }
    } catch { /* ignore */ }
    setListingsLoading(false);
  };

  // Fetch seller status
  const fetchSellerStatus = async () => {
    try {
      const res = await fetch(`${API_URL}/users/seller-status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSellerStatus(data);
      }
    } catch { /* ignore */ }
  };

  // Save financial details
  const handleSaveFinancialDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setActivationLoading(true);
    try {
      const formData = new FormData();
      formData.append('upiId', financialForm.upiId);
      formData.append('bankAccountNo', financialForm.bankAccountNo);
      formData.append('ifscCode', financialForm.ifscCode);
      formData.append('accountHolderName', financialForm.accountHolderName);
      formData.append('preferredMethod', financialForm.preferredMethod);
      if (qrCodeFile) formData.append('qrCode', qrCodeFile);

      const res = await fetch(`${API_URL}/users/financial-details`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Selling activated! You can now list books for sale.');
        setShowActivationForm(false);
        fetchSellerStatus();
        if (user) setUser({ ...user, sellerActivated: true } as any);
      } else {
        showToast(data.error || 'Failed to save details', 'error');
      }
    } catch { showToast('Server error', 'error'); }
    setActivationLoading(false);
  };

  // Handle QR code file selection
  const handleQrCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('QR code image must be less than 2MB', 'error');
        return;
      }
      setQrCodeFile(file);
      setQrPreview(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    if (activeTab === 'listings' && token) {
      fetchMyListings();
      fetchSellerStatus();
    }
  }, [activeTab, token]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: profileForm.name, phone: profileForm.phone }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUser({ ...user!, name: updated.name, phone: updated.phone } as any);
        setIsEditing(false);
        showToast('Profile updated successfully!');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to update profile', 'error');
      }
    } catch { showToast('Server error. Try again.', 'error'); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('Passwords do not match', 'error'); return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error'); return;
    }
    try {
      const res = await fetch(`${API_URL}/auth/change-password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword }),
      });
      if (res.ok) {
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        showToast('Password changed successfully!');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to change password', 'error');
      }
    } catch { showToast('Server error. Try again.', 'error'); }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Please login to view your dashboard</p>
      </div>
    );
  }

  const myCourses = courses.filter(c => enrolledCourses.includes(c.id));
  const myOrders = orders;
  const myQuizzes = quizAttempts;
  const myForumActivity = forumPosts.slice(0, 3);
  const myTestAttempts = testAttempts || [];
  const upcomingClasses = liveClasses.filter(lc => new Date(lc.scheduledTime) > new Date()).slice(0, 3);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'courses', label: 'My Courses', icon: BookOpen },
    { id: 'test-series', label: 'Test Series', icon: Brain },
    { id: 'dpp', label: 'Daily Practice', icon: Flame },
    { id: 'orders', label: 'My Orders', icon: ShoppingBag },
    { id: 'listings', label: 'My Listings', icon: Tag },
    { id: 'quizzes', label: 'My Quizzes', icon: Trophy },
    { id: 'forum', label: 'Forum Activity', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className={`fixed top-6 left-1/2 z-[100] px-6 py-3 rounded-xl shadow-lg text-white font-medium flex items-center gap-2 ${
              toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <section className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-6 mb-6 md:mb-0">
              <div className="relative">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-3xl font-bold text-emerald-600">
                  {user.name.charAt(0)}
                </div>
              </div>
              <div className="text-white">
                <h1 className="text-3xl font-bold">{user.name}</h1>
                <p className="text-emerald-100">{user.email}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <span className="text-emerald-200">Joined {new Date(user.joinedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={logout}
                className="px-6 py-3 bg-white/20 text-white font-semibold rounded-xl hover:bg-white/30 transition-all flex items-center space-x-2"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`w-full flex items-center space-x-3 px-6 py-4 text-left transition-all ${
                      activeTab === tab.id
                        ? 'bg-emerald-50 text-emerald-600 border-r-4 border-emerald-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Quick Stats */}
              <div className="mt-6 bg-white rounded-2xl shadow-md p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Quick Stats</h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Courses Enrolled</span>
                    <span className="font-semibold">{myCourses.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Tests Taken</span>
                    <span className="font-semibold">{myTestAttempts.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">DPP Streak</span>
                    <span className="font-semibold flex items-center">
                      <Flame className="w-4 h-4 text-orange-500 mr-1" />
                      {userStreak?.currentStreak || 0} days
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Quizzes Taken</span>
                    <span className="font-semibold">{myQuizzes.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Orders Placed</span>
                    <span className="font-semibold">{myOrders.length}</span>
                  </div>
                </div>
              </div>

              {/* Streak Card */}
              {userStreak && userStreak.currentStreak > 0 && (
                <div className="mt-6 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl shadow-md p-6 text-white">
                  <div className="flex items-center space-x-3 mb-3">
                    <Flame className="w-8 h-8" />
                    <div>
                      <p className="text-2xl font-bold">{userStreak.currentStreak} Day Streak!</p>
                      <p className="text-orange-100 text-sm">Best: {userStreak.longestStreak} days</p>
                    </div>
                  </div>
                  <Link to="/dpp" className="block text-center mt-3 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors text-sm font-medium">
                    Continue Practicing
                  </Link>
                </div>
              )}
            </div>

            {/* Content Area */}
            <div className="lg:col-span-3">
              {activeTab === 'overview' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <h2 className="text-2xl font-bold text-gray-900">Welcome back, {user.name.split(' ')[0]}!</h2>
                  
                  {/* Quick Actions */}
                  <div className="grid md:grid-cols-4 gap-4">
                    <Link to="/live-classes" className="bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow group">
                      <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Video className="w-6 h-6 text-red-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900">Live Classes</h3>
                      <p className="text-sm text-gray-500">Join live sessions</p>
                    </Link>
                    <Link to="/test-series" className="bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow group">
                      <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Brain className="w-6 h-6 text-indigo-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900">Test Series</h3>
                      <p className="text-sm text-gray-500">Take mock tests</p>
                    </Link>
                    <Link to="/dpp" className="bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow group">
                      <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Flame className="w-6 h-6 text-orange-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900">Daily Practice</h3>
                      <p className="text-sm text-gray-500">Build your streak</p>
                    </Link>
                    <Link to="/forum" className="bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow group">
                      <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <MessageSquare className="w-6 h-6 text-purple-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900">Ask Doubts</h3>
                      <p className="text-sm text-gray-500">Get AI answers</p>
                    </Link>
                  </div>

                  {/* Upcoming Live Classes */}
                  {upcomingClasses.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-md p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-900 flex items-center">
                          <Video className="w-5 h-5 text-red-500 mr-2" />
                          Upcoming Live Classes
                        </h3>
                        <Link to="/live-classes" className="text-sm text-emerald-600 font-medium">View All</Link>
                      </div>
                      <div className="space-y-3">
                        {upcomingClasses.map((lc) => (
                          <div key={lc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                            <div>
                              <h4 className="font-medium text-gray-900">{lc.title}</h4>
                              <p className="text-sm text-gray-500">{lc.instructor} - {lc.subject}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-900">
                                {new Date(lc.scheduledTime).toLocaleDateString()}
                              </p>
                              <p className="text-xs text-gray-500">
                                {new Date(lc.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recent Test Performance */}
                  {myTestAttempts.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-md p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-900 flex items-center">
                          <Brain className="w-5 h-5 text-indigo-500 mr-2" />
                          Recent Test Performance
                        </h3>
                        <Link to="/test-series" className="text-sm text-emerald-600 font-medium">Take More Tests</Link>
                      </div>
                      <div className="grid md:grid-cols-3 gap-4">
                        {myTestAttempts.slice(0, 3).map((attempt) => (
                          <div key={attempt.id} className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-2xl font-bold text-indigo-600">{attempt.percentage}%</span>
                              <Medal className="w-6 h-6 text-indigo-400" />
                            </div>
                            <p className="text-sm text-gray-600">Rank: #{attempt.rank}</p>
                            <p className="text-xs text-gray-500">Percentile: {attempt.percentile?.toFixed(1)}%</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'courses' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>
                    <Link to="/courses" className="text-emerald-600 font-medium flex items-center space-x-1">
                      <span>Browse More</span>
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                  {myCourses.length > 0 ? (
                    <div className="space-y-4">
                      {myCourses.map((course) => (
                        <div key={course.id} className="bg-white rounded-2xl p-6 shadow-md">
                          <div className="flex items-start space-x-4">
                            <img src={course.image} alt={course.title} className="w-24 h-24 rounded-xl object-cover" />
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900">{course.title}</h3>
                              <p className="text-sm text-gray-500">{course.instructor}</p>
                              <div className="mt-3">
                                <div className="flex justify-between text-sm mb-1">
                                  <span className="text-gray-500">Progress</span>
                                  <span className="font-medium">{course.progress || 0}%</span>
                                </div>
                                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-emerald-500 rounded-full"
                                    style={{ width: `${course.progress || 0}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                            <button onClick={() => navigate('/courses')} className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg font-medium hover:bg-emerald-200 transition-colors">
                              Continue
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-md">
                      <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">No courses yet</h3>
                      <p className="text-gray-500 mb-6">Start your learning journey today</p>
                      <Link to="/courses" className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium">
                        Explore Courses
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'test-series' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Test Series History</h2>
                    <Link to="/test-series" className="text-emerald-600 font-medium flex items-center space-x-1">
                      <span>Take New Test</span>
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>

                  {/* Stats Summary */}
                  {myTestAttempts.length > 0 && (
                    <div className="grid md:grid-cols-4 gap-4">
                      <div className="bg-white rounded-xl p-4 shadow-md">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                            <Target className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-gray-900">{myTestAttempts.length}</p>
                            <p className="text-xs text-gray-500">Tests Taken</p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-4 shadow-md">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-gray-900">
                              {Math.round(myTestAttempts.reduce((sum, a) => sum + a.percentage, 0) / myTestAttempts.length)}%
                            </p>
                            <p className="text-xs text-gray-500">Avg Score</p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-4 shadow-md">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                            <Medal className="w-5 h-5 text-yellow-600" />
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-gray-900">
                              #{Math.min(...myTestAttempts.map(a => a.rank || 999))}
                            </p>
                            <p className="text-xs text-gray-500">Best Rank</p>
                          </div>
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-4 shadow-md">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Award className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-gray-900">
                              {Math.max(...myTestAttempts.map(a => a.percentile || 0)).toFixed(0)}%
                            </p>
                            <p className="text-xs text-gray-500">Best Percentile</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {myTestAttempts.length > 0 ? (
                    <div className="space-y-4">
                      {myTestAttempts.map((attempt) => (
                        <div key={attempt.id} className="bg-white rounded-2xl p-6 shadow-md">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                                <Brain className="w-7 h-7 text-white" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-gray-900">Test Attempt</h3>
                                <p className="text-sm text-gray-500">
                                  {new Date(attempt.completedAt).toLocaleDateString()} at {new Date(attempt.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-3xl font-bold text-indigo-600">{attempt.score}/{attempt.totalMarks}</p>
                              <p className="text-sm text-gray-500">{attempt.percentage}%</p>
                            </div>
                          </div>
                          <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-4">
                            <div className="text-center">
                              <p className="text-lg font-semibold text-gray-900">#{attempt.rank}</p>
                              <p className="text-xs text-gray-500">All India Rank</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-semibold text-gray-900">{attempt.percentile?.toFixed(1)}%</p>
                              <p className="text-xs text-gray-500">Percentile</p>
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-semibold text-gray-900">{Math.floor((attempt.timeTaken || 0) / 60)}m</p>
                              <p className="text-xs text-gray-500">Time Taken</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-md">
                      <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">No tests taken yet</h3>
                      <p className="text-gray-500 mb-6">Take mock tests and compete with students across India</p>
                      <Link to="/test-series" className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-medium">
                        Start Test Series
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'dpp' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Daily Practice Progress</h2>
                    <Link to="/dpp" className="text-emerald-600 font-medium flex items-center space-x-1">
                      <span>Practice Today</span>
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>

                  {/* Streak Card */}
                  <div className="bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 rounded-2xl p-8 text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="relative">
                          <Flame className="w-16 h-16 text-yellow-300" />
                          {userStreak && userStreak.currentStreak > 0 && (
                            <div className="absolute -top-1 -right-1 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-sm font-bold text-orange-900">
                              {userStreak.currentStreak}
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="text-3xl font-bold">{userStreak?.currentStreak || 0} Day Streak</h3>
                          <p className="text-orange-100">Keep it going! Practice daily to maintain your streak.</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-4xl font-bold">{userStreak?.longestStreak || 0}</div>
                        <div className="text-orange-100 text-sm">Best Streak</div>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-xl p-5 shadow-md">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                          <Flame className="w-6 h-6 text-orange-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-gray-900">{userStreak?.currentStreak || 0}</p>
                          <p className="text-sm text-gray-500">Current Streak</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-5 shadow-md">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                          <Trophy className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-gray-900">{userStreak?.longestStreak || 0}</p>
                          <p className="text-sm text-gray-500">Longest Streak</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-5 shadow-md">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                          <Target className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-gray-900">{userStreak?.totalCompleted || 0}</p>
                          <p className="text-sm text-gray-500">Total Completed</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="bg-white rounded-2xl p-8 shadow-md text-center">
                    <Flame className="w-16 h-16 text-orange-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Ready for Today's Practice?</h3>
                    <p className="text-gray-500 mb-6">Complete today's DPP to continue your streak!</p>
                    <Link to="/dpp" className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium hover:shadow-lg transition-all">
                      <Flame className="w-5 h-5 mr-2" />
                      Start Today's DPP
                    </Link>
                  </div>
                </motion.div>
              )}

              {activeTab === 'orders' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <h2 className="text-2xl font-bold text-gray-900">My Orders</h2>
                  {myOrders.length > 0 ? (
                    <div className="space-y-4">
                      {myOrders.map((order) => (
                        <div key={order.id} className="bg-white rounded-2xl p-6 shadow-md">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <p className="text-sm text-gray-500">Order #{order.id}</p>
                              <p className="text-sm text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                              order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                          <div className="space-y-2">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between py-2 border-t">
                                <span className="text-gray-700">{item.title}</span>
                                <span className="font-medium">₹{item.price} x {item.quantity}</span>
                              </div>
                            ))}
                          </div>
                          <div className="flex justify-between pt-4 border-t mt-4">
                            <span className="font-semibold">Total</span>
                            <span className="font-bold text-lg">₹{order.total}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-md">
                      <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h3>
                      <p className="text-gray-500 mb-6">Browse our store for great deals on books</p>
                      <Link to="/store" className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium">
                        Visit Store
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}

              {/* ===== MY LISTINGS ===== */}
              {activeTab === 'listings' && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                  
                  {/* Seller Activation Card - Show if not activated */}
                  {!user?.sellerActivated && !sellerStatus?.sellerActivated && !showActivationForm && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-2xl p-8 text-center"
                    >
                      <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg">
                        <Wallet className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">Activate Selling</h3>
                      <p className="text-gray-600 mb-2 max-w-lg mx-auto">
                        To start selling books and earning money, you need to provide your financial details so we can send you payouts.
                      </p>
                      <div className="flex items-center justify-center gap-6 text-sm text-gray-500 mb-6">
                        <span className="flex items-center gap-1"><Shield className="w-4 h-4 text-emerald-500" /> Secure & Private</span>
                        <span className="flex items-center gap-1"><CreditCard className="w-4 h-4 text-emerald-500" /> Fast Payouts</span>
                        <span className="flex items-center gap-1"><DollarSign className="w-4 h-4 text-emerald-500" /> 75% Earnings</span>
                      </div>
                      <button
                        onClick={() => setShowActivationForm(true)}
                        className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all text-lg"
                      >
                        Activate Selling Now
                      </button>
                    </motion.div>
                  )}

                  {/* Activation Form */}
                  <AnimatePresence>
                    {showActivationForm && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-white rounded-2xl shadow-lg border overflow-hidden"
                      >
                        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-4">
                          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Wallet className="w-5 h-5" /> Financial Details
                          </h3>
                          <p className="text-emerald-100 text-sm">Provide your payment details to receive seller earnings</p>
                        </div>
                        
                        <form onSubmit={handleSaveFinancialDetails} className="p-6 space-y-5">
                          {/* Preferred Method */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Payment Method</label>
                            <div className="flex gap-3">
                              <button type="button"
                                onClick={() => setFinancialForm({ ...financialForm, preferredMethod: 'upi' })}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-medium transition-all ${
                                  financialForm.preferredMethod === 'upi' 
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                                }`}
                              >
                                <QrCode className="w-5 h-5" /> UPI
                              </button>
                              <button type="button"
                                onClick={() => setFinancialForm({ ...financialForm, preferredMethod: 'bank' })}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-medium transition-all ${
                                  financialForm.preferredMethod === 'bank' 
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                                }`}
                              >
                                <Banknote className="w-5 h-5" /> Bank Transfer
                              </button>
                            </div>
                          </div>

                          {/* UPI Section */}
                          <div className={`space-y-4 p-4 rounded-xl ${financialForm.preferredMethod === 'upi' ? 'bg-emerald-50 border border-emerald-200' : 'bg-gray-50 border border-gray-200'}`}>
                            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                              <QrCode className="w-4 h-4" /> UPI Details
                              {financialForm.preferredMethod === 'upi' && <span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded-full">Primary</span>}
                            </h4>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID *</label>
                              <input
                                type="text" placeholder="e.g., name@upi or 9876543210@paytm"
                                value={financialForm.upiId}
                                onChange={(e) => setFinancialForm({ ...financialForm, upiId: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                required={financialForm.preferredMethod === 'upi'}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Upload QR Code (optional)</label>
                              <div className="flex items-center gap-4">
                                <label className="flex items-center gap-2 px-4 py-3 bg-white border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                                  <Upload className="w-4 h-4 text-gray-500" />
                                  <span className="text-sm text-gray-600">{qrCodeFile ? qrCodeFile.name : 'Choose file'}</span>
                                  <input type="file" accept="image/*" onChange={handleQrCodeChange} className="hidden" />
                                </label>
                                {qrPreview && (
                                  <img src={qrPreview} alt="QR Preview" className="w-16 h-16 object-cover rounded-lg border" />
                                )}
                              </div>
                              <p className="text-xs text-gray-400 mt-1">Max 2MB. JPG/PNG format.</p>
                            </div>
                          </div>

                          {/* Bank Section */}
                          <div className={`space-y-4 p-4 rounded-xl ${financialForm.preferredMethod === 'bank' ? 'bg-emerald-50 border border-emerald-200' : 'bg-gray-50 border border-gray-200'}`}>
                            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                              <Banknote className="w-4 h-4" /> Bank Details
                              {financialForm.preferredMethod === 'bank' && <span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded-full">Primary</span>}
                            </h4>
                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Account Holder Name {financialForm.preferredMethod === 'bank' && '*'}</label>
                                <input
                                  type="text" placeholder="Full name as per bank"
                                  value={financialForm.accountHolderName}
                                  onChange={(e) => setFinancialForm({ ...financialForm, accountHolderName: e.target.value })}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                  required={financialForm.preferredMethod === 'bank'}
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Bank Account Number {financialForm.preferredMethod === 'bank' && '*'}</label>
                                <input
                                  type="text" placeholder="e.g., 1234567890123"
                                  value={financialForm.bankAccountNo}
                                  onChange={(e) => setFinancialForm({ ...financialForm, bankAccountNo: e.target.value })}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                  required={financialForm.preferredMethod === 'bank'}
                                />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">IFSC Code {financialForm.preferredMethod === 'bank' && '*'}</label>
                                <input
                                  type="text" placeholder="e.g., SBIN0001234"
                                  value={financialForm.ifscCode}
                                  onChange={(e) => setFinancialForm({ ...financialForm, ifscCode: e.target.value.toUpperCase() })}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                  required={financialForm.preferredMethod === 'bank'}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-3 pt-2">
                            <button type="submit" disabled={activationLoading}
                              className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                              {activationLoading ? (
                                <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                              ) : (
                                <><CheckCircle className="w-5 h-5" /> Activate Selling</>
                              )}
                            </button>
                            <button type="button" onClick={() => setShowActivationForm(false)}
                              className="px-6 py-3 bg-gray-100 text-gray-600 font-medium rounded-xl hover:bg-gray-200 transition-all"
                            >
                              Cancel
                            </button>
                          </div>

                          <p className="text-xs text-gray-400 text-center">
                            <Shield className="w-3 h-3 inline mr-1" />
                            Your financial details are securely stored and only visible to admins for payouts.
                          </p>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Activated Status Banner */}
                  {(user?.sellerActivated || sellerStatus?.sellerActivated) && !showActivationForm && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-700">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-medium text-sm">Selling Activated</span>
                        {sellerStatus?.financialDetails && (
                          <span className="text-emerald-600 text-xs">
                            ({sellerStatus.financialDetails.preferredMethod === 'upi' ? 'UPI' : 'Bank'}: {
                              sellerStatus.financialDetails.preferredMethod === 'upi' 
                                ? sellerStatus.financialDetails.upiId 
                                : sellerStatus.financialDetails.bankAccountNo
                            })
                          </span>
                        )}
                      </div>
                      <button onClick={() => setShowActivationForm(true)} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1">
                        <Edit3 className="w-3 h-3" /> Update Details
                      </button>
                    </div>
                  )}

                  {/* Earnings Summary */}
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white">
                    <h3 className="text-lg font-semibold mb-4">Seller Earnings</h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <div className="bg-white/10 rounded-xl p-4">
                        <p className="text-emerald-100 text-sm">Books Sold</p>
                        <p className="text-2xl font-bold">{earningsSummary.totalSold}</p>
                      </div>
                      <div className="bg-white/10 rounded-xl p-4">
                        <p className="text-emerald-100 text-sm">Total Earnings</p>
                        <p className="text-2xl font-bold">₹{earningsSummary.totalEarnings.toLocaleString()}</p>
                      </div>
                      <div className="bg-white/10 rounded-xl p-4 relative">
                        <p className="text-emerald-100 text-sm">Awaiting Delivery</p>
                        <p className="text-2xl font-bold">₹{(earningsSummary.estimatedPendingEarnings || 0).toLocaleString()}</p>
                        {earningsSummary.pendingDelivery > 0 && (
                          <span className="absolute top-2 right-2 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                            {earningsSummary.pendingDelivery}
                          </span>
                        )}
                      </div>
                      <div className="bg-white/10 rounded-xl p-4">
                        <p className="text-emerald-100 text-sm">Pending Payout</p>
                        <p className="text-2xl font-bold">₹{earningsSummary.pendingPayments.toLocaleString()}</p>
                      </div>
                      <div className="bg-white/10 rounded-xl p-4">
                        <p className="text-emerald-100 text-sm">Received</p>
                        <p className="text-2xl font-bold">₹{earningsSummary.completedPayments.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>

                  {/* Filter & Sell Button */}
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2 flex-wrap">
                      {['all', 'pending', 'approved', 'pending_delivery', 'sold', 'rejected'].map(f => (
                        <button key={f} onClick={() => { setListingsFilter(f); fetchMyListings(f); }}
                          className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
                            listingsFilter === f ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border'
                          }`}>
                          {f === 'all' ? 'All' : 
                           f === 'approved' ? 'Active' : 
                           f === 'pending' ? 'Under Review' : 
                           f === 'pending_delivery' ? 'Purchased' :
                           f}
                          {f === 'pending_delivery' && earningsSummary.pendingDelivery > 0 && (
                            <span className="ml-1.5 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                              {earningsSummary.pendingDelivery}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <Link to="/store" className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all">
                      + Sell a Book
                    </Link>
                  </div>

                  {/* Listings */}
                  {listingsLoading ? (
                    <div className="text-center py-12">
                      <div className="w-8 h-8 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-3"></div>
                      <p className="text-gray-500">Loading listings...</p>
                    </div>
                  ) : myListings.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl">
                      <Tag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <h3 className="text-lg font-semibold text-gray-700 mb-2">No Listings Yet</h3>
                      <p className="text-gray-500 mb-4">Start selling your books and earn money!</p>
                      <Link to="/store" className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium inline-block hover:bg-emerald-700 transition-all">
                        Sell a Book
                      </Link>
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                      {myListings.map((book: any) => (
                        <div key={book._id} className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
                          <div className="flex gap-4">
                            {/* Image */}
                            <div className="w-20 h-28 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                              {book.images?.front || book.image ? (
                                <img src={`${API_URL.replace('/api', '')}${book.images?.front || book.image}`}
                                  alt={book.title} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center"><Image className="w-6 h-6 text-gray-300" /></div>
                              )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <h4 className="font-semibold text-gray-900 truncate">{book.title}</h4>
                                  <p className="text-sm text-gray-500">{book.author}</p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0 ${
                                  book.saleStatus === 'pending' || book.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                  book.saleStatus === 'pending_delivery' ? 'bg-orange-100 text-orange-700' :
                                  book.saleStatus === 'approved' || book.status === 'approved' ? 'bg-green-100 text-green-700' :
                                  book.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                  book.saleStatus === 'sold' || book.status === 'sold' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                                }`}>
                                  {book.saleStatus === 'pending' || book.status === 'pending' ? 'Under Review' :
                                   book.saleStatus === 'pending_delivery' ? '📦 Purchased' :
                                   book.saleStatus === 'approved' || book.status === 'approved' ? 'Active' :
                                   book.status === 'rejected' ? 'Rejected' :
                                   book.saleStatus === 'sold' || book.status === 'sold' ? 'Sold' : book.status}
                                </span>
                              </div>

                              <div className="flex items-center gap-4 mt-2 text-sm">
                                <span className="text-gray-500">Listing: <strong className="text-gray-900">₹{book.price}</strong></span>
                                {book.saleStatus === 'sold' || book.saleStatus === 'pending_delivery' || book.status === 'sold' || book.status === 'approved' ? (
                                  <span className="text-emerald-600 font-medium">Earnings: ₹{book.sellerEarnings || Math.round(book.price * 0.75)}</span>
                                ) : null}
                              </div>

                              {/* Status-specific info */}
                              {(book.saleStatus === 'pending' || book.status === 'pending') && !book.saleStatus?.includes('delivery') && (
                                <div className="flex items-center gap-1.5 mt-2 text-xs text-yellow-600">
                                  <Clock className="w-3.5 h-3.5" />
                                  Submitted {book.submittedAt ? new Date(book.submittedAt).toLocaleDateString() : ''} - awaiting review
                                </div>
                              )}
                              {book.saleStatus === 'approved' && (
                                <div className="flex items-center gap-1.5 mt-2 text-xs text-green-600">
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  Listed in store {book.approvedAt ? `since ${new Date(book.approvedAt).toLocaleDateString()}` : ''}
                                </div>
                              )}
                              {book.saleStatus === 'pending_delivery' && (
                                <div className="mt-2 bg-orange-50 rounded-lg p-2.5 text-xs text-orange-700">
                                  <div className="flex items-center gap-1.5 font-medium">
                                    <Package className="w-3.5 h-3.5" />
                                    Purchased - Awaiting Delivery
                                  </div>
                                  <p className="mt-1 text-orange-600">Earnings will be credited once the buyer receives the book</p>
                                </div>
                              )}
                              {book.status === 'rejected' && book.rejectionReason && (
                                <div className="mt-2 bg-red-50 rounded-lg p-2.5 text-xs text-red-700">
                                  <strong>Reason:</strong> {book.rejectionReason}
                                </div>
                              )}
                              {book.saleStatus === 'sold' && (
                                <div className="mt-2 text-xs space-y-2">
                                  <div className="flex items-center gap-3">
                                    <span className="text-blue-600 flex items-center gap-1">
                                      <Package className="w-3.5 h-3.5" />
                                      Sold {book.soldAt ? new Date(book.soldAt).toLocaleDateString() : ''}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded-full font-medium ${
                                      book.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                      {book.paymentStatus === 'paid' ? 'Payment Received' : 'Payment Pending'}
                                    </span>
                                  </div>
                                  {book.paymentStatus === 'paid' && (
                                    <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                                      <div className="flex items-center gap-1.5 text-green-700 font-medium mb-1.5">
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        Payment Details
                                      </div>
                                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                                        {book.transactionId && (
                                          <>
                                            <span className="text-gray-500">Transaction ID</span>
                                            <span className="font-mono font-medium text-gray-700">{book.transactionId}</span>
                                          </>
                                        )}
                                        {book.paymentMethod && (
                                          <>
                                            <span className="text-gray-500">Method</span>
                                            <span className="font-medium text-gray-700">{book.paymentMethod}</span>
                                          </>
                                        )}
                                        {book.paymentDate && (
                                          <>
                                            <span className="text-gray-500">Date</span>
                                            <span className="font-medium text-gray-700">{new Date(book.paymentDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                            <span className="text-gray-500">Time</span>
                                            <span className="font-medium text-gray-700">{new Date(book.paymentDate).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'quizzes' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Quiz History</h2>
                    <Link to="/quiz" className="text-emerald-600 font-medium">Take New Quiz</Link>
                  </div>
                  {myQuizzes.length > 0 ? (
                    <div className="space-y-4">
                      {myQuizzes.map((quiz: any, idx) => (
                        <div key={idx} className="bg-white rounded-2xl p-6 shadow-md flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                              <Trophy className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{quiz.quizId?.title || `Quiz #${idx + 1}`}</h3>
                              <p className="text-sm text-gray-500">
                                {quiz.quizId?.subject && <span className="mr-2">{quiz.quizId.subject}</span>}
                                {new Date(quiz.completedAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-purple-600">{quiz.score}/{quiz.totalMarks}</p>
                            <p className="text-sm text-gray-500">{quiz.percentage}%</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-md">
                      <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">No quizzes taken</h3>
                      <p className="text-gray-500 mb-6">Test your knowledge and earn coins</p>
                      <Link to="/quiz" className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium">
                        Start Quiz
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'forum' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Forum Activity</h2>
                    <Link to="/forum" className="text-emerald-600 font-medium">Visit Forum</Link>
                  </div>
                  <div className="space-y-4">
                    {myForumActivity.map((post) => (
                      <div key={post.id} className="bg-white rounded-2xl p-6 shadow-md">
                        <h3 className="font-semibold text-gray-900 mb-2">{post.title}</h3>
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{post.content}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>{post.category}</span>
                          <span>•</span>
                          <span>{Array.isArray(post.replies) ? post.replies.length : post.replies} replies</span>
                          <span>•</span>
                          <span>{post.upvotes} upvotes</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'settings' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {/* Profile Settings */}
                  <div className="bg-white rounded-2xl shadow-md p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
                      <button
                        onClick={() => {
                          if (!isEditing) {
                            setProfileForm({ name: user.name, phone: (user as any).phone || '' });
                          }
                          setIsEditing(!isEditing);
                        }}
                        className="flex items-center space-x-2 text-emerald-600 font-medium text-sm"
                      >
                        <Edit3 className="w-4 h-4" />
                        <span>{isEditing ? 'Cancel' : 'Edit Profile'}</span>
                      </button>
                    </div>
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                          <input
                            type="text"
                            value={isEditing ? profileForm.name : user.name}
                            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                            disabled={!isEditing}
                            className="w-full px-4 py-3 border rounded-xl disabled:bg-gray-50 disabled:text-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                          <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="email"
                              value={user.email}
                              disabled
                              className="w-full pl-11 pr-4 py-3 border rounded-xl bg-gray-50 text-gray-500"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                          <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="tel"
                              placeholder="Add phone number"
                              value={isEditing ? profileForm.phone : ((user as any).phone || '')}
                              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                              disabled={!isEditing}
                              className="w-full pl-11 pr-4 py-3 border rounded-xl disabled:bg-gray-50 disabled:text-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Member Since</label>
                          <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="text"
                              value={new Date(user.joinedAt).toLocaleDateString()}
                              disabled
                              className="w-full pl-11 pr-4 py-3 border rounded-xl bg-gray-50 text-gray-500"
                            />
                          </div>
                        </div>
                      </div>
                      {isEditing && (
                        <button
                          type="submit"
                          className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors flex items-center gap-2"
                        >
                          <Save className="w-4 h-4" /> Save Changes
                        </button>
                      )}
                    </form>
                  </div>

                  {/* Change Password */}
                  <div className="bg-white rounded-2xl shadow-md p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <Lock className="w-5 h-5 text-emerald-500" /> Change Password
                    </h2>
                    <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Enter current password"
                            required
                            value={passwordForm.currentPassword}
                            onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                            className="w-full px-4 py-3 border rounded-xl pr-12 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                          />
                          <button type="button" onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Minimum 6 characters"
                          required
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                          className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Re-enter new password"
                          required
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                          className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors flex items-center gap-2"
                      >
                        <Lock className="w-4 h-4" /> Change Password
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
