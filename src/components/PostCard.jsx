import { Heart, MessageCircle, Flag, Clock, User, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Link, useNavigate } from 'react-router-dom'

export default function PostCard({ post, onLike }) {
  const navigate = useNavigate()
  const {
    id,
    title,
    excerpt,
    author,
    author_info,
    category,
    created_at,
    likes,
    replies,
    reactions,
    status = 'open'
  } = post

  // Use author_info if available, otherwise fall back to author field
  const displayAuthor = author_info ? author_info.username : author
  const authorId = author_info ? author_info.id : null
  const authorBadges = author_info ? author_info.badges : []
  const isVerified = author_info ? author_info.is_verified : false

  const getStatusColor = (status) => {
    switch (status) {
      case 'solved':
        return 'bg-green-100 text-green-800'
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-blue-100 text-blue-800'
    }
  }

  const getCategoryColor = (category) => {
    const colors = {
      'Technology': 'bg-purple-100 text-purple-800',
      'Health': 'bg-green-100 text-green-800',
      'Community': 'bg-blue-100 text-blue-800',
      'Education': 'bg-orange-100 text-orange-800',
      'Housing': 'bg-red-100 text-red-800',
      'Transportation': 'bg-indigo-100 text-indigo-800',
      'Legal': 'bg-gray-100 text-gray-800'
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
  }

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-CA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch (error) {
      return dateString
    }
  }

  const handlePostClick = () => {
    navigate(`/post/${id}`)
  }

  const handleUsernameClick = (e) => {
    e.stopPropagation()
    if (authorId) {
      navigate(`/profile/${authorId}`)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer" onClick={handlePostClick}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Badge className={getStatusColor(status)}>
            {status === 'solved' ? '✓ Solved' : status === 'in-progress' ? '⏳ In Progress' : '🔍 Open'}
          </Badge>
          <Badge variant="outline" className={getCategoryColor(category)}>
            {category}
          </Badge>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-gray-400 hover:text-red-500"
          onClick={(e) => e.stopPropagation()}
        >
          <Flag className="h-4 w-4" />
        </Button>
      </div>

      {/* Title and Content */}
      <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-[var(--canadian-red)] transition-colors">
        {title}
      </h3>
      <p className="text-gray-600 mb-4 line-clamp-3">
        {excerpt}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <User className="h-4 w-4" />
            <button 
              onClick={handleUsernameClick}
              className="hover:underline hover:text-red-600 transition-colors flex items-center space-x-1"
            >
              <span>{displayAuthor}</span>
              {isVerified && <span className="text-green-500">✓</span>}
              {authorBadges.length > 0 && (
                <span className="text-xs">{authorBadges[0].icon}</span>
              )}
            </button>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4" />
            <span>{formatDate(created_at)}</span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-gray-500 hover:text-red-500"
            onClick={(e) => {
              e.stopPropagation()
              onLike && onLike()
            }}
          >
            <Heart className="h-4 w-4 mr-1" />
            {likes}
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-gray-500 hover:text-blue-500"
            onClick={(e) => {
              e.stopPropagation()
              handlePostClick()
            }}
          >
            <MessageCircle className="h-4 w-4 mr-1" />
            {replies}
          </Button>
          {reactions && Object.keys(reactions).length > 0 && (
            <div className="flex items-center gap-1 text-sm">
              {Object.entries(reactions).slice(0, 3).map(([emoji, count]) => (
                <span key={emoji} className="bg-gray-100 px-2 py-1 rounded-full">
                  {emoji} {count}
                </span>
              ))}
            </div>
          )}
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={(e) => {
              e.stopPropagation()
              handlePostClick()
            }}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

