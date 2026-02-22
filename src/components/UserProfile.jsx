import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { User, Calendar, MapPin, Award, Heart, MessageCircle, BookOpen, Users, Settings, Shield, Flag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import PostCard from './PostCard'

export default function UserProfile() {
  const { userId } = useParams()
  const [user, setUser] = useState(null)
  const [userPosts, setUserPosts] = useState([])
  const [userReplies, setUserReplies] = useState([])
  const [savedPosts, setSavedPosts] = useState([])
  const [userStats, setUserStats] = useState(null)
  const [userActivity, setUserActivity] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [isFollowing, setIsFollowing] = useState(false)
  const [currentUserId] = useState(1) // Mock current user ID

  useEffect(() => {
    fetchUserProfile()
    fetchUserPosts()
    fetchUserStats()
    fetchUserActivity()
  }, [userId])

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`/api/users/${userId}?current_user_id=${currentUserId}`)
      if (response.ok) {
        const userData = await response.json()
        setUser(userData)
      }
    } catch (error) {
      console.error('Error fetching user profile:', error)
    }
  }

  const fetchUserPosts = async () => {
    try {
      const response = await fetch(`/api/users/${userId}/posts`)
      if (response.ok) {
        const data = await response.json()
        setUserPosts(data.posts || [])
      }
    } catch (error) {
      console.error('Error fetching user posts:', error)
    }
  }

  const fetchUserStats = async () => {
    try {
      const response = await fetch(`/api/users/${userId}/stats`)
      if (response.ok) {
        const stats = await response.json()
        setUserStats(stats)
      }
    } catch (error) {
      console.error('Error fetching user stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchUserActivity = async () => {
    try {
      const response = await fetch(`/api/users/${userId}/activity?current_user_id=${currentUserId}`)
      if (response.ok) {
        const data = await response.json()
        setUserActivity(data.activities || [])
      }
    } catch (error) {
      console.error('Error fetching user activity:', error)
    }
  }

  const handleFollow = async () => {
    try {
      const method = isFollowing ? 'DELETE' : 'POST'
      const url = isFollowing 
        ? `/api/users/${userId}/follow?follower_id=${currentUserId}`
        : `/api/users/${userId}/follow`
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: method === 'POST' ? JSON.stringify({ follower_id: currentUserId }) : undefined
      })

      if (response.ok) {
        setIsFollowing(!isFollowing)
        // Refresh user data to update follower count
        fetchUserProfile()
      }
    } catch (error) {
      console.error('Error following/unfollowing user:', error)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getActivityIcon = (activityType) => {
    switch (activityType) {
      case 'post_created': return <BookOpen className="h-4 w-4" />
      case 'reply_added': return <MessageCircle className="h-4 w-4" />
      case 'post_upvoted': return <Heart className="h-4 w-4" />
      case 'user_followed': return <Users className="h-4 w-4" />
      default: return <User className="h-4 w-4" />
    }
  }

  const getBadgeIcon = (category) => {
    switch (category) {
      case 'contributor': return <BookOpen className="h-4 w-4" />
      case 'helper': return <MessageCircle className="h-4 w-4" />
      case 'quality': return <Award className="h-4 w-4" />
      case 'special': return <Shield className="h-4 w-4" />
      default: return <Award className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--canadian-red)] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 text-lg">User not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
              {/* Avatar */}
              <Avatar className="h-24 w-24 md:h-32 md:w-32">
                <AvatarImage src={user.profile_picture} alt={user.username} />
                <AvatarFallback className="text-2xl bg-[var(--canadian-red)] text-white">
                  {user.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              {/* User Info */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                        {user.username}
                      </h1>
                      {user.is_verified && (
                        <Badge className="bg-blue-100 text-blue-800">
                          <Shield className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                    </div>
                    
                    {/* User Tags */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {user.tags?.map((tag) => (
                        <Badge 
                          key={tag.id} 
                          style={{ backgroundColor: tag.color, color: 'white' }}
                          className="text-xs"
                        >
                          {tag.tag_name}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>Joined {formatDate(user.join_date)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-4 w-4" />
                        <span>Canada</span>
                      </div>
                    </div>

                    {user.bio && (
                      <p className="text-gray-700 max-w-2xl">{user.bio}</p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 mt-4 md:mt-0">
                    {currentUserId !== parseInt(userId) && (
                      <>
                        <Button
                          onClick={handleFollow}
                          variant={isFollowing ? "outline" : "default"}
                          className={!isFollowing ? "bg-[var(--canadian-red)] hover:bg-red-700" : ""}
                        >
                          <Users className="h-4 w-4 mr-2" />
                          {isFollowing ? 'Unfollow' : 'Follow'}
                        </Button>
                        <Button variant="outline" size="icon">
                          <MessageCircle className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon">
                          <Flag className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                    {currentUserId === parseInt(userId) && (
                      <Button variant="outline">
                        <Settings className="h-4 w-4 mr-2" />
                        Edit Profile
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <Separator className="my-6" />
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">{user.total_posts}</div>
                <div className="text-sm text-gray-600">Posts</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{user.total_replies}</div>
                <div className="text-sm text-gray-600">Replies</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{user.total_solutions}</div>
                <div className="text-sm text-gray-600">Solutions</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{user.follower_count}</div>
                <div className="text-sm text-gray-600">Followers</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{user.following_count}</div>
                <div className="text-sm text-gray-600">Following</div>
              </div>
            </div>

            {/* Karma Score */}
            {user.karma_score !== null && (
              <div className="mt-6 text-center">
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-2 rounded-full">
                  <Award className="h-5 w-5" />
                  <span className="font-semibold">{user.karma_score} Karma</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Badges Section */}
        {user.badges && user.badges.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="h-5 w-5" />
                <span>Badges & Achievements</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {user.badges.map((userBadge) => (
                  <div key={userBadge.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div 
                      className="p-2 rounded-full text-white"
                      style={{ backgroundColor: userBadge.badge.color }}
                    >
                      {getBadgeIcon(userBadge.badge.category)}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">{userBadge.badge.name}</div>
                      <div className="text-sm text-gray-600">{userBadge.badge.description}</div>
                      <div className="text-xs text-gray-500">
                        Earned {formatDate(userBadge.earned_at)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="posts">Posts ({user.total_posts})</TabsTrigger>
            <TabsTrigger value="replies">Replies ({user.total_replies})</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Top Posts */}
            {userStats?.top_posts && userStats.top_posts.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Top Voted Posts</CardTitle>
                  <CardDescription>Most appreciated contributions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {userStats.top_posts.slice(0, 3).map(({ post, votes }) => (
                    <div key={post.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 mb-1">{post.title}</h4>
                        <p className="text-sm text-gray-600 line-clamp-2">{post.excerpt}</p>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <Heart className="h-4 w-4 text-red-500" />
                        <span className="font-semibold">{votes}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Recent Activity Summary */}
            {userStats && (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity (30 days)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{userStats.recent_posts_30d}</div>
                      <div className="text-sm text-blue-800">New Posts</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{userStats.recent_replies_30d}</div>
                      <div className="text-sm text-green-800">New Replies</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="posts" className="space-y-4">
            {userPosts.length > 0 ? (
              userPosts.map(post => (
                <PostCard key={post.id} post={post} />
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No posts yet</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="replies" className="space-y-4">
            <Card>
              <CardContent className="text-center py-12">
                <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Replies will be displayed here</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            {userActivity.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {userActivity.map(activity => (
                    <div key={activity.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="p-2 bg-white rounded-full">
                        {getActivityIcon(activity.activity_type)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">{activity.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDate(activity.created_at)}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No recent activity</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

