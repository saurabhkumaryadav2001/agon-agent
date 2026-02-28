import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Send, 
  Bot,
  Sparkles,
  User,
  Loader2
} from 'lucide-react';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: 'Hi! I\'m GrowBot 🤖 Welcome to Grow Educators! We have FREE Live Classes, Test Series with All India Ranking, Daily Practice Problems, and AI-powered Doubt Solving. How can I help you today?',
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageIdRef = useRef(1);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: `user-${messageIdRef.current++}`,
      text: inputText,
      isUser: true,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const botResponse: Message = {
        id: `bot-${messageIdRef.current++}`,
        text: getBotResponse(inputText),
        isUser: false,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const getBotResponse = (userText: string): string => {
    const lowerText = userText.toLowerCase();
    
    // Live Classes
    if (lowerText.includes('live') || lowerText.includes('stream') || lowerText.includes('youtube')) {
      return 'We have FREE Live Classes on YouTube! Join expert teachers for JEE, NEET & Board prep. Visit our Live Classes page to see upcoming sessions and recorded lectures. Never miss a class!';
    }
    
    // Test Series
    if (lowerText.includes('test series') || lowerText.includes('mock test') || lowerText.includes('mock exam') || lowerText.includes('ranking')) {
      return 'Our FREE Test Series includes full-length mock exams for JEE, NEET & MHT-CET with All India Ranking! Get detailed analysis, percentile scores, and compete with lakhs of students. Start now on our Test Series page!';
    }
    
    // DPP / Daily Practice
    if (lowerText.includes('dpp') || lowerText.includes('daily practice') || lowerText.includes('streak') || lowerText.includes('practice problem')) {
      return 'Build your skills with Daily Practice Problems (DPP)! Complete subject-wise questions daily, maintain your streak, and climb the leaderboard. Consistency is key to cracking exams. Check out the DPP section!';
    }
    
    // Blog / Articles
    if (lowerText.includes('blog') || lowerText.includes('article') || lowerText.includes('tips') || lowerText.includes('strategy')) {
      return 'Our Blog has expert tips, study strategies, and success stories! Get guidance on JEE/NEET preparation, time management, and career advice. Visit our Blog section for the latest articles!';
    }
    
    // Forum / Doubts / AI
    if (lowerText.includes('doubt') || lowerText.includes('question') || lowerText.includes('forum') || lowerText.includes('ask')) {
      return 'Got doubts? Our AI-Powered Doubt Forum gives you INSTANT answers! Just post your question and get an AI-generated response immediately, plus expert follow-ups. Try it on the Forum page!';
    }
    
    // Courses
    if (lowerText.includes('course') || lowerText.includes('class') || lowerText.includes('batch')) {
      return 'We offer comprehensive courses for JEE, NEET, MHT-CET, and all boards (CBSE, ICSE, Maharashtra). Features include video lectures, study material, live doubt sessions, and test series. Which exam are you preparing for?';
    }
    
    // Price / Fees
    if (lowerText.includes('price') || lowerText.includes('fee') || lowerText.includes('cost') || lowerText.includes('free')) {
      return 'Great news! Many features are FREE: Live Classes, Test Series with ranking, DPP, and AI Doubt Forum! Premium courses start from ₹999. Visit our Courses page for detailed pricing.';
    }
    
    // Study Material
    if (lowerText.includes('material') || lowerText.includes('notes') || lowerText.includes('pdf') || lowerText.includes('download')) {
      return 'We have study materials for all subjects: PYQs, revision notes, formula sheets, and video lectures. Visit our Study Material section to download. Also check out our PDF Tools for merging/splitting PDFs!';
    }
    
    // Quiz
    if (lowerText.includes('quiz') || lowerText.includes('practice')) {
      return 'Test your knowledge with our Quiz section! Take subject-wise quizzes, track your scores, and identify weak areas. For full mock exams with ranking, check out our Test Series!';
    }
    
    // Store / Books
    if (lowerText.includes('book') || lowerText.includes('store') || lowerText.includes('buy')) {
      return 'Our Store has quality books for JEE, NEET & Board exams at great prices! Browse our collection of new and second-hand books. Visit the Store page to explore!';
    }
    
    // Contact
    if (lowerText.includes('contact') || lowerText.includes('phone') || lowerText.includes('email') || lowerText.includes('address')) {
      return 'Reach us at:\n📞 7506486342 / 9768686953\n📧 sachin.b.yadav@1488gmail.com\n📍 Shop 16, Umang, Vasant Utsav, Thakur Village, Kandivali East, Mumbai - 400101';
    }
    
    // Dashboard / Account
    if (lowerText.includes('dashboard') || lowerText.includes('account') || lowerText.includes('profile')) {
      return 'Your Dashboard shows everything: enrolled courses, test scores with rankings, DPP streak, orders, and quiz history. Login to access your personalized learning dashboard!';
    }
    
    // Admin
    if (lowerText.includes('admin') || lowerText.includes('login')) {
      return 'Students can login from the Login page. Super Admin can access the admin panel by selecting "Super Admin Login" toggle on the login page.';
    }
    
    // Greetings
    if (lowerText.includes('hi') || lowerText.includes('hello') || lowerText.includes('hey')) {
      return 'Hello! Welcome to Grow Educators! 🎓 We offer FREE Live Classes, Test Series with All India Ranking, Daily Practice Problems, AI Doubt Solving, and much more! How can I help you today?';
    }
    
    // Thanks
    if (lowerText.includes('thank')) {
      return 'You\'re welcome! All the best for your preparation! Remember: Consistency + Smart Work = Success! 🚀 Feel free to ask anything else!';
    }
    
    // JEE specific
    if (lowerText.includes('jee') || lowerText.includes('iit')) {
      return 'For JEE preparation, we offer: Live Classes by IITian faculty, Full Mock Tests with AIR ranking, Daily Practice Problems, and comprehensive study material. Start your IIT journey with us!';
    }
    
    // NEET specific  
    if (lowerText.includes('neet') || lowerText.includes('medical') || lowerText.includes('mbbs')) {
      return 'For NEET preparation: Expert Biology, Physics & Chemistry classes, Full-length mock tests with All India Ranking, NCERT-focused study material, and daily practice. Your medical dream starts here!';
    }
    
    // Default response
    return 'I can help you with:\n• Live Classes (FREE on YouTube)\n• Test Series with All India Ranking\n• Daily Practice Problems (DPP)\n• AI Doubt Forum\n• Study Materials & Books\n• Course Information\n\nWhat would you like to know?';
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Chat Button - Right Middle */}
      <motion.button
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className={`fixed right-4 top-1/2 -translate-y-1/2 z-50 flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-l-2xl shadow-2xl hover:shadow-violet-500/30 transition-all ${
          isOpen ? 'hidden' : 'flex'
        }`}
      >
        <div className="relative">
          <Bot className="w-7 h-7" />
          <Sparkles className="w-3 h-3 absolute -top-1 -right-1 text-yellow-300" />
        </div>
        <div className="text-left">
          <p className="text-xs font-medium text-violet-200">Need Help?</p>
          <p className="text-sm font-bold">Ask AI</p>
        </div>
        <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-3 h-3 bg-violet-600 rotate-45"></div>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed right-4 top-1/2 -translate-y-1/2 z-50 w-96 max-w-[calc(100vw-2rem)]"
          >
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
              {/* Header */}
              <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center relative">
                    <Bot className="w-6 h-6 text-white" />
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-violet-600"></div>
                  </div>
                  <div>
                    <h3 className="font-bold text-white">GrowBot</h3>
                    <p className="text-xs text-violet-200">AI Assistant</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Messages */}
              <div className="h-80 overflow-y-auto p-4 bg-gray-50">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex mb-4 ${message.isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!message.isUser && (
                      <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <div
                      className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                        message.isUser
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-br-none'
                          : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-none'
                      }`}
                    >
                      {message.text}
                    </div>
                    {message.isUser && (
                      <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center ml-2 flex-shrink-0">
                        <User className="w-4 h-4 text-gray-600" />
                      </div>
                    )}
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex items-center space-x-2 text-gray-500 text-sm">
                    <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="bg-white px-4 py-2 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 flex items-center space-x-1">
                      <span>Typing</span>
                      <span className="flex space-x-0.5">
                        <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-1 h-1 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Replies */}
              <div className="px-4 py-2 bg-white border-t border-gray-100">
                <div className="flex flex-wrap gap-2">
                  {['Live Classes', 'Test Series', 'DPP', 'Doubts', 'Courses', 'Free Features'].map((reply) => (
                    <button
                      key={reply}
                      onClick={() => {
                        setInputText(`Tell me about ${reply}`);
                      }}
                      className="px-3 py-1.5 bg-violet-50 text-violet-700 text-xs rounded-full hover:bg-violet-100 transition-colors"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input */}
              <div className="p-4 bg-white border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2.5 bg-gray-100 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                  <button
                    onClick={handleSend}
                    disabled={!inputText.trim() || isTyping}
                    className="p-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isTyping ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-400 text-center mt-2">
                  Powered by Grow Educators AI
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
