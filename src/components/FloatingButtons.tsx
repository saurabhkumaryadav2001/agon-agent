import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, ArrowUp, Phone, Video, Brain, Flame } from 'lucide-react';

export default function FloatingButtons() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showQuickLinks, setShowQuickLinks] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Quick Links Toggle - Left Side */}
      <div className="fixed bottom-6 left-6 z-50">
        <div className="relative">
          <button
            onClick={() => setShowQuickLinks(!showQuickLinks)}
            className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 ${
              showQuickLinks 
                ? 'bg-gray-800 rotate-45' 
                : 'bg-gradient-to-br from-emerald-500 to-teal-600'
            }`}
            title="Quick Access"
          >
            <span className="text-white text-2xl font-bold">+</span>
          </button>
          
          {/* Quick Links Menu */}
          {showQuickLinks && (
            <div className="absolute bottom-16 left-0 space-y-2 animate-fade-in">
              <Link
                to="/live-classes"
                onClick={() => setShowQuickLinks(false)}
                className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-all hover:scale-105"
              >
                <Video className="w-5 h-5" />
                <span className="text-sm font-medium whitespace-nowrap">Live Classes</span>
              </Link>
              <Link
                to="/test-series"
                onClick={() => setShowQuickLinks(false)}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-500 text-white rounded-full shadow-lg hover:bg-indigo-600 transition-all hover:scale-105"
              >
                <Brain className="w-5 h-5" />
                <span className="text-sm font-medium whitespace-nowrap">Test Series</span>
              </Link>
              <Link
                to="/dpp"
                onClick={() => setShowQuickLinks(false)}
                className="flex items-center space-x-2 px-4 py-2 bg-orange-500 text-white rounded-full shadow-lg hover:bg-orange-600 transition-all hover:scale-105"
              >
                <Flame className="w-5 h-5" />
                <span className="text-sm font-medium whitespace-nowrap">Daily Practice</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Right Side Buttons */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-3">
        {/* Call Button */}
        <a
          href="tel:+917506486342"
          className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center shadow-lg hover:bg-blue-600 transition-all hover:scale-110"
          title="Call Us"
        >
          <Phone className="w-6 h-6 text-white" />
        </a>

        {/* WhatsApp Button */}
        <a
          href="https://wa.me/917506486342"
          target="_blank"
          rel="noopener noreferrer"
          className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 transition-all hover:scale-110"
          title="Chat on WhatsApp"
        >
          <MessageCircle className="w-6 h-6 text-white" />
        </a>

        {/* Scroll to Top Button */}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="w-14 h-14 bg-emerald-600 rounded-full flex items-center justify-center shadow-lg hover:bg-emerald-700 transition-all hover:scale-110 animate-fade-in"
            title="Scroll to Top"
          >
            <ArrowUp className="w-6 h-6 text-white" />
          </button>
        )}
      </div>
    </>
  );
}
