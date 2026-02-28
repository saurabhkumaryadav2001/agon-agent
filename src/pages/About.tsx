import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Award, Users, BookOpen, Target, Heart, Lightbulb, ArrowRight,
  Play, Video, Brain, Flame, MessageSquare, Sparkles, GraduationCap,
  Trophy, Star, Globe, Shield, Zap,
  Quote, ChevronLeft, ChevronRight, MapPin, Phone, Mail,
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Animated counter hook
function useCountUp(end: number, duration: number = 2000) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [isVisible, end, duration]);

  return { count, ref };
}

export default function About() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const stats = [
    { value: 50000, suffix: '+', label: 'Happy Students', icon: Users },
    { value: 500, suffix: '+', label: 'Video Lectures', icon: Video },
    { value: 95, suffix: '%', label: 'Success Rate', icon: Trophy },
    { value: 10, suffix: '+', label: 'Years Experience', icon: Award },
  ];

  const features = [
    {
      icon: Video,
      title: 'FREE Live Classes',
      description: 'Join expert teachers on YouTube Live for interactive learning sessions.',
      color: 'bg-red-500',
      link: '/live-classes',
    },
    {
      icon: Brain,
      title: 'Test Series with AIR',
      description: 'Full mock exams with All India Ranking and detailed analysis.',
      color: 'bg-indigo-500',
      link: '/test-series',
    },
    {
      icon: Flame,
      title: 'Daily Practice (DPP)',
      description: 'Build consistency with daily problems and streak tracking.',
      color: 'bg-orange-500',
      link: '/dpp',
    },
    {
      icon: Sparkles,
      title: 'AI Doubt Solving',
      description: 'Get instant AI-powered answers to your questions 24/7.',
      color: 'bg-purple-500',
      link: '/forum',
    },
    {
      icon: BookOpen,
      title: 'Study Materials',
      description: 'Comprehensive notes, PYQs, and video lectures for all subjects.',
      color: 'bg-blue-500',
      link: '/study-material',
    },
    {
      icon: GraduationCap,
      title: 'Expert Courses',
      description: 'Structured courses by IITians and doctors for JEE/NEET.',
      color: 'bg-emerald-500',
      link: '/courses',
    },
  ];

  const values = [
    {
      icon: Heart,
      title: 'Student First',
      description: 'Every decision is centered around student success and growth.',
    },
    {
      icon: Lightbulb,
      title: 'Innovation',
      description: 'We constantly evolve with AI and technology to enhance learning.',
    },
    {
      icon: Shield,
      title: 'Trust & Quality',
      description: 'We deliver what we promise with transparent, quality education.',
    },
    {
      icon: Globe,
      title: 'Accessibility',
      description: 'Quality education for every student, regardless of background.',
    },
  ];

  const testimonials = [
    {
      name: 'Rahul Sharma',
      role: 'JEE Advanced - AIR 234',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
      text: 'Grow Educators transformed my preparation. The test series with All India Ranking helped me benchmark my performance. Their daily practice problems kept me consistent throughout my journey.',
      rating: 5,
    },
    {
      name: 'Priya Patel',
      role: 'NEET - AIR 567',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
      text: 'The AI doubt solving feature was a game-changer! Getting instant answers at 2 AM during revision saved me countless hours. The live classes are excellent too.',
      rating: 5,
    },
    {
      name: 'Arjun Kumar',
      role: 'MHT-CET - 99.2 Percentile',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
      text: 'Started with zero knowledge of competitive exams. The structured courses and mentorship from Grow Educators helped me crack MHT-CET with flying colors!',
      rating: 5,
    },
    {
      name: 'Sneha Gupta',
      role: 'JEE Mains - 99.1 Percentile',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
      text: 'Best investment I made for my future. The streak system kept me motivated, and the quality of questions in their test series matches actual JEE level perfectly.',
      rating: 5,
    },
  ];

  const timeline = [
    { year: '2014', title: 'The Beginning', description: 'Started as offline coaching in Mumbai with just 15 students.' },
    { year: '2017', title: 'Going Digital', description: 'Launched online courses and expanded to 5,000+ students.' },
    { year: '2020', title: 'Tech Revolution', description: 'Introduced AI-powered learning and live classes during pandemic.' },
    { year: '2023', title: 'National Reach', description: 'Crossed 50,000 students with test series and ranking system.' },
    { year: '2024', title: 'AI Integration', description: 'Launched AI Doubt Solving, DPP streak system, and more.' },
  ];

  const team = [
    {
      name: 'Sachin Yadav',
      role: 'Founder & CEO',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
      bio: 'Educator with 10+ years of experience in JEE/NEET coaching.',
    },
    {
      name: 'Dr. Priya Sharma',
      role: 'Academic Director',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
      bio: 'PhD in Education, expert in curriculum development.',
    },
    {
      name: 'Amit Patel',
      role: 'Head of Technology',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
      bio: 'Building innovative EdTech solutions for the future.',
    },
  ];

  const faqs = [
    {
      question: 'Are the Live Classes really FREE?',
      answer: 'Yes! All our YouTube Live Classes are completely free. We believe quality education should be accessible to everyone. Premium features like test series analytics and personalized mentorship are available at affordable prices.',
    },
    {
      question: 'How does the All India Ranking work?',
      answer: 'When you take our mock tests, your score is compared with all students who attempted the same test. You get your rank, percentile, and detailed analysis showing where you stand nationally.',
    },
    {
      question: 'What is the DPP Streak system?',
      answer: 'Daily Practice Problems (DPP) come with a streak tracker. Complete problems daily to build your streak. Longer streaks appear on leaderboards, motivating consistent practice - the key to cracking competitive exams.',
    },
    {
      question: 'How accurate is the AI Doubt Solving?',
      answer: 'Our AI is trained on JEE/NEET patterns and provides instant, accurate responses. For complex doubts, expert teachers review and respond within hours. It\'s available 24/7!',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 py-20 lg:py-32 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white mb-6">
              <Sparkles className="w-5 h-5 text-yellow-300" />
              <span className="font-medium">Trusted by 50,000+ Students</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6">
              Transforming Dreams Into
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                Success Stories
              </span>
            </h1>
            <p className="text-lg lg:text-xl text-emerald-100 mb-8 max-w-3xl mx-auto">
              India's fastest-growing EdTech platform offering FREE Live Classes, 
              All India Ranking Test Series, AI-powered Doubt Solving, and much more.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/register"
                className="px-8 py-4 bg-white text-emerald-600 font-bold rounded-xl hover:shadow-2xl hover:scale-105 transition-all flex items-center space-x-2"
              >
                <span>Start Learning FREE</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/live-classes"
                className="px-8 py-4 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 hover:shadow-lg transition-all flex items-center space-x-2"
              >
                <Play className="w-5 h-5" />
                <span>Watch Live Classes</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-8 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const { count, ref } = useCountUp(stat.value);
              return (
                <motion.div
                  key={stat.label}
                  ref={ref}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center py-6"
                >
                  <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                    <stat.icon className="w-7 h-7 text-emerald-600" />
                  </div>
                  <p className="text-3xl lg:text-4xl font-bold text-gray-900">
                    {count}{stat.suffix}
                  </p>
                  <p className="text-gray-500 font-medium">{stat.label}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 lg:p-12 text-white"
            >
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-2xl lg:text-3xl font-bold mb-4">Our Mission</h3>
              <p className="text-emerald-100 text-lg leading-relaxed">
                To democratize quality education by making world-class learning resources 
                accessible to every student in India, regardless of their geographical location 
                or economic background. We believe that talent is universal, but opportunity is not 
                — and we're here to change that.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl p-8 lg:p-12 text-white"
            >
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                <Lightbulb className="w-8 h-8" />
              </div>
              <h3 className="text-2xl lg:text-3xl font-bold mb-4">Our Vision</h3>
              <p className="text-purple-100 text-lg leading-relaxed">
                To become India's most trusted education partner, empowering 1 million students 
                by 2030. We envision a future where every student has access to personalized 
                AI-powered learning, expert mentorship, and a supportive community to help them 
                achieve their dreams.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* What We Offer */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-emerald-600 font-semibold uppercase tracking-wide">Our Platform</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mt-2 mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Comprehensive tools and resources designed for JEE, NEET, and Board exam preparation
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={feature.link}
                  className="block bg-gray-50 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all group"
                >
                  <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">{feature.description}</p>
                  <div className="mt-4 flex items-center text-emerald-600 font-medium">
                    <span>Learn more</span>
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="py-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-emerald-400 font-semibold uppercase tracking-wide">Our Journey</span>
            <h2 className="text-3xl lg:text-4xl font-bold mt-2 mb-4">10 Years of Excellence</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              From a small coaching center to India's leading EdTech platform
            </p>
          </div>
          <div className="relative">
            {/* Timeline Line */}
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-emerald-600/30 -translate-y-1/2" />
            <div className="grid lg:grid-cols-5 gap-8">
              {timeline.map((item, index) => (
                <motion.div
                  key={item.year}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="relative"
                >
                  <div className="hidden lg:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-emerald-500 rounded-full border-4 border-gray-900 z-10" />
                  <div className={`bg-gray-800 rounded-2xl p-6 ${index % 2 === 0 ? 'lg:mb-20' : 'lg:mt-20'}`}>
                    <span className="text-emerald-400 font-bold text-2xl">{item.year}</span>
                    <h3 className="text-xl font-bold mt-2 mb-2">{item.title}</h3>
                    <p className="text-gray-400 text-sm">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-emerald-600 font-semibold uppercase tracking-wide">Our Values</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mt-2 mb-4">
              What We Stand For
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-6 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <value.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-emerald-600 font-semibold uppercase tracking-wide">Success Stories</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mt-2 mb-4">
              Students Who Made It
            </h2>
            <p className="text-gray-500">Real results from real students</p>
          </div>
          
          <div className="relative max-w-4xl mx-auto">
            <motion.div
              key={activeTestimonial}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-3xl p-8 lg:p-12 shadow-xl"
            >
              <Quote className="w-12 h-12 text-emerald-200 mb-6" />
              <p className="text-xl lg:text-2xl text-gray-700 leading-relaxed mb-8">
                "{testimonials[activeTestimonial].text}"
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <img
                    src={testimonials[activeTestimonial].image}
                    alt={testimonials[activeTestimonial].name}
                    className="w-16 h-16 rounded-full object-cover border-4 border-emerald-100"
                  />
                  <div>
                    <h4 className="font-bold text-gray-900">{testimonials[activeTestimonial].name}</h4>
                    <p className="text-emerald-600 font-medium">{testimonials[activeTestimonial].role}</p>
                  </div>
                </div>
                <div className="flex space-x-1">
                  {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Navigation */}
            <div className="flex justify-center mt-8 space-x-4">
              <button
                onClick={() => setActiveTestimonial((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
                className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl hover:bg-emerald-50 transition-all"
              >
                <ChevronLeft className="w-6 h-6 text-gray-600" />
              </button>
              <div className="flex items-center space-x-2">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveTestimonial(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      activeTestimonial === index ? 'bg-emerald-600 w-6' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={() => setActiveTestimonial((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
                className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl hover:bg-emerald-50 transition-all"
              >
                <ChevronRight className="w-6 h-6 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-emerald-600 font-semibold uppercase tracking-wide">Our Team</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mt-2 mb-4">
              Meet the Experts
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Passionate educators dedicated to your success
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-50 rounded-2xl overflow-hidden hover:shadow-xl transition-shadow group"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900">{member.name}</h3>
                  <p className="text-emerald-600 font-medium mb-2">{member.role}</p>
                  <p className="text-gray-600 text-sm">{member.bio}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-emerald-600 font-semibold uppercase tracking-wide">FAQs</span>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mt-2 mb-4">
              Common Questions
            </h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-md"
              >
                <h3 className="font-bold text-gray-900 text-lg mb-3 flex items-start">
                  <span className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center mr-3 flex-shrink-0 text-sm font-bold">
                    Q
                  </span>
                  {faq.question}
                </h3>
                <p className="text-gray-600 ml-11">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="text-white">
                <h2 className="text-3xl lg:text-4xl font-bold mb-4">Get in Touch</h2>
                <p className="text-emerald-100 mb-8">
                  Have questions? We're here to help you succeed in your academic journey.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-medium">Our Address</p>
                      <p className="text-emerald-100 text-sm">Shop 16, Umang, Vasant Utsav, Thakur Village, Kandivali East, Mumbai - 400101</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Phone className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-medium">Phone</p>
                      <p className="text-emerald-100 text-sm">7506486342 / 9768686953</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Mail className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-emerald-100 text-sm">sachin.b.yadav@1488gmail.com</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col space-y-4">
                <Link
                  to="/contact"
                  className="w-full py-4 bg-white text-emerald-600 font-bold rounded-xl text-center hover:shadow-lg transition-all"
                >
                  Send Us a Message
                </Link>
                <a
                  href="https://wa.me/917506486342"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 bg-green-500 text-white font-bold rounded-xl text-center hover:bg-green-600 transition-all flex items-center justify-center space-x-2"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Zap className="w-16 h-16 mx-auto mb-6 text-yellow-300" />
            <h2 className="text-3xl lg:text-5xl font-bold mb-4">
              Ready to Transform Your Future?
            </h2>
            <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
              Join 50,000+ students who are already learning smarter with Grow Educators. 
              Start with FREE Live Classes today!
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/register"
                className="px-10 py-4 bg-white text-purple-600 font-bold rounded-xl hover:shadow-2xl hover:scale-105 transition-all"
              >
                Create Free Account
              </Link>
              <Link
                to="/courses"
                className="px-10 py-4 bg-purple-500/30 backdrop-blur-sm text-white border-2 border-white/30 font-bold rounded-xl hover:bg-purple-500/50 transition-all"
              >
                Explore Courses
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
