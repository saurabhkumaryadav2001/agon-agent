import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Plus, 
  Search, 
  Flame, 
  Clock, 
  Tag,
  MessageCircle,
  Sparkles,
  Loader2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import ForumPostCard from '../components/ForumPostCard';

export default function Forum() {
  const { forumPosts, fetchForumPosts, token, apiUrl, user } = useApp();
  const [activeTab, setActiveTab] = useState<'latest' | 'popular' | 'unanswered'>('latest');
  const [showAskForm, setShowAskForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [forumStats, setForumStats] = useState({ totalQuestions: 0, totalAnswers: 0, activeUsers: 0, expertAnswers: 0 });

  const categories = ['All', 'Physics', 'Chemistry', 'Mathematics', 'Biology', 'General'];

  useEffect(() => {
    fetch(`${apiUrl}/forum/stats`)
      .then(r => r.json())
      .then(setForumStats)
      .catch(() => {});
  }, [apiUrl]);

  const filteredPosts = (forumPosts || []).filter((post) => {
    if (!post) return false;
    const matchesSearch = (post.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (post.content || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const [askForm, setAskForm] = useState({
    title: '',
    category: '',
    content: '',
    isPaid: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleTabChange = (tab: 'latest' | 'popular' | 'unanswered') => {
    setActiveTab(tab);
    fetchForumPosts(tab === 'latest' ? undefined : tab);
  };

  const handlePostUpdate = () => {
    fetchForumPosts(activeTab === 'latest' ? undefined : activeTab);
  };

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      alert('Please login to ask a question');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${apiUrl}/forum`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: askForm.title,
          content: askForm.content,
          category: askForm.category,
        }),
      });

      if (res.ok) {
        await fetchForumPosts();
        setShowAskForm(false);
        setAskForm({ title: '', category: '', content: '', isPaid: false });
        alert('Your question has been posted! Our AI tutor has provided an instant response.');
      } else {
        const error = await res.json();
        alert(error.error || 'Failed to post question');
      }
    } catch (err) {
      console.error('Error posting question:', err);
      alert('Failed to post question. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl lg:text-5xl font-bold text-white mb-4"
            >
              Student Forum
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-emerald-100 max-w-2xl mx-auto"
            >
              Connect with fellow students, ask questions, and get expert answers
            </motion.p>
          </div>
        </div>
      </section>

      {/* Search & Action */}
      <section className="py-8 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search questions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="flex gap-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button
                onClick={() => setShowAskForm(true)}
                className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Ask Question</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Stats */}
              <div className="bg-white rounded-2xl p-6 shadow-md">
                <h3 className="font-bold text-gray-900 mb-4">Forum Stats</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Total Questions', value: forumStats.totalQuestions.toLocaleString() },
                    { label: 'Answers Given', value: forumStats.totalAnswers.toLocaleString() },
                    { label: 'Active Users', value: forumStats.activeUsers.toLocaleString() },
                    { label: 'Expert Answers', value: forumStats.expertAnswers.toLocaleString() },
                  ].map((stat) => (
                    <div key={stat.label} className="flex justify-between">
                      <span className="text-gray-500">{stat.label}</span>
                      <span className="font-semibold text-gray-900">{stat.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Categories */}
              <div className="bg-white rounded-2xl p-6 shadow-md">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center space-x-2">
                  <Tag className="w-5 h-5" />
                  <span>Categories</span>
                </h3>
                <div className="space-y-2">
                  {categories.slice(1).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-all ${
                        selectedCategory === cat
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'hover:bg-gray-100 text-gray-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Top Helpers */}
              <div className="bg-white rounded-2xl p-6 shadow-md">
                <h3 className="font-bold text-gray-900 mb-4">Top Helpers</h3>
                <div className="space-y-3">
                  {[
                    { name: 'Dr. Sharma', badge: 'Expert', answers: 523 },
                    { name: 'Rahul_K', badge: 'Helper', answers: 412 },
                    { name: 'Priya_Tutor', badge: 'Helper', answers: 389 },
                  ].map((helper, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {helper.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{helper.name}</p>
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            helper.badge === 'Expert' 
                              ? 'bg-purple-100 text-purple-700' 
                              : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {helper.badge}
                          </span>
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">{helper.answers}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Tabs */}
              <div className="flex space-x-4 border-b mb-6">
                <button
                  onClick={() => handleTabChange('latest')}
                  className={`px-4 py-3 font-semibold transition-all border-b-2 flex items-center space-x-2 ${
                    activeTab === 'latest'
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>Latest</span>
                </button>
                <button
                  onClick={() => handleTabChange('popular')}
                  className={`px-4 py-3 font-semibold transition-all border-b-2 flex items-center space-x-2 ${
                    activeTab === 'popular'
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Flame className="w-4 h-4" />
                  <span>Popular</span>
                </button>
                <button
                  onClick={() => handleTabChange('unanswered')}
                  className={`px-4 py-3 font-semibold transition-all border-b-2 flex items-center space-x-2 ${
                    activeTab === 'unanswered'
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Unanswered</span>
                </button>
              </div>

              {/* Posts */}
              <div className="space-y-4">
                {filteredPosts.length > 0 ? (
                  filteredPosts.map((post, index) => (
                    <motion.div
                      key={post.id || post._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <ForumPostCard
                        post={post}
                        token={token}
                        apiUrl={apiUrl}
                        userId={user?.id}
                        onPostUpdate={handlePostUpdate}
                      />
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-white rounded-2xl">
                    <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No questions found</h3>
                    <p className="text-gray-500">Be the first to ask a question in this category!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ask Question Modal */}
      {showAskForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Ask a Question</h2>
              <button
                onClick={() => setShowAskForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                x
              </button>
            </div>
            <form onSubmit={handleAskSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={askForm.title}
                  onChange={(e) => setAskForm({ ...askForm, title: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="What's your question?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  required
                  value={askForm.category}
                  onChange={(e) => setAskForm({ ...askForm, category: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Select category</option>
                  {categories.slice(1).map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  required
                  rows={5}
                  value={askForm.content}
                  onChange={(e) => setAskForm({ ...askForm, content: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Describe your question in detail..."
                />
              </div>
              <div className="flex items-center space-x-3 p-4 bg-amber-50 rounded-xl">
                <input
                  type="checkbox"
                  id="paid"
                  checked={askForm.isPaid}
                  onChange={(e) => setAskForm({ ...askForm, isPaid: e.target.checked })}
                  className="w-5 h-5 text-emerald-600 rounded"
                />
                <label htmlFor="paid" className="flex-1 cursor-pointer">
                  <p className="font-medium text-gray-900">Get Expert Answer (Rs.10)</p>
                  <p className="text-sm text-gray-500">Pay Rs.10 for guaranteed expert answer within 24 hours</p>
                </label>
              </div>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowAskForm(false)}
                  disabled={submitting}
                  className="flex-1 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Posting...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Post Question</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
