import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video, Calendar, Clock, Play, Radio, ChevronRight,
  Filter, Search, X, Eye, BookOpen,
} from 'lucide-react';
import { useApp, type LiveClass } from '../context/AppContext';

type Tab = 'live' | 'upcoming' | 'recorded';

export default function LiveClasses() {
  const { liveClasses, fetchLiveClasses, apiUrl } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedClass, setSelectedClass] = useState<LiveClass | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchLiveClasses();
  }, []);

  const subjects = ['All', 'Physics', 'Chemistry', 'Mathematics', 'Biology'];
  const levels = ['All', 'JEE', 'NEET', 'Board', 'Other'];

  const now = new Date();

  const filteredClasses = useMemo(() => {
    return liveClasses.filter((cls) => {
      const matchesSearch = cls.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cls.instructor.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSubject = selectedSubject === 'All' || cls.subject === selectedSubject;
      const matchesLevel = selectedLevel === 'All' || cls.level === selectedLevel;
      
      const scheduledTime = new Date(cls.scheduledTime);
      let matchesTab = false;
      
      if (activeTab === 'live') {
        matchesTab = cls.isLive;
      } else if (activeTab === 'upcoming') {
        matchesTab = !cls.isLive && scheduledTime > now;
      } else {
        matchesTab = !cls.isLive && scheduledTime < now;
      }
      
      return matchesSearch && matchesSubject && matchesLevel && matchesTab;
    });
  }, [liveClasses, searchQuery, selectedSubject, selectedLevel, activeTab]);

  const liveNowCount = liveClasses.filter((c) => c.isLive).length;

  const getYouTubeEmbedUrl = (url: string) => {
    const videoIdMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|live\/)|youtu\.be\/)([^?&]+)/);
    if (videoIdMatch) {
      return `https://www.youtube.com/embed/${videoIdMatch[1]}?autoplay=1`;
    }
    return url;
  };

  const incrementViewCount = async (classId: string) => {
    try {
      await fetch(`${apiUrl}/live-classes/${classId}/view`, { method: 'PUT' });
    } catch { /* ignore */ }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimeUntil = (dateString: string) => {
    const target = new Date(dateString);
    const diff = target.getTime() - now.getTime();
    if (diff < 0) return 'Started';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `In ${days} day${days > 1 ? 's' : ''}`;
    }
    if (hours > 0) return `In ${hours}h ${minutes}m`;
    return `In ${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-red-500 via-rose-500 to-pink-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white mb-6">
              <Video className="w-5 h-5" />
              <span className="font-medium">Live Classes</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
              Learn from Expert Teachers
            </h1>
            <p className="text-lg text-white/90 max-w-2xl mx-auto mb-8">
              Join live interactive sessions with top educators. Ask questions in real-time and ace your exams!
            </p>
            
            {liveNowCount > 0 && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTab('live')}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-white text-red-600 rounded-xl font-semibold shadow-lg"
              >
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                <span>{liveNowCount} Class{liveNowCount > 1 ? 'es' : ''} Live Now</span>
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Tabs & Filters */}
      <section className="sticky top-16 z-30 bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between py-4 space-y-4 md:space-y-0">
            {/* Tabs */}
            <div className="flex space-x-1 bg-gray-100 rounded-xl p-1">
              {[
                { id: 'live', label: 'Live Now', icon: Radio },
                { id: 'upcoming', label: 'Upcoming', icon: Calendar },
                { id: 'recorded', label: 'Recorded', icon: Play },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as Tab)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-white text-red-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'live' && liveNowCount > 0 && (
                    <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs rounded-full">
                      {liveNowCount}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Search & Filter */}
            <div className="flex items-center space-x-2">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search classes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2 rounded-xl border ${
                  showFilters ? 'bg-red-50 border-red-200 text-red-600' : 'border-gray-200 text-gray-600'
                }`}
              >
                <Filter className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden pb-4"
              >
                <div className="flex flex-wrap gap-4">
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    {subjects.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <select
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    {levels.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Classes Grid */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredClasses.length === 0 ? (
            <div className="text-center py-16">
              <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                {activeTab === 'live' ? 'No Live Classes Right Now' : 
                 activeTab === 'upcoming' ? 'No Upcoming Classes' : 'No Recorded Sessions'}
              </h3>
              <p className="text-gray-400">Check back later for new sessions!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredClasses.map((cls) => (
                <motion.div
                  key={cls.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4 }}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-gradient-to-br from-gray-800 to-gray-900">
                    {cls.thumbnail ? (
                      <img src={cls.thumbnail} alt={cls.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Video className="w-16 h-16 text-gray-600" />
                      </div>
                    )}
                    
                    {/* Status Badge */}
                    {cls.isLive ? (
                      <div className="absolute top-3 left-3 flex items-center space-x-1 px-3 py-1 bg-red-500 text-white rounded-full text-sm font-medium">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                        </span>
                        <span>LIVE</span>
                      </div>
                    ) : activeTab === 'upcoming' ? (
                      <div className="absolute top-3 left-3 px-3 py-1 bg-amber-500 text-white rounded-full text-sm font-medium">
                        {getTimeUntil(cls.scheduledTime)}
                      </div>
                    ) : (
                      <div className="absolute top-3 left-3 px-3 py-1 bg-gray-700 text-white rounded-full text-sm font-medium">
                        Recorded
                      </div>
                    )}

                    {/* Level Badge */}
                    <div className="absolute top-3 right-3 px-3 py-1 bg-black/50 backdrop-blur-sm text-white rounded-full text-sm">
                      {cls.level}
                    </div>

                    {/* Play Overlay */}
                    <button
                      onClick={() => {
                        setSelectedClass(cls);
                        incrementViewCount(cls.id);
                      }}
                      className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity"
                    >
                      <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
                        <Play className="w-8 h-8 text-red-600 ml-1" />
                      </div>
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <span className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-sm font-medium">
                        {cls.subject}
                      </span>
                      <div className="flex items-center text-gray-400 text-sm">
                        <Eye className="w-4 h-4 mr-1" />
                        {cls.viewCount}
                      </div>
                    </div>
                    
                    <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{cls.title}</h3>
                    
                    <div className="flex items-center text-gray-500 text-sm mb-4">
                      <BookOpen className="w-4 h-4 mr-1" />
                      <span>{cls.instructor}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>{formatDate(cls.scheduledTime)}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        <span>{cls.duration} min</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedClass(cls);
                        incrementViewCount(cls.id);
                      }}
                      className="w-full mt-4 py-3 bg-gradient-to-r from-red-500 to-rose-500 text-white rounded-xl font-semibold hover:shadow-lg transition-shadow"
                    >
                      {cls.isLive ? 'Join Live' : activeTab === 'upcoming' ? 'Set Reminder' : 'Watch Recording'}
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Video Player Modal */}
      <AnimatePresence>
        {selectedClass && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedClass(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedClass(null)}
                className="absolute -top-12 right-0 text-white hover:text-red-400 transition-colors"
              >
                <X className="w-8 h-8" />
              </button>
              
              <div className="aspect-video bg-black rounded-2xl overflow-hidden">
                <iframe
                  src={getYouTubeEmbedUrl(selectedClass.youtubeUrl)}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              
              <div className="mt-4 text-white">
                <h2 className="text-2xl font-bold mb-2">{selectedClass.title}</h2>
                <div className="flex items-center space-x-4 text-gray-300">
                  <span>{selectedClass.instructor}</span>
                  <span>•</span>
                  <span>{selectedClass.subject}</span>
                  <span>•</span>
                  <span>{selectedClass.level}</span>
                </div>
                {selectedClass.description && (
                  <p className="mt-4 text-gray-400">{selectedClass.description}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
