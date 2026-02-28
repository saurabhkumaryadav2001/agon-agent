import { useState } from 'react';
import { MessageCircle, ThumbsUp, User, CheckCircle, Sparkles, ChevronDown, ChevronUp, Bot, Send, CheckCircle2 } from 'lucide-react';
import type { ForumPost } from '../context/AppContext';

interface ForumPostCardProps {
  post: ForumPost;
  token?: string | null;
  apiUrl?: string;
  userId?: string;
  onPostUpdate?: (updatedPost: any) => void;
}

export default function ForumPostCard({ post, token, apiUrl, userId, onPostUpdate }: ForumPostCardProps) {
  const [showAiResponse, setShowAiResponse] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [upvoting, setUpvoting] = useState(false);

  const postId = post._id || post.id;
  const hasUpvoted = userId ? (post.upvotedBy?.includes(userId) || false) : false;
  const replyCount = Array.isArray(post.replies) ? post.replies.length : 0;

  const formatRelativeDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const handleUpvote = async () => {
    if (!token || !apiUrl || upvoting) return;
    setUpvoting(true);
    try {
      const res = await fetch(`${apiUrl}/forum/${postId}/upvote`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok && onPostUpdate) {
        onPostUpdate(await res.json());
      }
    } catch (err) {
      console.error('Upvote error:', err);
    }
    setUpvoting(false);
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !apiUrl || !replyText.trim() || submittingReply) return;
    setSubmittingReply(true);
    try {
      const res = await fetch(`${apiUrl}/forum/${postId}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: replyText.trim() }),
      });
      if (res.ok && onPostUpdate) {
        onPostUpdate(await res.json());
        setReplyText('');
      }
    } catch (err) {
      console.error('Reply error:', err);
    }
    setSubmittingReply(false);
  };

  const handleResolve = async () => {
    if (!token || !apiUrl) return;
    try {
      const res = await fetch(`${apiUrl}/forum/${postId}/resolve`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok && onPostUpdate) {
        onPostUpdate(await res.json());
      }
    } catch (err) {
      console.error('Resolve error:', err);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow overflow-hidden">
      <div className="p-6">
        <div className="flex items-start space-x-4">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center flex-wrap gap-2 mb-2">
              <h3 className="text-lg font-bold text-gray-900">{post.title}</h3>
              {post.isExpertAnswer && (
                <span className="flex items-center space-x-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                  <CheckCircle className="w-3 h-3" />
                  <span>Expert</span>
                </span>
              )}
              {post.aiResponse && (
                <span className="flex items-center space-x-1 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                  <Sparkles className="w-3 h-3" />
                  <span>AI Answered</span>
                </span>
              )}
              {post.isResolved && (
                <span className="flex items-center space-x-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                  <CheckCircle className="w-3 h-3" />
                  <span>Resolved</span>
                </span>
              )}
            </div>

            {/* Meta */}
            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
              <span className="font-medium text-emerald-600">@{post.author}</span>
              <span>-</span>
              <span>{post.category}</span>
              <span>-</span>
              <span>{formatRelativeDate(post.createdAt)}</span>
            </div>

            {/* Content */}
            <p className="text-gray-600 mb-4 line-clamp-2">{post.content}</p>

            {/* Actions */}
            <div className="flex items-center space-x-6">
              <button
                onClick={handleUpvote}
                disabled={!token || upvoting}
                className={`flex items-center space-x-2 transition-colors ${
                  hasUpvoted ? 'text-emerald-600' : 'text-gray-500 hover:text-emerald-600'
                } ${!token ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <ThumbsUp className={`w-4 h-4 ${hasUpvoted ? 'fill-emerald-600' : ''}`} />
                <span className="text-sm font-medium">{post.upvotes}</span>
              </button>
              <button
                onClick={() => setShowReplies(!showReplies)}
                className="flex items-center space-x-2 text-gray-500 hover:text-emerald-600 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="text-sm">{replyCount} replies</span>
              </button>
              {userId && post.authorId === userId && (
                <button
                  onClick={handleResolve}
                  className={`flex items-center space-x-2 text-sm font-medium transition-colors ${
                    post.isResolved ? 'text-green-600 hover:text-gray-500' : 'text-gray-500 hover:text-green-600'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{post.isResolved ? 'Unresolve' : 'Mark Resolved'}</span>
                </button>
              )}
              {post.aiResponse && (
                <button
                  onClick={() => setShowAiResponse(!showAiResponse)}
                  className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 transition-colors ml-auto"
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {showAiResponse ? 'Hide AI Response' : 'View AI Response'}
                  </span>
                  {showAiResponse ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Response Section */}
      {post.aiResponse && showAiResponse && (
        <div className="border-t border-purple-100 bg-gradient-to-br from-purple-50 to-indigo-50 p-6">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <span className="font-semibold text-purple-900">AI Tutor</span>
                <span className="flex items-center space-x-1 px-2 py-0.5 bg-purple-200 text-purple-800 text-xs font-medium rounded-full">
                  <Sparkles className="w-3 h-3" />
                  <span>Instant Response</span>
                </span>
                {post.aiResponseAt && (
                  <span className="text-xs text-purple-500">
                    {formatRelativeDate(post.aiResponseAt)}
                  </span>
                )}
              </div>
              <div className="prose prose-sm max-w-none text-purple-900">
                <p className="whitespace-pre-wrap">{post.aiResponse}</p>
              </div>
              <p className="mt-3 text-xs text-purple-500 italic">
                This response was generated by AI. For complex doubts, consider asking for expert review.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Replies Section */}
      {showReplies && (
        <div className="border-t border-gray-100 bg-gray-50 p-6">
          {/* Reply List */}
          {Array.isArray(post.replies) && post.replies.length > 0 ? (
            <div className="space-y-4 mb-4">
              {post.replies.map((reply, idx) => (
                <div key={reply._id || idx} className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 bg-white rounded-xl p-3 shadow-sm">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-semibold text-gray-900">{reply.author}</span>
                      <span className="text-xs text-gray-400">{formatRelativeDate(reply.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-700">{reply.content}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 mb-4">No replies yet. Be the first to answer!</p>
          )}

          {/* Reply Form */}
          {token ? (
            <form onSubmit={handleReply} className="flex items-center gap-3">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              />
              <button
                type="submit"
                disabled={!replyText.trim() || submittingReply}
                className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                {submittingReply ? 'Sending...' : 'Reply'}
              </button>
            </form>
          ) : (
            <p className="text-sm text-gray-400 text-center">Login to reply</p>
          )}
        </div>
      )}
    </div>
  );
}
