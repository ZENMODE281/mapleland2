import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Header from './components/Header'
import PostCard from './components/PostCard'
import NewsCard from './components/NewsCard'
import Sidebar from './components/Sidebar'
import UserProfile from './components/UserProfile'
import UserProfilePage from './components/UserProfilePage'
import ConversationPage from './components/ConversationPage'
import PostDraftPage from './components/PostDraftPage'
import SignUpPage from './components/SignUpPage'
import SignInPage from './components/SignInPage'
import { usePosts } from './hooks/usePosts'
import { useNews } from './hooks/useNews'
import './App.css'

function HomePage() {
  const [filter, setFilter] = useState('all')
  const [feedType, setFeedType] = useState('mixed') // 'posts', 'news', 'mixed'
  const { posts, loading: postsLoading, error: postsError, likePost } = usePosts(filter)
  const { news, trending, loading: newsLoading, error: newsError } = useNews()

  const loading = postsLoading || newsLoading
  const error = postsError || newsError

  // Create mixed feed
  const createMixedFeed = () => {
    const mixedItems = []
    
    // Add trending news first
    if (trending && trending.length > 0) {
      trending.slice(0, 3).forEach(article => {
        mixedItems.push({ ...article, type: 'news', sort_date: new Date(article.published_at) })
      })
    }
    
    // Add posts
    if (posts && posts.length > 0) {
      posts.forEach(post => {
        mixedItems.push({ ...post, type: 'post', sort_date: new Date(post.created_at) })
      })
    }
    
    // Add more news
    if (news && news.length > 0) {
      news.slice(0, 10).forEach(article => {
        if (!trending.find(t => t.id === article.id)) {
          mixedItems.push({ ...article, type: 'news', sort_date: new Date(article.published_at) })
        }
      })
    }
    
    // Sort by date (most recent first)
    return mixedItems.sort((a, b) => b.sort_date - a.sort_date)
  }

  const getDisplayItems = () => {
    switch (feedType) {
      case 'posts':
        return posts.map(post => ({ ...post, type: 'post' }))
      case 'news':
        return [...(trending || []), ...(news || [])].map(article => ({ ...article, type: 'news' }))
      case 'mixed':
      default:
        return createMixedFeed()
    }
  }

  if (loading) return <div className="flex justify-center items-center min-h-screen">Loading...</div>
  if (error) return <div className="flex justify-center items-center min-h-screen text-red-500">Error: {error}</div>

  const displayItems = getDisplayItems()

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Feed Type Selector */}
            <div className="flex space-x-4 mb-4">
              {[
                { key: 'mixed', label: '🌟 Mixed Feed', desc: 'Posts + News' },
                { key: 'posts', label: '💬 Community', desc: 'User Posts' },
                { key: 'news', label: '📰 News', desc: 'Latest News' }
              ].map((type) => (
                <button
                  key={type.key}
                  onClick={() => setFeedType(type.key)}
                  className={`px-4 py-3 rounded-lg font-medium transition-colors text-left ${
                    feedType === type.key
                      ? 'bg-[var(--canadian-red)] text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="font-semibold">{type.label}</div>
                  <div className="text-xs opacity-75">{type.desc}</div>
                </button>
              ))}
            </div>

            {/* Filter Buttons (only show for posts and mixed) */}
            {(feedType === 'posts' || feedType === 'mixed') && (
              <div className="flex space-x-4 mb-6">
                {['all', 'open', 'solved', 'in-progress'].map((filterType) => (
                  <button
                    key={filterType}
                    onClick={() => setFilter(filterType)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      filter === filterType
                        ? 'bg-red-100 text-red-800 border border-red-200'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {filterType === 'all' ? 'All Posts' : 
                     filterType === 'open' ? 'Open' :
                     filterType === 'solved' ? 'Solved' : 'In Progress'}
                  </button>
                ))}
              </div>
            )}

            {/* Content Feed */}
            <div className="space-y-6">
              {displayItems.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No content available</p>
                </div>
              ) : (
                displayItems.map((item, index) => (
                  <div key={`${item.type}-${item.id}-${index}`}>
                    {item.type === 'post' ? (
                      <PostCard
                        post={item}
                        onLike={() => likePost(item.id)}
                      />
                    ) : (
                      <NewsCard article={item} />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Sidebar />
          </div>
        </div>
      </main>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/user/:userId" element={<UserProfile />} />
          <Route path="/profile/:userId" element={<UserProfilePage />} />
          <Route path="/post/:postId" element={<ConversationPage />} />
          <Route path="/create-post" element={<PostDraftPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/signin" element={<SignInPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App


