import { Search, User, Bell, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/AuthContext'
import UserDropdown from './UserDropdown'
import maplelandLogo from '../assets/mapleland_logo.png'

export default function Header() {
  const { isAuthenticated, loading } = useAuth()

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/">
              <img 
                src={maplelandLogo} 
                alt="Mapleland" 
                className="h-10 w-auto cursor-pointer"
              />
            </Link>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-lg mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Search problems and solutions..."
                className="pl-10 pr-4 py-2 w-full"
              />
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center space-x-4">
            <Button variant="ghost" size="sm">
              Categories
            </Button>
            <Button variant="ghost" size="sm">
              Recent
            </Button>
            <Button variant="ghost" size="sm">
              Popular
            </Button>
            
            {/* Action Buttons */}
            <Link to="/create-post">
              <Button className="bg-[var(--canadian-red)] hover:bg-red-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Post Problem
              </Button>
            </Link>
            
            {/* User Menu */}
            <div className="flex items-center space-x-2">
              {!loading && (
                <>
                  {isAuthenticated() ? (
                    <>
                      {/* Authenticated User */}
                      <Button variant="ghost" size="icon">
                        <Bell className="h-4 w-4" />
                      </Button>
                      <UserDropdown />
                    </>
                  ) : (
                    <>
                      {/* Unauthenticated User */}
                      <Link to="/signin">
                        <Button variant="ghost" size="sm">
                          Sign In
                        </Button>
                      </Link>
                      <Link to="/signup">
                        <Button 
                          size="sm" 
                          className="bg-[var(--canadian-red)] hover:bg-red-700 text-white"
                        >
                          Sign Up
                        </Button>
                      </Link>
                    </>
                  )}
                </>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}


