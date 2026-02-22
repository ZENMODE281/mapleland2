import { useState, useEffect, useRef } from 'react'
import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  Eye, 
  Edit3, 
  Image, 
  Link as LinkIcon, 
  FileText, 
  BarChart3,
  Save,
  Send,
  X,
  AlertTriangle,
  Clock,
  MessageCircle,
  Share2,
  Tag,
  Upload,
  Trash2,
  Video,
  Play
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function PostDraftPage() {
  const navigate = useNavigate()
  const autoSaveRef = useRef(null)
  const fileInputRef = useRef(null)
  
  // Draft state
  const [draft, setDraft] = useState({
    title: '',
    content: '',
    category: '',
    postType: 'text',
    flair: '',
    isNSFW: false,
    isSpoiler: false,
    allowComments: true,
    allowCrosspost: true,
    scheduledAt: '',
    mediaFiles: [],
    linkUrl: '',
    pollOptions: ['', '']
  })

  // UI state
  const [activeTab, setActiveTab] = useState('edit')
  const [isPreviewMode, setIsPreviewMode] = useState(false)
  const [errors, setErrors] = useState({})
  const [warnings, setWarnings] = useState([])
  const [isUploading, setIsUploading] = useState(false)
  const [lastSaved, setLastSaved] = useState(null)
  const [isDirty, setIsDirty] = useState(false)

  // Canadian categories and flairs
  const categories = [
    'Healthcare & Medical',
    'Immigration & Citizenship', 
    'Taxes & Finance',
    'Employment & Labor',
    'Housing & Real Estate',
    'Education & Students',
    'Transportation & Travel',
    'Weather & Climate',
    'Government Services',
    'Cultural Integration',
    'Technology & Internet',
    'Legal Advice',
    'Community Events'
  ]

  const flairs = [
    { name: 'Healthcare Question', color: '#EF4444', icon: '🏥' },
    { name: 'New to Canada', color: '#10B981', icon: '🍁' },
    { name: 'Tax Help', color: '#F59E0B', icon: '💰' },
    { name: 'Housing Issue', color: '#8B5CF6', icon: '🏠' },
    { name: 'Transportation', color: '#3B82F6', icon: '🚗' },
    { name: 'Winter Survival', color: '#06B6D4', icon: '❄️' },
    { name: 'Education', color: '#84CC16', icon: '📚' },
    { name: 'Employment', color: '#F97316', icon: '💼' },
    { name: 'Government', color: '#6366F1', icon: '🏛️' },
    { name: 'Urgent', color: '#DC2626', icon: '🔥' },
    { name: 'Tip/Advice', color: '#059669', icon: '💡' },
    { name: 'News/Update', color: '#7C3AED', icon: '📰' }
  ]

  const communityRules = [
    'Be Respectful and Kind - Treat all community members with respect',
    'No Personal Information - Don\'t share personal details or doxx others', 
    'Stay On Topic - Keep posts relevant to Canadian life and issues',
    'No Spam or Self-Promotion - Limit promotional content',
    'Use Appropriate Flairs - Help categorize your posts properly',
    'No Hate Speech - Zero tolerance for discrimination',
    'Verify Information - Check facts before sharing news or advice',
    'Help Others - Share your knowledge and experience',
    'Search Before Posting - Check if your question has been answered',
    'Follow Provincial Laws - Don\'t encourage illegal activities'
  ]

  // Auto-save functionality
  useEffect(() => {
    if (isDirty) {
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current)
      }
      
      autoSaveRef.current = setTimeout(() => {
        handleAutoSave()
      }, 30000) // Auto-save every 30 seconds
    }

    return () => {
      if (autoSaveRef.current) {
        clearTimeout(autoSaveRef.current)
      }
    }
  }, [draft, isDirty])

  // Handle draft changes
  const updateDraft = (field, value) => {
    setDraft(prev => ({ ...prev, [field]: value }))
    setIsDirty(true)
    validateField(field, value)
  }

  // Validation
  const validateField = (field, value) => {
    const newErrors = { ...errors }
    const newWarnings = [...warnings]

    switch (field) {
      case 'title':
        if (!value.trim()) {
          newErrors.title = 'Title is required'
        } else if (value.length < 10) {
          newErrors.title = 'Title must be at least 10 characters'
        } else if (value.length > 300) {
          newErrors.title = 'Title must be less than 300 characters'
        } else {
          delete newErrors.title
        }
        break
      
      case 'content':
        if (draft.postType === 'text' && value.length < 20) {
          newErrors.content = 'Content must be at least 20 characters for text posts'
        } else {
          delete newErrors.content
        }
        break

      case 'category':
        if (!value) {
          newErrors.category = 'Please select a category'
        } else {
          delete newErrors.category
        }
        break
    }

    setErrors(newErrors)
    setWarnings(newWarnings)
  }

  // Auto-save
  const handleAutoSave = async () => {
    try {
      // Simulate API call
      console.log('Auto-saving draft...', draft)
      setLastSaved(new Date())
      setIsDirty(false)
    } catch (error) {
      console.error('Auto-save failed:', error)
    }
  }

  // Manual save
  const handleSaveDraft = async () => {
    try {
      // Simulate API call
      console.log('Saving draft...', draft)
      setLastSaved(new Date())
      setIsDirty(false)
    } catch (error) {
      console.error('Save failed:', error)
    }
  }

  // Publish post
  const handlePublish = async () => {
    // Validate all fields
    const hasErrors = Object.keys(errors).length > 0
    if (hasErrors) {
      alert('Please fix all errors before publishing')
      return
    }

    if (!draft.title.trim() || !draft.category) {
      alert('Title and category are required')
      return
    }

    try {
      // Get JWT token from localStorage
      const token = localStorage.getItem('token')
      if (!token) {
        alert('You must be logged in to create a post')
        navigate('/signin')
        return
      }

      // Prepare post data for API (matching backend Post model)
      const postData = {
        title: draft.title.trim(),
        content: draft.content.trim(),
        category: draft.category,
        status: 'open' // New posts start as 'open'
      }

      console.log('Publishing post...', postData)

      // Make API call to create post with JWT token
      const response = await fetch('http://localhost:5000/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // Send JWT token for authentication
        },
        body: JSON.stringify(postData)
      })

      if (!response.ok) {
        if (response.status === 401) {
          alert('Your session has expired. Please log in again.')
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          navigate('/signin')
          return
        }
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log('Post created successfully:', result)

      // Show success message and navigate back to home
      alert('Post published successfully!')
      navigate('/')
    } catch (error) {
      console.error('Publish failed:', error)
      alert('Failed to publish post. Please try again.')
    }
  }

  // Handle media upload
  const handleMediaUpload = async (event) => {
    const files = Array.from(event.target.files)
    setIsUploading(true)

    try {
      // Simulate upload
      await new Promise(resolve => setTimeout(resolve, 2000))
      const newUrls = files.map(file => URL.createObjectURL(file))
      updateDraft('mediaUrls', [...draft.mediaUrls, ...newUrls])
    } catch (error) {
      console.error('Upload failed:', error)
    } finally {
      setIsUploading(false)
    }
  }

  // Remove media
  const removeMedia = (index) => {
    const newUrls = draft.mediaUrls.filter((_, i) => i !== index)
    updateDraft('mediaUrls', newUrls)
  }

  // Add poll option
  const addPollOption = () => {
    updateDraft('pollOptions', [...draft.pollOptions, ''])
  }

  // Update poll option
  const updatePollOption = (index, value) => {
    const newOptions = [...draft.pollOptions]
    newOptions[index] = value
    updateDraft('pollOptions', newOptions)
  }

  // Remove poll option
  const removePollOption = (index) => {
    if (draft.pollOptions.length > 2) {
      const newOptions = draft.pollOptions.filter((_, i) => i !== index)
      updateDraft('pollOptions', newOptions)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => navigate('/')}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Mapleland
              </Button>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-xl font-semibold text-gray-900">Create Post</h1>
            </div>

            <div className="flex items-center space-x-3">
              {lastSaved && (
                <span className="text-sm text-gray-500">
                  <Clock className="h-4 w-4 inline mr-1" />
                  Saved {lastSaved.toLocaleTimeString()}
                </span>
              )}
              
              <Button variant="outline" onClick={handleSaveDraft}>
                <Save className="h-4 w-4 mr-2" />
                Save Draft
              </Button>
              
              <Button onClick={handlePublish} className="bg-[var(--canadian-red)] hover:bg-red-700">
                <Send className="h-4 w-4 mr-2" />
                Publish
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="edit" className="flex items-center">
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit
                </TabsTrigger>
                <TabsTrigger value="preview" className="flex items-center">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </TabsTrigger>
              </TabsList>

              <TabsContent value="edit" className="space-y-6">
                {/* Post Type Selection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Post Type</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { type: 'text', icon: FileText, label: 'Text' },
                        { type: 'link', icon: LinkIcon, label: 'Link' },
                        { type: 'media', icon: Image, label: 'Media' },
                        { type: 'poll', icon: BarChart3, label: 'Poll' }
                      ].map(({ type, icon: Icon, label }) => (
                        <Button
                          key={type}
                          variant={draft.postType === type ? 'default' : 'outline'}
                          onClick={() => updateDraft('postType', type)}
                          className="h-16 flex-col"
                        >
                          <Icon className="h-5 w-5 mb-1" />
                          {label}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Title and Category */}
                <Card>
                  <CardContent className="pt-6 space-y-4">
                    <div>
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        placeholder="What's your question or problem?"
                        value={draft.title}
                        onChange={(e) => updateDraft('title', e.target.value)}
                        className={errors.title ? 'border-red-500' : ''}
                      />
                      <div className="flex justify-between mt-1">
                        {errors.title && (
                          <span className="text-sm text-red-500">{errors.title}</span>
                        )}
                        <span className="text-sm text-gray-500 ml-auto">
                          {draft.title.length}/300
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="category">Category *</Label>
                        <Select value={draft.category} onValueChange={(value) => updateDraft('category', value)}>
                          <SelectTrigger className={errors.category ? 'border-red-500' : ''}>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.category && (
                          <span className="text-sm text-red-500">{errors.category}</span>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="flair">Flair</Label>
                        <Select value={draft.flair} onValueChange={(value) => updateDraft('flair', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select flair" />
                          </SelectTrigger>
                          <SelectContent>
                            {flairs.map((flair) => (
                              <SelectItem key={flair.name} value={flair.name}>
                                <div className="flex items-center">
                                  <span className="mr-2">{flair.icon}</span>
                                  {flair.name}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Content based on post type */}
                {draft.postType === 'text' && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Content</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Textarea
                        placeholder="Describe your problem or question in detail..."
                        value={draft.content}
                        onChange={(e) => updateDraft('content', e.target.value)}
                        className={`min-h-[200px] ${errors.content ? 'border-red-500' : ''}`}
                      />
                      {errors.content && (
                        <span className="text-sm text-red-500 mt-1 block">{errors.content}</span>
                      )}
                    </CardContent>
                  </Card>
                )}

                {draft.postType === 'link' && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Link</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Input
                        placeholder="https://example.com"
                        value={draft.linkUrl}
                        onChange={(e) => updateDraft('linkUrl', e.target.value)}
                      />
                      <Textarea
                        placeholder="Optional description..."
                        value={draft.content}
                        onChange={(e) => updateDraft('content', e.target.value)}
                        className="min-h-[100px]"
                      />
                    </CardContent>
                  </Card>
                )}

                {draft.postType === 'media' && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Media</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <input
                          type="file"
                          multiple
                          accept="image/*,video/*"
                          onChange={handleMediaUpload}
                          className="hidden"
                          id="media-upload"
                        />
                        <label htmlFor="media-upload" className="cursor-pointer">
                          <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                          <p className="text-gray-600">Click to upload images or videos</p>
                          <p className="text-sm text-gray-500">Max 10MB per file</p>
                        </label>
                      </div>

                      {draft.mediaUrls.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {draft.mediaUrls.map((url, index) => (
                            <div key={index} className="relative">
                              <img
                                src={url}
                                alt={`Upload ${index + 1}`}
                                className="w-full h-32 object-cover rounded-lg"
                              />
                              <Button
                                size="sm"
                                variant="destructive"
                                className="absolute top-2 right-2"
                                onClick={() => removeMedia(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}

                      <Textarea
                        placeholder="Optional description..."
                        value={draft.content}
                        onChange={(e) => updateDraft('content', e.target.value)}
                        className="min-h-[100px]"
                      />
                    </CardContent>
                  </Card>
                )}

                {draft.postType === 'poll' && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Poll Options</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {draft.pollOptions.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <Input
                            placeholder={`Option ${index + 1}`}
                            value={option}
                            onChange={(e) => updatePollOption(index, e.target.value)}
                          />
                          {draft.pollOptions.length > 2 && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => removePollOption(index)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                      
                      <Button variant="outline" onClick={addPollOption}>
                        Add Option
                      </Button>

                      <Textarea
                        placeholder="Optional description..."
                        value={draft.content}
                        onChange={(e) => updateDraft('content', e.target.value)}
                        className="min-h-[100px]"
                      />
                    </CardContent>
                  </Card>
                )}

                {/* Post Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle>Post Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="nsfw">NSFW Content</Label>
                          <p className="text-sm text-gray-500">Not safe for work</p>
                        </div>
                        <Switch
                          id="nsfw"
                          checked={draft.isNSFW}
                          onCheckedChange={(checked) => updateDraft('isNSFW', checked)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="spoiler">Spoiler</Label>
                          <p className="text-sm text-gray-500">Contains spoilers</p>
                        </div>
                        <Switch
                          id="spoiler"
                          checked={draft.isSpoiler}
                          onCheckedChange={(checked) => updateDraft('isSpoiler', checked)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="comments">Allow Comments</Label>
                          <p className="text-sm text-gray-500">Users can comment</p>
                        </div>
                        <Switch
                          id="comments"
                          checked={draft.allowComments}
                          onCheckedChange={(checked) => updateDraft('allowComments', checked)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="crosspost">Allow Crossposting</Label>
                          <p className="text-sm text-gray-500">Others can crosspost</p>
                        </div>
                        <Switch
                          id="crosspost"
                          checked={draft.allowCrosspost}
                          onCheckedChange={(checked) => updateDraft('allowCrosspost', checked)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="preview">
                <Card>
                  <CardHeader>
                    <CardTitle>Post Preview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-white rounded-lg border p-6">
                      {/* Preview Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {draft.flair && (
                            <Badge className="bg-blue-100 text-blue-800">
                              {flairs.find(f => f.name === draft.flair)?.icon} {draft.flair}
                            </Badge>
                          )}
                          <Badge variant="outline">{draft.category}</Badge>
                          {draft.isNSFW && <Badge variant="destructive">NSFW</Badge>}
                          {draft.isSpoiler && <Badge variant="secondary">Spoiler</Badge>}
                        </div>
                      </div>

                      {/* Preview Title */}
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {draft.title || 'Your post title will appear here'}
                      </h3>

                      {/* Preview Content */}
                      <div className="text-gray-600 mb-4">
                        {draft.postType === 'text' && (
                          <p className="whitespace-pre-wrap">
                            {draft.content || 'Your post content will appear here'}
                          </p>
                        )}

                        {draft.postType === 'link' && (
                          <div>
                            {draft.linkUrl && (
                              <div className="border rounded-lg p-3 mb-3 bg-gray-50">
                                <LinkIcon className="h-4 w-4 inline mr-2" />
                                <a href={draft.linkUrl} className="text-blue-600 hover:underline">
                                  {draft.linkUrl}
                                </a>
                              </div>
                            )}
                            <p className="whitespace-pre-wrap">
                              {draft.content || 'Optional description will appear here'}
                            </p>
                          </div>
                        )}

                        {draft.postType === 'media' && (
                          <div>
                            {draft.mediaUrls.length > 0 && (
                              <div className="grid grid-cols-2 gap-2 mb-3">
                                {draft.mediaUrls.map((url, index) => (
                                  <img
                                    key={index}
                                    src={url}
                                    alt={`Media ${index + 1}`}
                                    className="w-full h-32 object-cover rounded-lg"
                                  />
                                ))}
                              </div>
                            )}
                            <p className="whitespace-pre-wrap">
                              {draft.content || 'Optional description will appear here'}
                            </p>
                          </div>
                        )}

                        {draft.postType === 'poll' && (
                          <div>
                            <div className="space-y-2 mb-3">
                              {draft.pollOptions.filter(opt => opt.trim()).map((option, index) => (
                                <div key={index} className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer">
                                  {option || `Option ${index + 1}`}
                                </div>
                              ))}
                            </div>
                            <p className="whitespace-pre-wrap">
                              {draft.content || 'Optional description will appear here'}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Preview Footer */}
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          {draft.allowComments ? 'Comments enabled' : 'Comments disabled'}
                        </div>
                        <div className="flex items-center">
                          <Share2 className="h-4 w-4 mr-1" />
                          {draft.allowCrosspost ? 'Crossposting allowed' : 'Crossposting disabled'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Community Rules */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2 text-amber-500" />
                  Community Rules
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {communityRules.slice(0, 5).map((rule, index) => (
                    <div key={index} className="text-sm">
                      <span className="font-medium text-gray-900">{index + 1}.</span>
                      <span className="text-gray-600 ml-1">{rule}</span>
                    </div>
                  ))}
                  <Button variant="link" className="p-0 h-auto text-sm">
                    View all rules
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Posting Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Posting Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-start">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>Use descriptive titles that clearly explain your problem</span>
                  </div>
                  <div className="flex items-start">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>Include relevant details like your province and situation</span>
                  </div>
                  <div className="flex items-start">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>Search existing posts before asking duplicate questions</span>
                  </div>
                  <div className="flex items-start">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>Choose appropriate flairs to help others find your post</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Validation Warnings */}
            {warnings.length > 0 && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    {warnings.map((warning, index) => (
                      <div key={index} className="text-sm">{warning}</div>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

