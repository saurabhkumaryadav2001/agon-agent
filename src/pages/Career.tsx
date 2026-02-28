import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Target,
  Compass,
  User,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Career() {
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [showBooking, setShowBooking] = useState(false);

  const quizQuestions = [
    {
      question: 'What subjects do you enjoy the most?',
      options: ['Mathematics & Physics', 'Biology & Chemistry', 'Literature & Languages', 'Arts & Design'],
      category: 'academic'
    },
    {
      question: 'How do you prefer to work?',
      options: ['Solving complex problems', 'Helping people directly', 'Creating something new', 'Analyzing data'],
      category: 'work_style'
    },
    {
      question: 'What is your ideal work environment?',
      options: ['Research Lab', 'Hospital/Clinic', 'Corporate Office', 'Outdoor/Field work'],
      category: 'environment'
    },
    {
      question: 'Which activity appeals to you most?',
      options: ['Building machines', 'Treating patients', 'Teaching others', 'Managing projects'],
      category: 'activity'
    },
    {
      question: 'How do you approach team projects?',
      options: ['Lead and organize', 'Support the team', 'Work independently with coordination', 'Collaborate equally'],
      category: 'teamwork'
    },
    {
      question: 'What motivates you the most in a career?',
      options: ['High salary & growth', 'Helping society', 'Innovation & creativity', 'Job security & stability'],
      category: 'motivation'
    },
    {
      question: 'Which problem-solving approach do you prefer?',
      options: ['Analytical & logical', 'Creative & intuitive', 'Practical & hands-on', 'Strategic & planning'],
      category: 'problem_solving'
    },
    {
      question: 'How important is work-life balance to you?',
      options: ['Extremely important', 'Very important', 'Moderate', 'Career is my priority'],
      category: 'work_life_balance'
    },
    {
      question: 'What interests you most about technology?',
      options: ['Building software', 'Data analysis', 'System infrastructure', 'Not interested in tech'],
      category: 'tech_interest'
    },
    {
      question: 'What is your ideal career progression?',
      options: ['Become a specialist expert', 'Move to management', 'Start my own business', 'Work for social impact'],
      category: 'career_goal'
    },
    {
      question: 'How do you handle stress and pressure?',
      options: ['Thrive under pressure', 'Need a calm environment', 'Prefer gradual challenges', 'Seek support from team'],
      category: 'stress_handling'
    },
    {
      question: 'Which industry sector appeals to you?',
      options: ['Technology & IT', 'Healthcare & Medicine', 'Finance & Business', 'Education & Research'],
      category: 'industry'
    },
  ];

  const careerResults = [
    {
      title: 'Software Engineer / Developer',
      match: '96%',
      desc: 'Your problem-solving skills and tech interest make you ideal for software development roles. Build innovative applications!',
      salary: '₹8-15 LPA',
      skills: ['Programming', 'Problem Solving', 'Tech Skills']
    },
    {
      title: 'Data Scientist / Analyst',
      match: '92%',
      desc: 'Your analytical approach and data interest position you well for extracting insights from complex datasets.',
      salary: '₹7-14 LPA',
      skills: ['Analysis', 'Statistics', 'Programming']
    },
    {
      title: 'Physician / Surgeon',
      match: '88%',
      desc: 'Your dedication to helping society and interest in healthcare suggest a rewarding medical career path.',
      salary: '₹6-20 LPA',
      skills: ['Medical Knowledge', 'Precision', 'Empathy']
    },
    {
      title: 'Product Manager',
      match: '85%',
      desc: 'Your strategic thinking and team leadership skills are perfect for managing and developing innovative products.',
      salary: '₹10-20 LPA',
      skills: ['Strategy', 'Leadership', 'Communication']
    },
    {
      title: 'Entrepreneur / Startup Founder',
      match: '89%',
      desc: 'Your creative approach and drive for innovation make entrepreneurship an excellent career choice for you.',
      salary: '₹Variable',
      skills: ['Innovation', 'Risk-Taking', 'Leadership']
    },
    {
      title: 'Management Consultant',
      match: '87%',
      desc: 'Your analytical skills and strategic mindset align perfectly with consulting and business optimization roles.',
      salary: '₹8-18 LPA',
      skills: ['Analysis', 'Strategy', 'Communication']
    },
    {
      title: 'Educator / Professor',
      match: '84%',
      desc: 'Your passion for helping others and communication skills make you an excellent educator or academic.',
      salary: '₹5-12 LPA',
      skills: ['Teaching', 'Communication', 'Patience']
    },
    {
      title: 'Research Scientist',
      match: '90%',
      desc: 'Your curiosity and analytical nature suit research and development roles in various scientific fields.',
      salary: '₹7-15 LPA',
      skills: ['Research', 'Analysis', 'Innovation']
    },
    {
      title: 'Financial Analyst / Banker',
      match: '83%',
      desc: 'Your analytical skills and strategic thinking are valuable in finance and investment sectors.',
      salary: '₹6-16 LPA',
      skills: ['Finance', 'Analysis', 'Market Knowledge']
    },
    {
      title: 'Mechanical Engineer',
      match: '86%',
      desc: 'Your problem-solving abilities and hands-on approach suit mechanical engineering and manufacturing roles.',
      salary: '₹5-12 LPA',
      skills: ['Design', 'Problem-Solving', 'Technical']
    },
    {
      title: 'Cybersecurity Specialist',
      match: '88%',
      desc: 'Your analytical mind and attention to detail make you ideal for protecting digital infrastructure and data.',
      salary: '₹8-16 LPA',
      skills: ['Security', 'Technical', 'Detail-Oriented']
    },
    {
      title: 'DevOps Engineer',
      match: '87%',
      desc: 'Your technical expertise and problem-solving skills suit automation and infrastructure management roles.',
      salary: '₹8-15 LPA',
      skills: ['Technical', 'Automation', 'Problem-Solving']
    },
    {
      title: 'UX/UI Designer',
      match: '82%',
      desc: 'Your creativity and user-focused approach make you excellent at designing intuitive digital experiences.',
      salary: '₹5-12 LPA',
      skills: ['Design', 'Creativity', 'User Focus']
    },
    {
      title: 'Business Analyst',
      match: '85%',
      desc: 'Your analytical skills and business acumen help bridge technology and business objectives effectively.',
      salary: '₹6-13 LPA',
      skills: ['Analysis', 'Business Sense', 'Communication']
    },
    {
      title: 'Civil Engineer',
      match: '84%',
      desc: 'Your practical approach and attention to detail suit infrastructure and construction project management.',
      salary: '₹5-11 LPA',
      skills: ['Design', 'Project Mgmt', 'Technical']
    },
    {
      title: 'Environmental Scientist',
      match: '81%',
      desc: 'Your commitment to sustainability and problem-solving abilities suit environmental research and conservation roles.',
      salary: '₹5-10 LPA',
      skills: ['Research', 'Sustainability', 'Analysis']
    },
    {
      title: 'AI/Machine Learning Engineer',
      match: '91%',
      desc: 'Your analytical prowess and tech innovation drive make you perfect for cutting-edge AI development roles.',
      salary: '₹10-20 LPA',
      skills: ['AI/ML', 'Programming', 'Math']
    },
    {
      title: 'Patent Attorney',
      match: '80%',
      desc: 'Your analytical and communicative skills suit intellectual property law and patent prosecution roles.',
      salary: '₹8-18 LPA',
      skills: ['Analysis', 'Communication', 'Legal']
    },
    {
      title: 'Software Architect',
      match: '89%',
      desc: 'Your strategic planning and technical expertise suit designing scalable software systems and solutions.',
      salary: '₹12-25 LPA',
      skills: ['Architecture', 'Strategy', 'Technical']
    },
    {
      title: 'Supply Chain Manager',
      match: '83%',
      desc: 'Your analytical skills and organizational abilities suit optimizing logistics and supply chain operations.',
      salary: '₹7-14 LPA',
      skills: ['Logistics', 'Analysis', 'Organization']
    },
  ];

  const blogs = [
    {
      title: 'How to Choose the Right Engineering Branch',
      excerpt: 'A comprehensive guide to selecting between Computer Science, Mechanical, Electrical, Civil, and other engineering branches based on your interests and career goals.',
      image: 'https://images.unsplash.com/photo-1581092921461-eab62e97a782?w=400',
      author: 'Dr. Rajesh Kumar',
      date: 'Jan 10, 2024',
    },
    {
      title: 'Medical Career Paths After 12th: MBBS, BDS & Beyond',
      excerpt: 'Explore various medical career options including MBBS, BDS, Nursing, Physiotherapy, Paramedical sciences, and other allied health sciences.',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400',
      author: 'Dr. Priya Sharma',
      date: 'Jan 8, 2024',
    },
    {
      title: 'Future of AI and Data Science Careers',
      excerpt: 'Why AI and Data Science are the hottest career choices, salary expectations, required skills, and how to prepare for these high-demand roles.',
      image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400',
      author: 'Amit Patel',
      date: 'Jan 5, 2024',
    },
    {
      title: '10 In-Demand Tech Careers in 2024',
      excerpt: 'Discover the most sought-after technology careers including Cloud Computing, Cybersecurity, DevOps, Full-Stack Development, and their growth potential.',
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400',
      author: 'Vikram Singh',
      date: 'Jan 3, 2024',
    },
    {
      title: 'From Classroom to Corporate: MBA & Beyond',
      excerpt: 'Guide to management careers, MBA programs, specializations, top companies hiring MBAs, and strategies for climbing the corporate ladder successfully.',
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400',
      author: 'Prof. Neha Desai',
      date: 'Dec 28, 2023',
    },
    {
      title: 'Entrepreneurship: Starting Your Own Venture',
      excerpt: 'Complete guide to becoming an entrepreneur including ideation, business planning, funding options, common challenges, and success strategies.',
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400',
      author: 'Arjun Mehta',
      date: 'Dec 25, 2023',
    },
    {
      title: 'Career Guidance: Finding Your Perfect Fit',
      excerpt: 'Understanding your strengths, interests, and values to make career decisions. Learn about personality assessments and career counseling benefits.',
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400',
      author: 'Dr. Anjali Verma',
      date: 'Dec 22, 2023',
    },
    {
      title: 'Work-Life Balance in Modern Careers',
      excerpt: 'How to maintain healthy work-life balance while building a successful career. Tips from industry professionals and research-backed strategies.',
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400',
      author: 'Simran Patel',
      date: 'Dec 20, 2023',
    },
    {
      title: 'Government Jobs vs Private Sector: A Complete Comparison',
      excerpt: 'Compare salary, benefits, work culture, job security, and growth opportunities between government jobs and private sector employment.',
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400',
      author: 'Rohit Sharma',
      date: 'Dec 18, 2023',
    },
  ];

  const handleQuizAnswer = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Session booked! You will receive a confirmation email shortly.');
    setShowBooking(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6">
                Find Your Perfect Career Path
              </h1>
              <p className="text-lg text-purple-100 mb-8">
                Take our AI-powered career assessment, get personalized guidance, 
                and connect with expert counselors to plan your future.
              </p>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => setShowQuiz(true)}
                  className="px-8 py-4 bg-white text-purple-600 font-semibold rounded-xl hover:shadow-lg transition-all flex items-center space-x-2"
                >
                  <Target className="w-5 h-5" />
                  <span>Take Career Quiz</span>
                </button>
                <button
                  onClick={() => setShowBooking(true)}
                  className="px-8 py-4 bg-purple-500/30 backdrop-blur-sm text-white border-2 border-white/30 font-semibold rounded-xl hover:bg-purple-500/50 transition-all"
                >
                  Book a Session
                </button>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="hidden lg:block"
            >
              <img
                src="https://images.unsplash.com/photo-1521791136064-7986c2920216?w=600"
                alt="Career counseling"
                className="rounded-3xl shadow-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Our Career Services
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Comprehensive support to help you make informed career decisions
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Target,
                title: 'AI Career Quiz',
                desc: 'Take our scientifically designed assessment to discover careers that match your personality and interests.',
                action: 'Start Quiz',
                onClick: () => setShowQuiz(true),
              },
              {
                icon: User,
                title: 'Expert Counseling',
                desc: 'Book one-on-one sessions with experienced career counselors for personalized guidance.',
                action: 'Book Session',
                onClick: () => setShowBooking(true),
              },
              {
                icon: Compass,
                title: 'Career Roadmap',
                desc: 'Get a detailed action plan with milestones to achieve your career goals.',
                action: 'Learn More',
                onClick: () => {},
              },
            ].map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mb-6">
                  <service.icon className="w-7 h-7 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{service.title}</h3>
                <p className="text-gray-600 mb-6">{service.desc}</p>
                <button
                  onClick={service.onClick}
                  className="flex items-center space-x-2 text-purple-600 font-semibold hover:text-purple-700"
                >
                  <span>{service.action}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Career Quiz Modal */}
      {showQuiz && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            {!quizCompleted ? (
              <>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                      Career Assessment
                    </h2>
                    <p className="text-gray-500 mt-1">Answer 12 questions to find your ideal career</p>
                  </div>
                  <button onClick={() => setShowQuiz(false)} className="text-gray-400 hover:text-gray-600 text-2xl">
                    ×
                  </button>
                </div>

                {/* Progress Section */}
                <div className="mb-10">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-semibold text-gray-700">
                      Question {currentQuestion + 1} of {quizQuestions.length}
                    </span>
                    <span className="text-sm font-bold text-purple-600">
                      {Math.round(((currentQuestion + 1) / quizQuestions.length) * 100)}%
                    </span>
                  </div>
                  <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-violet-500 to-purple-600"
                      initial={{ width: 0 }}
                      animate={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                {/* Question */}
                <div className="mb-10">
                  <h3 className="text-2xl font-bold text-gray-900 mb-8">
                    {quizQuestions[currentQuestion].question}
                  </h3>
                  <div className="space-y-3">
                    {quizQuestions[currentQuestion].options.map((option, index) => (
                      <motion.button
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={handleQuizAnswer}
                        className="w-full text-left p-5 border-2 border-gray-300 rounded-2xl hover:border-purple-500 hover:bg-purple-50 transition-all duration-300 font-medium text-gray-800 hover:text-purple-700 group"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-6 h-6 border-2 border-gray-300 rounded-full group-hover:border-purple-500 group-hover:bg-purple-500 transition-all" />
                          <span>{option}</span>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg"
                >
                  <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </motion.div>

                <h2 className="text-3xl font-bold text-gray-900 mb-3">Assessment Complete!</h2>
                <p className="text-gray-600 mb-10 text-lg">Here are your top 20 personalized career matches based on your responses:</p>

                {/* Results Grid */}
                <div className="space-y-4 max-h-[50vh] overflow-y-auto mb-8 pr-4">
                  {careerResults.map((result, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-5 text-left hover:from-purple-50 hover:to-purple-100 transition-all border border-gray-200 hover:border-purple-300"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-baseline space-x-3">
                          <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                          <h3 className="font-bold text-gray-900 text-lg">{result.title}</h3>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-purple-600 font-bold text-sm">Match:</span>
                          <span className="text-purple-600 font-bold text-lg">{result.match}</span>
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm mb-3">{result.desc}</p>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex space-x-2 flex-wrap gap-2">
                          {result.skills.map((skill, i) => (
                            <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                              {skill}
                            </span>
                          ))}
                        </div>
                        <span className="text-emerald-600 font-semibold">{result.salary}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      setShowQuiz(false);
                      setQuizCompleted(false);
                      setCurrentQuestion(0);
                    }}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Retake Quiz
                  </button>
                  <button
                    onClick={() => {
                      setShowBooking(true);
                      setShowQuiz(false);
                      setQuizCompleted(false);
                      setCurrentQuestion(0);
                    }}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    Book Counseling Session
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Booking Modal */}
      {showBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-8 max-w-lg w-full"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Book a Counseling Session</h2>
              <button onClick={() => setShowBooking(false)} className="text-gray-400 hover:text-gray-600">
                ×
              </button>
            </div>
            <form onSubmit={handleBooking} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
                <input type="text" required className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input type="email" required className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <input type="tel" required className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Date</label>
                <input type="date" required className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea rows={3} className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-purple-500" placeholder="What would you like to discuss?"></textarea>
              </div>
              <button type="submit" className="w-full py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors">
                Book Session
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Career Blogs */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Career Insights</h2>
              <p className="text-gray-500">Expert articles to guide your career decisions</p>
            </div>
            <Link to="#" className="hidden sm:flex items-center space-x-2 text-purple-600 font-medium">
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {blogs.map((blog, index) => (
              <motion.article
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
              >
                <img src={blog.image} alt={blog.title} className="w-full h-48 object-cover" />
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{blog.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{blog.excerpt}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{blog.author}</span>
                    <span>{blog.date}</span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
