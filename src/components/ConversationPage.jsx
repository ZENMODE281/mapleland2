import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { MessageSquare, ThumbsUp, Calendar, User, Send, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ConversationPage = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [replies, setReplies] = useState([]);
  const [newReply, setNewReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchConversation();
  }, [postId]);

  const fetchConversation = async () => {
    try {
      // Fetch post details
      const postResponse = await fetch(`http://localhost:5000/api/posts/${postId}`);
      if (!postResponse.ok) {
        throw new Error('Post not found');
      }
      const postData = await postResponse.json();
      setPost(postData);

      // Fetch replies
      const repliesResponse = await fetch(`http://localhost:5000/api/posts/${postId}/replies`);
      if (repliesResponse.ok) {
        const repliesData = await repliesResponse.json();
        setReplies(repliesData);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!newReply.trim() || !user) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/posts/${postId}/replies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          content: newReply.trim()
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit reply');
      }

      setNewReply('');
      fetchConversation(); // Refresh the conversation
    } catch (err) {
      alert('Failed to submit reply: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n.charAt(0)).join('').toUpperCase() || '?';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'solved': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'open': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleUsernameClick = (authorInfo) => {
    if (authorInfo && authorInfo.id) {
      navigate(`/profile/${authorInfo.id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading conversation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Post Not Found</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={() => navigate('/')} variant="outline">
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Mapleland
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Original Post */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {post.category}
                </Badge>
                <Badge className={`text-xs ${getStatusColor(post.status)}`}>
                  {post.status === 'open' && '🔍 Open'}
                  {post.status === 'in-progress' && '⏳ In Progress'}
                  {post.status === 'solved' && '✓ Solved'}
                </Badge>
              </div>
              <span className="text-sm text-gray-500 flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {formatDate(post.created_at)}
              </span>
            </div>
            
            <CardTitle className="text-2xl text-gray-900 mb-4">
              {post.title}
            </CardTitle>
            
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={post.author_info?.avatar_url} />
                <AvatarFallback className="bg-red-100 text-red-700">
                  {getInitials(post.author_info?.username || post.author)}
                </AvatarFallback>
              </Avatar>
              <div>
                <button 
                  onClick={() => handleUsernameClick(post.author_info)}
                  className="font-medium text-gray-900 hover:text-red-600 transition-colors"
                >
                  {post.author_info?.username || post.author}
                </button>
                {post.author_info?.badges && post.author_info.badges.length > 0 && (
                  <span className="ml-2 text-sm">
                    {post.author_info.badges[0].icon}
                  </span>
                )}
                {post.author_info?.is_verified && (
                  <span className="ml-1 text-green-500">✓</span>
                )}
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="prose max-w-none mb-6">
              <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-gray-500 border-t pt-4">
              <span className="flex items-center gap-1">
                <ThumbsUp className="h-4 w-4" />
                {post.likes} likes
              </span>
              <span className="flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                {replies.length} replies
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Replies Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Replies ({replies.length})
          </h2>
          
          {replies.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No replies yet. Be the first to help!</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {replies.map((reply, index) => (
                <Card key={reply.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={reply.author_info?.avatar_url} />
                        <AvatarFallback className="bg-blue-100 text-blue-700">
                          {getInitials(reply.author_info?.username || reply.author)}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <button 
                            onClick={() => handleUsernameClick(reply.author_info)}
                            className="font-medium text-gray-900 hover:text-red-600 transition-colors"
                          >
                            {reply.author_info?.username || reply.author}
                          </button>
                          {reply.author_info?.badges && reply.author_info.badges.length > 0 && (
                            <span className="text-sm">
                              {reply.author_info.badges[0].icon}
                            </span>
                          )}
                          {reply.author_info?.is_verified && (
                            <span className="text-green-500">✓</span>
                          )}
                          <span className="text-sm text-gray-500">
                            #{index + 1} • {formatDate(reply.created_at)}
                          </span>
                        </div>
                        
                        <div className="prose max-w-none mb-4">
                          <p className="text-gray-700 whitespace-pre-wrap">{reply.content}</p>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <button className="flex items-center gap-1 hover:text-red-600 transition-colors">
                            <ThumbsUp className="h-4 w-4" />
                            {reply.likes}
                          </button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Reply Form */}
        {user ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Add Your Reply</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReply}>
                <div className="flex items-start gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.avatar_url} />
                    <AvatarFallback className="bg-red-100 text-red-700">
                      {getInitials(user.username)}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <Textarea
                      value={newReply}
                      onChange={(e) => setNewReply(e.target.value)}
                      placeholder="Share your thoughts, advice, or solution..."
                      className="min-h-[120px] mb-4"
                      disabled={submitting}
                    />
                    
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-500">
                        Posting as <span className="font-medium">{user.username}</span>
                      </p>
                      <Button 
                        type="submit" 
                        disabled={!newReply.trim() || submitting}
                        className="flex items-center gap-2"
                      >
                        <Send className="h-4 w-4" />
                        {submitting ? 'Posting...' : 'Post Reply'}
                      </Button>
                    </div>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Sign in to join the conversation</p>
                <Button onClick={() => navigate('/signin')} variant="outline">
                  Sign In
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ConversationPage;

