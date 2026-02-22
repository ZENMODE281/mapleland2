import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  User, 
  Settings, 
  LogOut, 
  Plus, 
  MessageSquare, 
  Heart,
  Shield,
  ChevronDown
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

export default function UserDropdown() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsOpen(false)
  }

  const getInitials = (user) => {
    if (user.first_name && user.last_name) {
      return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase()
    }
    return user.username[0].toUpperCase()
  }

  const getDisplayName = (user) => {
    if (user.first_name && user.last_name) {
      return `${user.first_name} ${user.last_name}`
    }
    return user.username
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center space-x-2 h-auto p-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.avatar_url} alt={user.username} />
            <AvatarFallback className="bg-[var(--canadian-red)] text-white text-sm">
              {getInitials(user)}
            </AvatarFallback>
          </Avatar>
          <div className="hidden md:flex items-center space-x-1">
            <span className="text-sm font-medium">{getDisplayName(user)}</span>
            <ChevronDown className="h-3 w-3 text-gray-400" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-64">
        {/* User Info Header */}
        <DropdownMenuLabel className="p-4">
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={user.avatar_url} alt={user.username} />
              <AvatarFallback className="bg-[var(--canadian-red)] text-white">
                {getInitials(user)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {getDisplayName(user)}
              </p>
              <p className="text-xs text-gray-500 truncate">
                @{user.username}
              </p>
              {user.location && (
                <p className="text-xs text-gray-400 truncate">
                  📍 {user.location}
                </p>
              )}
            </div>
          </div>
          
          {/* User Badges */}
          {user.badges && user.badges.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {user.badges.slice(0, 3).map((badge, index) => (
                <Badge 
                  key={index} 
                  variant="secondary" 
                  className="text-xs px-2 py-0.5"
                  style={{ backgroundColor: badge.color + '20', color: badge.color }}
                >
                  <span className="mr-1">{badge.icon}</span>
                  {badge.name}
                </Badge>
              ))}
              {user.badges.length > 3 && (
                <Badge variant="outline" className="text-xs px-2 py-0.5">
                  +{user.badges.length - 3}
                </Badge>
              )}
            </div>
          )}
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {/* Quick Actions */}
        <DropdownMenuItem asChild>
          <Link to="/create-post" className="flex items-center">
            <Plus className="h-4 w-4 mr-3" />
            Create Post
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link to="/my-posts" className="flex items-center">
            <MessageSquare className="h-4 w-4 mr-3" />
            My Posts
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link to="/liked-posts" className="flex items-center">
            <Heart className="h-4 w-4 mr-3" />
            Liked Posts
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Account Management */}
        <DropdownMenuItem asChild>
          <Link to="/profile" className="flex items-center">
            <User className="h-4 w-4 mr-3" />
            Profile
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link to="/settings" className="flex items-center">
            <Settings className="h-4 w-4 mr-3" />
            Settings
          </Link>
        </DropdownMenuItem>

        {/* Admin/Moderator Options */}
        {user.is_verified && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/moderation" className="flex items-center">
                <Shield className="h-4 w-4 mr-3" />
                Moderation
              </Link>
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator />

        {/* Logout */}
        <DropdownMenuItem 
          onClick={handleLogout}
          className="text-red-600 focus:text-red-600 focus:bg-red-50"
        >
          <LogOut className="h-4 w-4 mr-3" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

