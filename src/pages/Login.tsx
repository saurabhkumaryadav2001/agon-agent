import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, BookOpen, Shield, GraduationCap, Briefcase } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [loginType, setLoginType] = useState<'student' | 'teacher' | 'super-admin'>('student');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, adminLogin, teacherLogin } = useApp();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    let result;
    if (loginType === 'super-admin') {
      result = await adminLogin(formData.email, formData.password);
      if (result.success) {
        navigate('/admin');
      } else {
        setError(result.error || 'Invalid super admin credentials');
      }
    } else if (loginType === 'teacher') {
      result = await teacherLogin(formData.email, formData.password);
      if (result.success) {
        navigate('/teacher-dashboard');
      } else {
        setError(result.error || 'Invalid teacher credentials');
      }
    } else {
      result = await login(formData.email, formData.password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Invalid email or password');
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="grid lg:grid-cols-2">
            {/* Left Side - Illustration */}
            <div className="hidden lg:block bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 p-12 text-white">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full flex flex-col"
              >
                <div className="flex items-center space-x-2 mb-8">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <span className="text-xl font-bold">Grow Educators</span>
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <h2 className="text-4xl font-bold mb-4">
                    {loginType === 'super-admin' ? 'Super Admin Portal' : 'Welcome Back!'}
                  </h2>
                  <p className="text-emerald-100 text-lg mb-8">
                    {loginType === 'super-admin'
                      ? 'Access the admin dashboard to manage courses, users, content, and monitor platform activity.'
                      : 'Continue your learning journey with access to courses, study materials, and a community of learners.'
                    }
                  </p>
                  <div className="space-y-4">
                    {loginType === 'super-admin' ? (
                      <>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <span className="text-lg">✓</span>
                          </div>
                          <span>Manage courses and content</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <span className="text-lg">✓</span>
                          </div>
                          <span>View analytics and reports</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <span className="text-lg">✓</span>
                          </div>
                          <span>Manage user accounts</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <span className="text-lg">✓</span>
                          </div>
                          <span>Access 500+ expert-led courses</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <span className="text-lg">✓</span>
                          </div>
                          <span>Download premium study materials</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                            <span className="text-lg">✓</span>
                          </div>
                          <span>Connect with expert mentors</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <p className="text-sm text-emerald-200 mt-8">
                  © 2024 Grow Educators. All rights reserved.
                </p>
              </motion.div>
            </div>

            {/* Right Side - Form */}
            <div className="p-8 lg:p-12">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                {/* Login Type Toggle */}
                <div className="flex p-1 bg-gray-100 rounded-xl mb-8">
                  <button
                    type="button"
                    onClick={() => setLoginType('student')}
                    className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-lg text-sm font-medium transition-all ${
                      loginType === 'student'
                        ? 'bg-white text-emerald-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <GraduationCap className="w-5 h-5" />
                    <span>Student Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginType('teacher')}
                    className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-lg text-sm font-medium transition-all ${
                      loginType === 'teacher'
                        ? 'bg-white text-purple-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Briefcase className="w-5 h-5" />
                    <span>Teacher Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoginType('super-admin')}
                    className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-lg text-sm font-medium transition-all ${
                      loginType === 'super-admin'
                        ? 'bg-white text-emerald-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Shield className="w-5 h-5" />
                    <span>Super Admin Login</span>
                  </button>
                </div>

                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  {loginType === 'super-admin' ? 'Super Admin Sign In' : loginType === 'teacher' ? 'Teacher Sign In' : 'Sign In'}
                </h2>
                <p className="text-gray-500 mb-8">
                  {loginType === 'super-admin' ? (
                    <>
                      Super Admin access only.{' '}
                      <button
                        onClick={() => setLoginType('student')}
                        className="text-emerald-600 font-medium hover:text-emerald-700"
                      >
                        Student login?
                      </button>
                    </>
                  ) : loginType === 'teacher' ? (
                    <>
                      Teacher access only.{' '}
                      <button
                        onClick={() => setLoginType('student')}
                        className="text-emerald-600 font-medium hover:text-emerald-700"
                      >
                        Student login?
                      </button>
                    </>
                  ) : (
                    <>
                      Don't have an account?{' '}
                      <Link to="/register" className="text-emerald-600 font-medium hover:text-emerald-700">
                        Create one
                      </Link>
                    </>
                  )}
                </p>

                {error && (
                  <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder={loginType === 'super-admin' ? 'admin@groweducators.com' : loginType === 'teacher' ? 'teacher@groweducators.com' : 'you@example.com'}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full pl-12 pr-12 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {loginType === 'student' && (
                    <div className="flex items-center justify-between">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="checkbox" className="w-4 h-4 text-emerald-600 rounded" />
                        <span className="text-sm text-gray-600">Remember me</span>
                      </label>
                      <Link to="/forgot-password" className="text-sm text-emerald-600 hover:text-emerald-700">
                        Forgot password?
                      </Link>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-4 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50 ${
                      loginType === 'super-admin'
                        ? 'bg-gradient-to-r from-gray-800 to-gray-900'
                        : loginType === 'teacher'
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600'
                        : 'bg-gradient-to-r from-emerald-500 to-teal-600'
                    }`}
                  >
                    <span>{loading ? 'Signing in...' : loginType === 'super-admin' ? 'Access Super Admin Panel' : loginType === 'teacher' ? 'Access Teacher Dashboard' : 'Sign In'}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </form>

                {/* Demo Credentials */}
                <div className="mt-8 p-4 bg-blue-50 rounded-xl">
                  <p className="text-sm font-medium text-blue-900 mb-2">Demo Credentials:</p>
                  {loginType === 'super-admin' ? (
                    <div className="text-sm text-blue-700 space-y-1">
                      <p><strong>Email:</strong> admin@groweducators.com</p>
                      <p><strong>Password:</strong> admin123</p>
                    </div>
                  ) : loginType === 'teacher' ? (
                    <div className="text-sm text-blue-700 space-y-1">
                      <p className="text-xs">Teacher accounts are created by the Admin.</p>
                      <p className="text-xs text-blue-500 mt-1">Contact admin for your login credentials.</p>
                    </div>
                  ) : (
                    <div className="text-sm text-blue-700 space-y-1">
                      <p><strong>Email:</strong> student@example.com</p>
                      <p><strong>Password:</strong> student123</p>
                      <p className="text-xs text-blue-500 mt-2">Or use any email/password to login</p>
                    </div>
                  )}
                </div>

                {loginType === 'student' && (
                  <div className="mt-8">
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-white text-gray-500">Or continue with</span>
                      </div>
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <button className="flex items-center justify-center space-x-2 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
                        <span className="text-sm font-medium text-gray-700">Google</span>
                      </button>
                      <button className="flex items-center justify-center space-x-2 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                        <img src="https://www.svgrepo.com/show/475647/apple-color.svg" alt="Apple" className="w-5 h-5" />
                        <span className="text-sm font-medium text-gray-700">Apple</span>
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
