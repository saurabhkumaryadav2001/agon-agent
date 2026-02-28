import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Atom, 
  Calculator, 
  GraduationCap, 
  Star,
  Phone,
  Users,
  Award,
  Clock,
  CheckCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Trophy,
  Heart,
  TrendingUp,
  Calendar,
  Download,
  ShoppingCart,
  Video,
  Brain,
  Flame,
  MessageSquare,
  FileText,
  Play,
  Target,
  Sparkles,
  BarChart3,
  Globe,
  Smartphone,
  Gift
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

// Sample data
const trendingBooks = [
  { id: 1, title: 'HC Verma Physics Part 1', author: 'H.C. Verma', price: 350, originalPrice: 450, image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', rating: 4.9, category: 'Physics' },
  { id: 2, title: 'NCERT Mathematics Class 12', author: 'NCERT', price: 180, originalPrice: 220, image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400', rating: 4.8, category: 'Mathematics' },
  { id: 3, title: 'Organic Chemistry', author: 'Morrison & Boyd', price: 520, originalPrice: 750, image: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400', rating: 4.7, category: 'Chemistry' },
  { id: 4, title: 'Biology NCERT Exemplar', author: 'NCERT', price: 180, originalPrice: 250, image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400', rating: 4.6, category: 'Biology' },
];

const topCourses = [
  { id: 1, title: 'Complete JEE Main Physics', instructor: 'Dr. R.K. Sharma', price: 2999, originalPrice: 4999, image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=500', students: 12500, rating: 4.8, duration: '120 hours' },
  { id: 2, title: 'NCERT Mathematics Class 12', instructor: 'Prof. Anjali Gupta', price: 1499, originalPrice: 2499, image: 'https://images.unsplash.com/photo-1596495577886-d920f1fb7238?w=500', students: 28000, rating: 4.9, duration: '80 hours' },
  { id: 3, title: 'NEET Biology Crash Course', instructor: 'Dr. Priya Patel', price: 3499, originalPrice: 5999, image: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=500', students: 8900, rating: 4.7, duration: '100 hours' },
];

export default function Home() {
  const { isDark } = useTheme();
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [stats, setStats] = useState({ students: 0, courses: 0, faculty: 0, rankers: 0, years: 0 });
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setStats({ students: 6000, courses: 5000, faculty: 10, rankers: 25, years: 8 });
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const testimonials = [
    { name: 'Rohan Sharma', role: 'HSC Science • Scored 94%', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200', content: 'From struggling with Physics to scoring 98/100 in HSC boards, Grow Educators transformed my approach. The conceptual clarity and regular tests built my confidence tremendously.' },
    { name: 'Priya Nair', role: 'NEET Aspirant • AIR 342', image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200', content: 'The NEET foundation course gave me a solid base. The teachers\' dedication and the test series pattern were exactly what I needed to secure AIR 342 in NEET 2024.' },
    { name: 'Mrs. Sharma', role: 'Parent of 10th Student', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200', content: 'As a parent, I appreciate the transparency and regular updates. The monthly parent-teacher meetings gave me complete visibility of my child\'s progress. Highly recommended!' },
    { name: 'Aryan Patel', role: 'JEE Aspirant • 98.5 Percentile', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200', content: 'The JEE crash course was intense but perfectly structured. The shortcut techniques and time management strategies helped me crack JEE Mains with 98.5 percentile.' }
  ];

  const features = [
    { icon: GraduationCap, title: 'Expert Faculty', description: 'IIT/NIT alumni & experienced educators with 8+ years of teaching experience', points: ['Subject Matter Experts', 'Exam Pattern Specialists', 'Mentorship Approach'] },
    { icon: Users, title: 'Personalized Learning', description: 'Small batches of 25 students for individual attention and doubt resolution', points: ['1:1 Doubt Sessions', 'Custom Study Plans', 'Regular Parent Updates'] },
    { icon: BookOpen, title: 'Tech-Enabled Learning', description: 'Smart classrooms, mobile app, and digital resources for 24/7 learning', points: ['Interactive Digital Boards', 'Mobile Learning App', 'Recorded Lecture Library'] },
    { icon: TrendingUp, title: 'Result-Oriented Approach', description: 'Proven track record with 95% board success and competitive exam selections', points: ['Weekly Test Series', 'Performance Analytics', 'Improvement Roadmaps'] }
  ];

  // New features data
  const platformFeatures = [
    { icon: Video, title: 'Live Classes', desc: 'Interactive live sessions with expert faculty', link: '/live-classes', color: 'from-red-500 to-rose-600', stats: '50+ Live Sessions/Week' },
    { icon: Brain, title: 'Free Test Series', desc: 'All India Ranking with detailed analysis', link: '/test-series', color: 'from-indigo-500 to-purple-600', stats: '1 Lakh+ Attempts' },
    { icon: Flame, title: 'Daily Practice (DPP)', desc: 'Build consistency with daily problems', link: '/dpp', color: 'from-orange-500 to-amber-600', stats: '10,000+ Questions' },
    { icon: MessageSquare, title: 'AI Doubt Forum', desc: 'Get instant answers from AI tutor', link: '/forum', color: 'from-cyan-500 to-teal-600', stats: '24/7 Available' },
    { icon: FileText, title: 'Blog & Articles', desc: 'Tips, strategies & exam updates', link: '/blog', color: 'from-pink-500 to-rose-600', stats: '500+ Articles' },
    { icon: Download, title: 'PDF Tools', desc: 'Merge, split, compress PDFs free', link: '/pdf-tools', color: 'from-emerald-500 to-green-600', stats: '12 Free Tools' },
  ];

  const freeResources = [
    { icon: FileText, title: 'Study Materials', desc: 'Free PDF notes & formulas', link: '/study-material', count: '1000+ PDFs' },
    { icon: Play, title: 'Video Lectures', desc: 'Free recorded lectures', link: '/courses', count: '500+ Videos' },
    { icon: Brain, title: 'Practice Quizzes', desc: 'Topic-wise quizzes', link: '/quiz', count: '2000+ Questions' },
    { icon: Target, title: 'Mock Tests', desc: 'Full-length practice tests', link: '/test-series', count: '100+ Tests' },
  ];

  const nextTestimonial = () => setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  const prevTestimonial = () => setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-900' : 'bg-gray-50'}`}>
      {/* Hero Section - KEEPING ORIGINAL ANIMATIONS AND THEME */}
      <section className="relative min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 overflow-hidden">
        {/* Background Decorations - KEEPING ORIGINAL */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute top-20 left-10 text-emerald-200">
            <Atom className="w-24 h-24" />
          </motion.div>
          <motion.div animate={{ y: [0, 20, 0], rotate: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, delay: 1 }} className="absolute top-40 right-20 text-teal-200">
            <div className="w-32 h-32 rounded-full border-8 border-teal-200" />
          </motion.div>
          <motion.div animate={{ y: [0, -15, 0] }} transition={{ duration: 4, repeat: Infinity, delay: 2 }} className="absolute bottom-40 left-20 text-cyan-200">
            <Calculator className="w-20 h-20" />
          </motion.div>
          {/* Additional floating elements */}
          <motion.div animate={{ y: [0, 15, 0], x: [0, 10, 0] }} transition={{ duration: 7, repeat: Infinity, delay: 0.5 }} className="absolute top-60 right-40 text-emerald-200/50">
            <Trophy className="w-16 h-16" />
          </motion.div>
          <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 5, repeat: Infinity, delay: 1.5 }} className="absolute bottom-60 right-10 text-teal-200/50">
            <Brain className="w-14 h-14" />
          </motion.div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 min-h-screen flex items-center">
          <div className="grid lg:grid-cols-2 gap-12 items-center w-full">
            <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-100 rounded-full text-emerald-700 mb-6">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                <span className="font-medium">Best Coaching in Kandivali</span>
              </motion.div>

              <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 leading-tight mb-6">
                <span className="block">Where Academic</span>
                <span className="block bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Excellence Meets</span>
                <span className="block">Personal Growth</span>
              </h1>

              <p className="text-xl text-gray-600 mb-6 max-w-xl">
                Transform your academic journey with expert-led coaching for <strong className="text-gray-900">SSC, HSC, NEET, JEE</strong>, and competitive exams.
                <br />
                <span className="text-emerald-600">Small batches • Personal attention • Proven results</span>
              </p>

              {/* Quick Action Buttons - Updated with new features */}
              <div className="flex flex-wrap gap-3 mb-8">
                {[
                  { to: '/live-classes', icon: Video, label: 'Live Classes', color: 'from-red-500 to-rose-600' },
                  { to: '/test-series', icon: Brain, label: 'Free Test Series', color: 'from-indigo-500 to-purple-600' },
                  { to: '/dpp', icon: Flame, label: 'Daily Practice', color: 'from-orange-500 to-amber-600' },
                  { to: '/forum', icon: MessageSquare, label: 'AI Doubts', color: 'from-cyan-500 to-teal-600' },
                ].map((action, index) => (
                  <motion.div key={action.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + index * 0.1 }}>
                    <Link to={action.to} className={`group flex items-center space-x-2 px-5 py-3 bg-gradient-to-r ${action.color} text-white text-sm font-medium rounded-full hover:shadow-lg transition-all`}>
                      <action.icon className="w-4 h-4" />
                      <span>{action.label}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 mb-12">
                <Link to="/courses" className="group px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-2xl transition-all flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Book Free Demo Class</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <a href="tel:7506486342" className="px-8 py-4 bg-white text-gray-700 border-2 border-gray-200 font-semibold rounded-xl hover:border-emerald-500 hover:text-emerald-600 transition-all flex items-center space-x-2">
                  <Phone className="w-5 h-5" />
                  <span>Call: 7506486342</span>
                </a>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-4 gap-6">
                {[{ icon: Users, value: '25', label: 'Students/Batch' }, { icon: TrendingUp, value: '95%', label: 'Success Rate' }, { icon: Award, value: '8+', label: 'Years Exp.' }, { icon: GraduationCap, value: '6000+', label: 'Students' }].map((stat, index) => (
                  <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + index * 0.1 }} className="text-center">
                    <stat.icon className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-xs text-gray-500">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right Side - Image with Floating Cards */}
            <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="hidden lg:block relative">
              <div className="relative">
                <img src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800" alt="Students learning" className="rounded-3xl shadow-2xl w-full h-[500px] object-cover" />
                
                <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="absolute -left-8 top-1/4 bg-white rounded-2xl p-4 shadow-xl border border-gray-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                      <Video className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Live Classes</p>
                      <p className="text-xl font-bold text-gray-900">50+/Week</p>
                    </div>
                  </div>
                </motion.div>

                <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 3, delay: 0.5 }} className="absolute -right-4 bottom-1/4 bg-white rounded-2xl p-4 shadow-xl border border-gray-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                      <Flame className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">DPP Streak</p>
                      <p className="text-xl font-bold text-gray-900">Build Daily</p>
                    </div>
                  </div>
                </motion.div>

                <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 4, delay: 1 }} className="absolute right-10 top-10 bg-white rounded-2xl p-4 shadow-xl border border-gray-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                      <Trophy className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">All India Rank</p>
                      <p className="text-xl font-bold text-gray-900">Free Tests</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* NEW: Platform Features Showcase */}
      <section className={`py-20 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="inline-flex items-center px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4 mr-2" />
              New Features
            </span>
            <h2 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Everything You Need to <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Excel</span>
            </h2>
            <p className={`text-lg max-w-2xl mx-auto ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Access live classes, free test series with All India Rankings, AI-powered doubt solving, and much more
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {platformFeatures.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={feature.link}
                  className={`block p-6 rounded-2xl transition-all hover:scale-105 hover:shadow-xl group ${isDark ? 'bg-slate-700 hover:bg-slate-600' : 'bg-gray-50 hover:bg-white hover:shadow-lg'}`}
                >
                  <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{feature.title}</h3>
                  <p className={`mb-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{feature.desc}</p>
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{feature.stats}</span>
                    <ArrowRight className={`w-5 h-5 group-hover:translate-x-1 transition-transform ${isDark ? 'text-gray-400' : 'text-gray-400'}`} />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* NEW: Free Resources Banner */}
      <section className="py-16 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-white mb-2">100% Free Resources</h2>
            <p className="text-emerald-100">No registration required for basic resources</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {freeResources.map((resource, index) => (
              <motion.div
                key={resource.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={resource.link} className="block bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-white hover:bg-white/20 transition-all group">
                  <resource.icon className="w-10 h-10 mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="text-xl font-bold mb-1">{resource.title}</h3>
                  <p className="text-emerald-100 text-sm mb-3">{resource.desc}</p>
                  <span className="text-amber-300 font-semibold">{resource.count}</span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* NEW: Live Classes Preview */}
      <section className={`py-20 ${isDark ? 'bg-slate-900' : 'bg-gray-50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="inline-flex items-center px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium mb-4">
                <Video className="w-4 h-4 mr-2" />
                Live Classes
              </span>
              <h2 className={`text-4xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Learn from <span className="text-red-500">Expert Faculty</span> in Real-Time
              </h2>
              <p className={`text-lg mb-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Join interactive live sessions with YouTube Live integration. Ask questions, participate in polls, and get real-time doubt clearing.
              </p>
              <div className="space-y-4 mb-8">
                {['50+ Live sessions every week', 'Interactive Q&A during class', 'Recorded sessions for revision', 'Multi-subject coverage'].map((point, i) => (
                  <div key={i} className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>{point}</span>
                  </div>
                ))}
              </div>
              <Link to="/live-classes" className="inline-flex items-center space-x-2 px-6 py-3 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition-all">
                <Play className="w-5 h-5" />
                <span>Join Live Classes</span>
              </Link>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative">
              <div className={`rounded-2xl overflow-hidden shadow-2xl ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                <div className="bg-gradient-to-r from-red-500 to-rose-600 p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                    <span className="text-white font-medium">LIVE NOW</span>
                  </div>
                  <span className="text-white/80 text-sm">1.2K watching</span>
                </div>
                <img src="https://images.unsplash.com/photo-1588072432836-e10032774350?w=600" alt="Live class" className="w-full h-64 object-cover" />
                <div className="p-4">
                  <h4 className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Physics - Electrostatics Chapter 1</h4>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>by Dr. R.K. Sharma</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* NEW: Test Series with AIR */}
      <section className={`py-20 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="order-2 lg:order-1">
              <div className={`rounded-2xl p-8 ${isDark ? 'bg-gradient-to-br from-indigo-900 to-purple-900' : 'bg-gradient-to-br from-indigo-500 to-purple-600'}`}>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                    <Trophy className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-white">AIR 1</p>
                    <p className="text-indigo-200 text-sm">Rahul S.</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                    <BarChart3 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-white">99.9%</p>
                    <p className="text-indigo-200 text-sm">Top Percentile</p>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white font-medium">Leaderboard</span>
                    <span className="text-indigo-200 text-sm">Updated Live</span>
                  </div>
                  {[{ name: 'Priya P.', rank: 2, score: '285/300' }, { name: 'Arjun K.', rank: 3, score: '278/300' }, { name: 'Sneha G.', rank: 4, score: '272/300' }].map((student, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-white/10 last:border-0">
                      <div className="flex items-center space-x-3">
                        <span className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-sm text-white">{student.rank}</span>
                        <span className="text-white">{student.name}</span>
                      </div>
                      <span className="text-indigo-200">{student.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="order-1 lg:order-2">
              <span className="inline-flex items-center px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-4">
                <Brain className="w-4 h-4 mr-2" />
                Free Test Series
              </span>
              <h2 className={`text-4xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Get Your <span className="text-indigo-500">All India Rank</span> for Free
              </h2>
              <p className={`text-lg mb-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Take mock tests designed by experts and compare your performance with lakhs of students across India. Detailed analysis and solutions included.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {[{ label: 'Tests Taken', value: '1L+' }, { label: 'Avg. Score', value: '72%' }, { label: 'Questions', value: '50K+' }, { label: 'Solutions', value: 'Detailed' }].map((stat) => (
                  <div key={stat.label} className={`p-4 rounded-xl ${isDark ? 'bg-slate-700' : 'bg-gray-50'}`}>
                    <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</p>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{stat.label}</p>
                  </div>
                ))}
              </div>
              <Link to="/test-series" className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-500 text-white font-semibold rounded-xl hover:bg-indigo-600 transition-all">
                <Trophy className="w-5 h-5" />
                <span>Start Free Test</span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* NEW: DPP Streak Section */}
      <section className={`py-20 ${isDark ? 'bg-slate-900' : 'bg-gradient-to-br from-orange-50 to-amber-50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <span className="inline-flex items-center px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium mb-4">
                <Flame className="w-4 h-4 mr-2" />
                Daily Practice Problems
              </span>
              <h2 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Build Your <span className="text-orange-500">Consistency</span> with Daily Practice
              </h2>
              <p className={`text-lg max-w-2xl mx-auto ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Solve 10 problems daily, build your streak, and compete on the leaderboard
              </p>
            </motion.div>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className={`rounded-2xl p-8 text-center ${isDark ? 'bg-slate-800' : 'bg-white shadow-lg'}`}>
              <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Flame className="w-10 h-10 text-white" />
              </div>
              <h3 className={`text-5xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>30</h3>
              <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Day Streak Challenge</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className={`rounded-2xl p-8 text-center ${isDark ? 'bg-slate-800' : 'bg-white shadow-lg'}`}>
              <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-10 h-10 text-white" />
              </div>
              <h3 className={`text-5xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>10K+</h3>
              <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Practice Questions</p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className={`rounded-2xl p-8 text-center ${isDark ? 'bg-slate-800' : 'bg-white shadow-lg'}`}>
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h3 className={`text-5xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Top 10</h3>
              <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Streak Leaderboard</p>
            </motion.div>
          </div>
          <div className="text-center mt-10">
            <Link to="/dpp" className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all">
              <Flame className="w-5 h-5" />
              <span>Start Your Streak Today</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Trending Books Section */}
      <section className={`py-20 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex items-center justify-between mb-12">
            <div>
              <h2 className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Trending <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Books</span></h2>
              <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Most popular books among students</p>
            </div>
            <Link to="/store" className="hidden md:flex items-center space-x-2 text-emerald-600 font-semibold hover:text-emerald-700">
              <span>View All Books</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trendingBooks.map((book, index) => (
              <motion.div key={book.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className={`rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all group ${isDark ? 'bg-slate-700' : 'bg-white'}`}>
                <div className="relative h-48 overflow-hidden">
                  <img src={book.image} alt={book.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  <div className="absolute top-3 right-3 bg-amber-400 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center space-x-1">
                    <Star className="w-3 h-3 fill-white" />
                    <span>{book.rating}</span>
                  </div>
                </div>
                <div className="p-5">
                  <span className="text-xs font-medium text-emerald-600 uppercase">{book.category}</span>
                  <h3 className={`font-bold mt-1 mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{book.title}</h3>
                  <p className={`text-sm mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>by {book.author}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-xl font-bold text-emerald-600">₹{book.price}</span>
                      <span className={`text-sm line-through ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>₹{book.originalPrice}</span>
                    </div>
                    <button className="p-2 bg-emerald-100 text-emerald-600 rounded-lg hover:bg-emerald-200 transition-colors">
                      <ShoppingCart className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Courses Section */}
      <section className={`py-20 ${isDark ? 'bg-slate-900' : 'bg-gray-50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex items-center justify-between mb-12">
            <div>
              <h2 className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Top <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Courses</span></h2>
              <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Most enrolled courses this month</p>
            </div>
            <Link to="/courses" className="hidden md:flex items-center space-x-2 text-emerald-600 font-semibold hover:text-emerald-700">
              <span>Explore All Courses</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {topCourses.map((course, index) => (
              <motion.div key={course.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className={`rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all group ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                <div className="relative h-52 overflow-hidden">
                  <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium text-gray-700">{course.duration}</div>
                  {index === 0 && <div className="absolute top-3 right-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">Bestseller</div>}
                </div>
                <div className="p-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{course.rating}</span>
                    <span className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>({course.students.toLocaleString()} students)</span>
                  </div>
                  <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{course.title}</h3>
                  <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>by {course.instructor}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline space-x-2">
                      <span className="text-2xl font-bold text-emerald-600">₹{course.price.toLocaleString()}</span>
                      <span className={`text-sm line-through ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>₹{course.originalPrice.toLocaleString()}</span>
                    </div>
                    <Link to="/courses" className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors">Enroll Now</Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Programs */}
      <section className={`py-20 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Transform Your <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Academic Journey</span></h2>
            <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Choose from our comprehensive programs designed for excellence</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: BookOpen, title: '10th SSC Board', desc: 'Complete Maharashtra Board preparation with 90%+ score guarantee', features: ['1 Year Program', '40+ Tests'], color: 'from-blue-500 to-cyan-500', highlight: false },
              { icon: Atom, title: 'JEE Preparation', desc: 'Comprehensive JEE Mains & Advanced coaching with IIT alumni faculty', features: ['2 Year Program', '200+ Tests'], color: 'from-emerald-500 to-teal-500', highlight: true },
              { icon: Heart, title: 'NEET UG', desc: 'Medical entrance preparation with NCERT focus and expert guidance', features: ['2 Year Program', '150+ Tests'], color: 'from-rose-500 to-pink-500', highlight: false }
            ].map((course, index) => (
              <motion.div key={course.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className={`relative rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all ${course.highlight ? 'ring-2 ring-emerald-500 scale-105' : ''} ${isDark ? 'bg-slate-700' : 'bg-white'}`}>
                {course.highlight && <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-sm font-bold rounded-full">Most Popular</div>}
                <div className={`w-16 h-16 bg-gradient-to-br ${course.color} rounded-2xl flex items-center justify-center mb-6`}>
                  <course.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className={`text-2xl font-bold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>{course.title}</h3>
                <p className={`mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{course.desc}</p>
                <div className="flex flex-wrap gap-3 mb-6">
                  {course.features.map((feature) => <span key={feature} className={`px-3 py-1 rounded-full text-sm ${isDark ? 'bg-slate-600 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>{feature}</span>)}
                </div>
                <Link to="/courses" className={`block w-full py-3 text-center font-semibold rounded-xl transition-all ${course.highlight ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow-lg' : isDark ? 'border-2 border-slate-600 text-gray-300 hover:border-emerald-500 hover:text-emerald-400' : 'border-2 border-gray-200 text-gray-700 hover:border-emerald-500 hover:text-emerald-600'}`}>{course.highlight ? 'Join Now' : 'Explore →'}</Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Why <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Grow Educators</span> Stands Out</h2>
            <p className="text-emerald-200 text-lg">The perfect blend of traditional teaching values and modern technology</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div key={feature.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:bg-white/20 transition-all">
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-emerald-200 mb-4">{feature.description}</p>
                <ul className="space-y-2">
                  {feature.points.map((point) => <li key={point} className="flex items-center space-x-2 text-sm text-emerald-100"><CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" /><span>{point}</span></li>)}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-gradient-to-r from-emerald-600 to-teal-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            {[{ icon: GraduationCap, value: stats.students, suffix: '+', label: 'Students Transformed' }, { icon: Trophy, value: stats.courses, suffix: '+', label: 'Active Courses' }, { icon: Users, value: stats.faculty, suffix: '+', label: 'Expert Faculty' }, { icon: Award, value: stats.rankers, suffix: '+', label: 'Rankers Created' }, { icon: Clock, value: stats.years, suffix: '+', label: 'Years of Excellence' }].map((stat, index) => (
              <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.5 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="text-center">
                <stat.icon className="w-10 h-10 text-white/80 mx-auto mb-4" />
                <p className="text-4xl font-bold text-white mb-2">{stat.value}{stat.suffix}</p>
                <p className="text-emerald-100 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className={`py-20 ${isDark ? 'bg-slate-900' : 'bg-gray-50'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className={`text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Success <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Stories</span></h2>
            <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Hear from our students and parents</p>
          </motion.div>

          <div className="relative max-w-4xl mx-auto">
            <div className="overflow-hidden">
              <motion.div key={currentTestimonial} initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -100 }} transition={{ duration: 0.5 }} className={`rounded-3xl shadow-xl p-8 md:p-12 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                <div className="text-6xl text-emerald-200 font-serif mb-6">"</div>
                <p className={`text-xl md:text-2xl mb-8 leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{testimonials[currentTestimonial].content}</p>
                <div className="flex items-center space-x-4">
                  <img src={testimonials[currentTestimonial].image} alt={testimonials[currentTestimonial].name} className="w-16 h-16 rounded-full object-cover" />
                  <div>
                    <h4 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{testimonials[currentTestimonial].name}</h4>
                    <p className="text-emerald-600">{testimonials[currentTestimonial].role}</p>
                  </div>
                </div>
              </motion.div>
            </div>
            <div className="flex items-center justify-center space-x-4 mt-8">
              <button onClick={prevTestimonial} className={`p-3 rounded-full shadow-md hover:shadow-lg transition-all ${isDark ? 'bg-slate-700' : 'bg-white'}`}><ChevronLeft className={`w-6 h-6 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} /></button>
              <div className="flex space-x-2">
                {testimonials.map((_, i) => <button key={i} onClick={() => setCurrentTestimonial(i)} className={`w-3 h-3 rounded-full transition-all ${i === currentTestimonial ? 'bg-emerald-500 w-8' : isDark ? 'bg-slate-600' : 'bg-gray-300'}`} />)}
              </div>
              <button onClick={nextTestimonial} className={`p-3 rounded-full shadow-md hover:shadow-lg transition-all ${isDark ? 'bg-slate-700' : 'bg-white'}`}><ChevronRight className={`w-6 h-6 ${isDark ? 'text-gray-300' : 'text-gray-600'}`} /></button>
            </div>
          </div>
        </div>
      </section>

      {/* NEW: App Download CTA */}
      <section className={`py-20 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium mb-4">
                <Smartphone className="w-4 h-4 mr-2" />
                Coming Soon
              </span>
              <h2 className={`text-4xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Learn Anywhere with Our <span className="text-purple-500">Mobile App</span>
              </h2>
              <p className={`text-lg mb-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Download lessons, take tests offline, track your progress, and get personalized recommendations - all in your pocket.
              </p>
              <div className="flex flex-wrap gap-4">
                <button className="px-6 py-3 bg-black text-white rounded-xl flex items-center space-x-3 hover:bg-gray-800 transition-colors">
                  <Globe className="w-6 h-6" />
                  <div className="text-left">
                    <p className="text-xs text-gray-400">Download on the</p>
                    <p className="font-semibold">App Store</p>
                  </div>
                </button>
                <button className="px-6 py-3 bg-black text-white rounded-xl flex items-center space-x-3 hover:bg-gray-800 transition-colors">
                  <Play className="w-6 h-6" />
                  <div className="text-left">
                    <p className="text-xs text-gray-400">Get it on</p>
                    <p className="font-semibold">Google Play</p>
                  </div>
                </button>
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative flex justify-center">
              <div className={`w-64 h-[500px] rounded-[3rem] border-8 overflow-hidden shadow-2xl ${isDark ? 'border-slate-600 bg-slate-700' : 'border-gray-800 bg-white'}`}>
                <div className="h-full flex flex-col">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-4">
                    <p className="text-white font-bold">Grow Educators</p>
                  </div>
                  <div className="flex-1 p-4 space-y-3">
                    <div className={`rounded-xl p-3 ${isDark ? 'bg-slate-600' : 'bg-gray-100'}`}>
                      <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Today's DPP</p>
                      <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>10 problems • Physics</p>
                    </div>
                    <div className={`rounded-xl p-3 ${isDark ? 'bg-slate-600' : 'bg-gray-100'}`}>
                      <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Live Class in 30 min</p>
                      <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Chemistry • Dr. Patel</p>
                    </div>
                    <div className={`rounded-xl p-3 ${isDark ? 'bg-slate-600' : 'bg-gray-100'}`}>
                      <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Your Streak</p>
                      <p className="text-2xl">🔥 15 days</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-8 md:p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
              <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-teal-300/20 rounded-full blur-2xl" />
            </div>
            <div className="relative z-10">
              <Gift className="w-16 h-16 text-white/80 mx-auto mb-6" />
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Start Your Success Journey?</h2>
              <p className="text-emerald-100 text-lg mb-8 max-w-2xl mx-auto">Join 6000+ students who have transformed their academic performance with Grow Educators. Start with our free test series today!</p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/test-series" className="px-8 py-4 bg-white text-emerald-600 font-semibold rounded-xl hover:shadow-lg transition-all flex items-center space-x-2">
                  <Trophy className="w-5 h-5" />
                  <span>Take Free Test</span>
                </Link>
                <Link to="/courses" className="px-8 py-4 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-400 transition-all">
                  Explore Courses
                </Link>
                <Link to="/contact" className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white border border-white/30 font-semibold rounded-xl hover:bg-white/20 transition-all">
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
