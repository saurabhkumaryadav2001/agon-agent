import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { 
  Mail, Phone, MapPin, Send, Clock, CheckCircle, User,
  GraduationCap, BookOpen, MessageCircle, ChevronDown, PhoneCall,
  ExternalLink, Facebook, Instagram, Youtube, Linkedin, ArrowUp,
  MapIcon, Clock3, Award, Star, Users
} from 'lucide-react';

// EmailJS integration
const sendEmail = async (formData: any) => {
  try {
    // Use environment variable or default to localhost port 5001 for development
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
    const response = await fetch(`${API_URL}/api/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to send email');
    }

    return data;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

// Counter Animation Hook
const useCounter = (end: number, duration: number = 2000) => {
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

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isVisible, end, duration]);

  return { count, ref };
};

// Typing Effect Component
const TypingEffect = () => {
  const texts = ['Get Admission Info', 'Book Free Demo Class', 'Ask Fee Structure', 'Career Counseling'];
  const [currentText, setCurrentText] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const text = texts[currentText];
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setDisplayText(text.slice(0, displayText.length + 1));
        if (displayText === text) setTimeout(() => setIsDeleting(true), 2000);
      } else {
        setDisplayText(text.slice(0, displayText.length - 1));
        if (displayText === '') {
          setIsDeleting(false);
          setCurrentText((prev) => (prev + 1) % texts.length);
        }
      }
    }, isDeleting ? 50 : 100);

    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, currentText]);

  return (
    <div className="flex items-center justify-center space-x-2 text-emerald-100">
      <span className="text-xl">→</span>
      <span className="text-lg font-medium">{displayText}</span>
      <span className="w-0.5 h-6 bg-emerald-400 animate-pulse" />
    </div>
  );
};

// Counter Component
const Counter = ({ end, suffix = '', label, icon: Icon }: { end: number; suffix?: string; label: string; icon: any }) => {
  const { count, ref } = useCounter(end);
  return (
    <div ref={ref} className="flex items-center space-x-4 bg-white/10 backdrop-blur-sm rounded-2xl p-4">
      <Icon className="w-8 h-8 text-emerald-300" />
      <div>
        <h3 className="text-3xl font-bold text-white">{count}{suffix}</h3>
        <p className="text-emerald-200 text-sm">{label}</p>
      </div>
    </div>
  );
};

// FAQ Item Component
const FAQItem = ({ question, answer, isOpen, onClick }: { question: string; answer: string; isOpen: boolean; onClick: () => void }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="bg-white rounded-2xl shadow-md overflow-hidden"
  >
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
    >
      <span className="font-semibold text-gray-900 pr-4">{question}</span>
      <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
        <ChevronDown className="w-5 h-5 text-emerald-600 flex-shrink-0" />
      </motion.div>
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="px-6 pb-6 text-gray-600 leading-relaxed">
            {answer}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
);

// Action Card Component
const ActionCard = ({ icon: Icon, title, description, highlight, actionText, href, color }: any) => (
  <motion.div
    whileHover={{ y: -8, scale: 1.02 }}
    className={`bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border-t-4 ${color}`}
  >
    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${color.replace('border-', 'bg-').replace('500', '100')}`}>
      <Icon className={`w-8 h-8 ${color.replace('border-', 'text-')}`} />
    </div>
    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-500 mb-4">{description}</p>
    <div className="flex items-center space-x-2 text-gray-700 font-medium mb-6 p-3 bg-gray-50 rounded-xl">
      <Icon className="w-5 h-5" />
      <span>{highlight}</span>
    </div>
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
      className={`block w-full py-3 rounded-xl font-semibold text-center transition-all ${
        color.includes('emerald') 
          ? 'bg-emerald-600 text-white hover:bg-emerald-700' 
          : color.includes('green')
          ? 'bg-green-600 text-white hover:bg-green-700'
          : 'bg-gray-900 text-white hover:bg-gray-800'
      }`}
    >
      {actionText}
    </a>
  </motion.div>
);

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', studentClass: '', course: '', preferredTime: '', message: '', consent: false
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openFAQ, setOpenFAQ] = useState<number | null>(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -200]);

  const particles = useMemo(() => {
    // eslint-disable-next-line react-hooks/purity
    const particleData = [...Array(8)].map(() => ({
      xOffset: Math.random() * 20 - 10,
      duration: 3 + Math.random() * 2,
      delay: Math.random() * 2,
      top: Math.random() * 100,
      left: Math.random() * 100,
    }));
    // eslint-disable-next-line react-hooks/purity
    return particleData;
  }, []);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendEmail(formData);
      setSubmitted(true);
      // Reset form after 5 seconds
      setTimeout(() => {
        setFormData({
          name: '', phone: '', email: '', studentClass: '', course: '', preferredTime: '', message: '', consent: false
        });
        setSubmitted(false);
      }, 5000);
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to send inquiry. Please try again or contact us directly.'}`);
    } finally {
      setLoading(false);
    }
  };

  const faqs = [
    { question: 'What are the admission requirements?', answer: 'Admissions are based on a diagnostic test and personal interaction. For 10th and 12th, previous academic records are considered. No donation or capitation fee is charged. Walk-in admissions are welcome!' },
    { question: 'Do you provide study material?', answer: 'Yes! We provide comprehensive study material including printed notes, practice sheets, chapter-wise test series, previous year papers, and digital resources accessible through our student portal.' },
    { question: 'Can I attend a free demo class?', answer: 'Absolutely! We offer free demo classes for all courses. Contact us to schedule a demo class at your convenience. Experience our teaching methodology before enrolling.' },
    { question: 'What is the batch size?', answer: 'We maintain small batches of 20-25 students to ensure personalized attention for each student. This helps in better doubt clearing and individual focus on every student\'s progress.' },
    { question: 'Do you provide online classes?', answer: 'We primarily focus on offline coaching for better interaction. However, we provide recorded lectures and digital study material for revision. Special online support is available during exam season.' },
    { question: 'What payment options are available?', answer: 'We accept Cash, UPI (GPay, PhonePe, Paytm), Bank Transfer, and Cheque payments. Installment options are also available for annual courses. Contact us for detailed fee structure.' },
  ];

  const batches = [
    { course: '10th SSC', batch: 'Morning', time: '7:00 AM - 9:00 AM', days: 'Mon - Sat', icon: Sun },
    { course: '11th Science', batch: 'Afternoon', time: '2:00 PM - 4:00 PM', days: 'Mon - Sat', icon: CloudSun },
    { course: '12th Science', batch: 'Evening', time: '5:00 PM - 7:00 PM', days: 'Mon - Sat', icon: Moon },
    { course: 'NEET / JEE Crash', batch: 'Weekend', time: '10:00 AM - 2:00 PM', days: 'Sat - Sun', icon: Calendar },
    { course: 'Commerce 11th-12th', batch: 'Evening', time: '4:00 PM - 6:00 PM', days: 'Mon - Fri', icon: Moon },
    { course: 'Foundation (8th-9th)', batch: 'Morning', time: '9:00 AM - 11:00 AM', days: 'Mon - Sat', icon: Sun },
  ];

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Hero Section */}
      <section className="relative min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-emerald-900 overflow-hidden flex items-center">
        {/* Animated Blobs */}
        <motion.div style={{ y: y1 }} className="absolute top-20 left-10 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl" />
        <motion.div style={{ y: y2 }} className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        <motion.div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-500/10 rounded-full blur-3xl" />
        
        {/* Floating Particles */}
        {particles.map((particle, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white/20 rounded-full"
            animate={{
              y: [0, -30, 0],
              x: [0, particle.xOffset, 0],
              opacity: [0.2, 0.5, 0.2]
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay
            }}
            style={{
              top: `${particle.top}%`,
              left: `${particle.left}%`
            }}
          />
        ))}

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            {/* Badge */}
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-emerald-300 mb-8"
            >
              <PhoneCall className="w-4 h-4" />
              <span>We're here to help you succeed</span>
            </motion.div>

            {/* Title */}
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              Connect With{' '}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                Grow Educators
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
              Get personalized guidance for admissions, courses, and career counseling. 
              Our expert team responds within 30 minutes!
            </p>

            {/* Typing Effect */}
            <div className="mb-10">
              <TypingEffect />
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mb-16">
              <motion.a
                href="tel:7506486342"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 px-8 py-4 bg-emerald-600 text-white rounded-full font-semibold text-lg hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-500/30"
              >
                <Phone className="w-5 h-5" />
                <span>Call: 7506486342</span>
              </motion.a>
              <motion.a
                href="https://wa.me/917506486342?text=Hello%20Grow%20Educators!"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 px-8 py-4 bg-green-600 text-white rounded-full font-semibold text-lg hover:bg-green-700 transition-all shadow-lg hover:shadow-green-500/30"
              >
                <MessageCircle className="w-5 h-5" />
                <span>WhatsApp Us</span>
              </motion.a>
              <motion.a
                href="#contact-form"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 px-8 py-4 border-2 border-white/30 text-white rounded-full font-semibold text-lg hover:bg-white/10 transition-all"
              >
                <Mail className="w-5 h-5" />
                <span>Send Inquiry</span>
              </motion.a>
            </div>

            {/* Stats */}
            <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
              <Counter end={1000} suffix="+" label="Happy Students" icon={Users} />
              <Counter end={30} suffix=" min" label="Response Time" icon={Clock3} />
              <Counter end={98} suffix="%" label="Success Rate" icon={Star} />
            </div>
          </motion.div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#f9fafb"/>
          </svg>
        </div>
      </section>

      {/* Trust Marquee */}
      <div className="bg-gray-100 py-4 overflow-hidden">
        <motion.div 
          className="flex space-x-8 whitespace-nowrap"
          animate={{ x: [0, -1000] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex space-x-8">
              {['1000+ Students Enrolled', '98% Success Rate', '4.9★ Google Rating', 'Best Coaching in Kandivali', '30 Min Response Time', 'Expert Faculty Team', 'Free Study Material', 'Small Batch Size'].map((item) => (
                <div key={item} className="flex items-center space-x-2 text-gray-600">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      </div>

      {/* Quick Actions */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mb-4">
              <Award className="w-4 h-4" />
              <span>Quick Connect</span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Reach Us <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Instantly</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Choose the most convenient way to connect with us. We're available 7 days a week!</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <ActionCard
              icon={Phone}
              title="Call for Admission"
              description="Speak directly with our admission counselor"
              highlight="7506486342"
              actionText="Call Now"
              href="tel:7506486342"
              color="border-emerald-500"
            />
            <ActionCard
              icon={MessageCircle}
              title="WhatsApp Chat"
              description="Get instant replies on WhatsApp"
              highlight="Quick Response"
              actionText="Chat Now"
              href="https://wa.me/917506486342"
              color="border-green-500"
            />
            <ActionCard
              icon={Mail}
              title="Email Us"
              description="Send detailed queries via email"
              highlight="24hr Reply"
              actionText="Send Email"
              href="#contact-form"
              color="border-blue-500"
            />
            <ActionCard
              icon={MapPin}
              title="Visit Center"
              description="Walk-in for free counseling session"
              highlight="7AM - 9PM"
              actionText="Get Directions"
              href="#map-section"
              color="border-purple-500"
            />
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section id="contact-form" className="py-20 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mb-4">
              <Send className="w-4 h-4" />
              <span>Send Inquiry</span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Get In Touch <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">With Us</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Fill the form and our team will contact you within 24 hours</p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Contact Info Card */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 text-white"
            >
              <h3 className="text-2xl font-bold mb-2">Contact Information</h3>
              <p className="text-gray-400 mb-8">Reach out to us through any of these channels</p>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Our Location</h4>
                    <p className="text-gray-400 text-sm">
                      Shop No. 16, Umang, Vasant Utsav,<br />
                      Thakur Village, Kandivali East,<br />
                      Mumbai - 400101
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Phone Numbers</h4>
                    <p className="text-gray-400 text-sm">
                      <a href="tel:7506486342" className="hover:text-emerald-400 transition-colors">7506486342</a> (Primary)<br />
                      <a href="tel:9768686953" className="hover:text-emerald-400 transition-colors">9768686953</a> (Secondary)
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Email Address</h4>
                    <p className="text-gray-400 text-sm">
                      <a href="mailto:sachin.b.yadav@1448.gmail.com" className="hover:text-emerald-400 transition-colors">
                        sachin.b.yadav@1448.gmail.com
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Operating Hours</h4>
                    <p className="text-gray-400 text-sm">
                      Mon - Sun: 7:00 AM - 9:00 PM<br />
                      Admissions: 10:00 AM - 7:00 PM
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div className="mt-8 pt-8 border-t border-gray-700">
                <div className="flex space-x-4">
                  {[Facebook, Instagram, Youtube, Linkedin].map((Icon, i) => (
                    <a
                      key={i}
                      href="#"
                      className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center hover:bg-emerald-600 transition-colors"
                    >
                      <Icon className="w-5 h-5" />
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Form Card */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl shadow-xl p-8"
            >
              {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <User className="w-4 h-4 inline mr-1" /> Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Phone className="w-4 h-4 inline mr-1" /> Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Enter WhatsApp number"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Mail className="w-4 h-4 inline mr-1" /> Email Address
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Enter email (optional)"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <GraduationCap className="w-4 h-4 inline mr-1" /> Student's Class *
                      </label>
                      <select
                        required
                        value={formData.studentClass}
                        onChange={(e) => setFormData({...formData, studentClass: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">Select class</option>
                        {['8th Standard', '9th Standard', '10th SSC', '11th Science', '12th Science', '11th Commerce', '12th Commerce', 'NEET Aspirant', 'JEE Aspirant', 'Dropper'].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <BookOpen className="w-4 h-4 inline mr-1" /> Course Interested *
                      </label>
                      <select
                        required
                        value={formData.course}
                        onChange={(e) => setFormData({...formData, course: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">Select a course</option>
                        {['10th SSC Board', '11th Science (HSC)', '12th Science (HSC)', 'NEET Preparation', 'JEE Preparation', 'MHT-CET Crash Course', 'Commerce (11th-12th)', 'Crash Course', 'Foundation Course (8th-9th)'].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Clock className="w-4 h-4 inline mr-1" /> Preferred Contact Time
                      </label>
                      <select
                        value={formData.preferredTime}
                        onChange={(e) => setFormData({...formData, preferredTime: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="">Any time</option>
                        <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                        <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
                        <option value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MessageCircle className="w-4 h-4 inline mr-1" /> Your Message / Query *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Tell us about your requirements..."
                    />
                  </div>

                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="consent"
                      checked={formData.consent}
                      onChange={(e) => setFormData({...formData, consent: e.target.checked})}
                      className="w-5 h-5 text-emerald-600 rounded mt-1"
                    />
                    <label htmlFor="consent" className="text-sm text-gray-600">
                      I agree to receive admission updates, course information, and promotional messages via WhatsApp/Call from Grow Educators.
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>Send Inquiry</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Thank You, {formData.name}! 🎉</h3>
                  <p className="text-gray-600 mb-6">Your inquiry has been submitted successfully. Our team will contact you within 24 hours.</p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <a
                      href={`https://wa.me/917506486342?text=Hello! I'm ${formData.name} and I just submitted an inquiry for ${formData.course}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"
                    >
                      <MessageCircle className="w-5 h-5" />
                      <span>Send on WhatsApp</span>
                    </a>
                    <a href="tel:7506486342" className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors">
                      <Phone className="w-5 h-5" />
                      <span>Call Now</span>
                    </a>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section id="map-section" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mb-4">
              <MapIcon className="w-4 h-4" />
              <span>Our Location</span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Find Us <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Here</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">Visit our center in Kandivali East for a free counseling session</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl overflow-hidden shadow-xl"
          >
            <div className="aspect-video relative">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3767.456132716935!2d72.86234947477685!3d19.206865547463507!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7b745d5b7c4bd%3A0xde2f38d642ffaf23!2sKandivali%20East%2C%20Mumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0"
              />
            </div>
            <div className="bg-gray-900 text-white p-6 flex flex-col md:flex-row items-center justify-between">
              <div className="flex items-center space-x-4 mb-4 md:mb-0">
                <MapPin className="w-6 h-6 text-emerald-400" />
                <p>Shop No. 16, Umang, Vasant Utsav, Thakur Village, Kandivali East, Mumbai - 400101</p>
              </div>
              <a
                href="https://maps.app.goo.gl/JsuyjNpoeQCpsHZHA"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 px-6 py-3 bg-emerald-600 rounded-xl font-medium hover:bg-emerald-700 transition-colors"
              >
                <ExternalLink className="w-5 h-5" />
                <span>Get Directions</span>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Batch Timings */}
      <section className="py-20 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 md:p-12 text-white"
          >
            <h2 className="text-3xl font-bold mb-2 flex items-center">
              <Clock className="w-8 h-8 mr-3 text-emerald-400" />
              Current Batch Timings (2024-25)
            </h2>
            <p className="text-gray-400 mb-8">Choose a batch that fits your schedule</p>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-4 px-4">Course</th>
                    <th className="text-left py-4 px-4">Batch</th>
                    <th className="text-left py-4 px-4">Timings</th>
                    <th className="text-left py-4 px-4">Days</th>
                  </tr>
                </thead>
                <tbody>
                  {batches.map((batch, index) => (
                    <tr key={index} className="border-b border-gray-700/50 hover:bg-white/5 transition-colors">
                      <td className="py-4 px-4 font-semibold">{batch.course}</td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-sm">
                          <batch.icon className="w-4 h-4 mr-1" />
                          {batch.batch}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-300">{batch.time}</td>
                      <td className="py-4 px-4 text-gray-300">{batch.days}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium mb-4">
              <HelpCircle className="w-4 h-4" />
              <span>FAQ</span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Questions</span>
            </h2>
            <p className="text-gray-500">Find quick answers to common queries about admissions and courses</p>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <FAQItem
                key={index}
                question={faq.question}
                answer={faq.answer}
                isOpen={openFAQ === index}
                onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-gray-900 via-gray-800 to-emerald-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-20" />
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto px-4 text-center relative z-10"
        >
          <motion.span 
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-6xl mb-6 block"
          >
            🚀
          </motion.span>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Join 1000+ students who trust Grow Educators for their academic success. Book a free demo class today!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <motion.a
              href="tel:7506486342"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center space-x-2 px-8 py-4 bg-emerald-600 text-white rounded-full font-semibold text-lg hover:bg-emerald-700 transition-all shadow-lg"
            >
              <Phone className="w-5 h-5" />
              <span>Call: 7506486342</span>
            </motion.a>
            <motion.a
              href="https://wa.me/917506486342?text=Hello! I want to book a free demo class."
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center space-x-2 px-8 py-4 border-2 border-white/30 text-white rounded-full font-semibold text-lg hover:bg-white/10 transition-all"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Book Free Demo</span>
            </motion.a>
          </div>
        </motion.div>
      </section>

      {/* Floating WhatsApp Button */}
      <motion.a
        href="https://wa.me/917506486342?text=Hello%20Grow%20Educators!"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <MessageCircle className="w-7 h-7 text-white" />
      </motion.a>

      {/* Scroll to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-24 right-6 z-50 w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center shadow-lg hover:bg-emerald-700 transition-colors"
          >
            <ArrowUp className="w-5 h-5 text-white" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

// Additional icons needed
const Sun = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

const CloudSun = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 2v2M4.93 4.93l1.41 1.41M20.07 4.93l-1.41 1.41M19 12h2M5 12H3M16.24 7.76l-.71-.71M7.76 7.76l.71-.71" />
    <path d="M16 16a5 5 0 0 0-10 0" />
    <path d="M20 16a3 3 0 0 0-3-3h-1a5 5 0 0 0-10 0H5a3 3 0 0 0 0 6h15a3 3 0 0 0 0-6z" />
  </svg>
);

const Moon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const Calendar = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const HelpCircle = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

import { AnimatePresence } from 'framer-motion';
