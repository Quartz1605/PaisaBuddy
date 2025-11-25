"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { motion } from "framer-motion"
import {
  ArrowLeft,
  Save,
  Plus,
  X,
  TrendingUp,
  TrendingDown,
  Minus,
  Hash,
  DollarSign,
  MessageSquare,
  Loader2
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import {
  forumApi,
  ForumCategory,
  ForumCategoriesResponse
} from "@/lib/api"

export default function NewForumPostPage() {
  const { user } = useAuth()
  const router = useRouter()

  // Form state
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [category, setCategory] = useState("")
  const [marketSentiment, setMarketSentiment] = useState<'bullish' | 'bearish' | 'neutral'>('neutral')
  const [tagInput, setTagInput] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [stockInput, setStockInput] = useState("")
  const [relatedStocks, setRelatedStocks] = useState<string[]>([])

  // State management
  const [categories, setCategories] = useState<ForumCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Validation
  const [errors, setErrors] = useState<{
    title?: string
    content?: string
    category?: string
  }>({})

  // Redirect if not authenticated
  if (!user) {
    router.push("/login")
    return null
  }

  // Fallback categories if API fails
  const fallbackCategories: ForumCategory[] = [
    {
      _id: 'market-analysis',
      name: 'Market Analysis',
      slug: 'market-analysis',
      description: 'Discuss market trends, analysis, and predictions',
      icon: '📈',
      color: '#10B981',
      postCount: 0,
      commentCount: 0,
      isActive: true,
      isPublic: true,
      sortOrder: 1,
      rules: [],
      requiredTags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'stock-discussion',
      name: 'Stock Discussion',
      slug: 'stock-discussion',
      description: 'Talk about specific stocks, companies, and trading',
      icon: '💼',
      color: '#3B82F6',
      postCount: 0,
      commentCount: 0,
      isActive: true,
      isPublic: true,
      sortOrder: 2,
      rules: [],
      requiredTags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'investment-strategy',
      name: 'Investment Strategy',
      slug: 'investment-strategy',
      description: 'Share and discuss investment strategies',
      icon: '🎯',
      color: '#8B5CF6',
      postCount: 0,
      commentCount: 0,
      isActive: true,
      isPublic: true,
      sortOrder: 3,
      rules: [],
      requiredTags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'beginner-questions',
      name: 'Beginner Questions',
      slug: 'beginner-questions',
      description: 'Ask basic investment and finance questions',
      icon: '❓',
      color: '#06B6D4',
      postCount: 0,
      commentCount: 0,
      isActive: true,
      isPublic: true,
      sortOrder: 4,
      rules: [],
      requiredTags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'general-discussion',
      name: 'General Discussion',
      slug: 'general-discussion',
      description: 'General financial topics and off-topic discussions',
      icon: '💬',
      color: '#6B7280',
      postCount: 0,
      commentCount: 0,
      isActive: true,
      isPublic: true,
      sortOrder: 5,
      rules: [],
      requiredTags: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]

  // Load categories
  const loadCategories = async () => {
    try {
      const response: ForumCategoriesResponse = await forumApi.getCategories()
      console.log('Loaded categories:', response.categories)
      if (response.categories && response.categories.length > 0) {
        setCategories(response.categories)
      } else {
        console.log('No categories found, attempting to seed...')
        try {
          const seedResponse = await forumApi.seedCategories()
          console.log('Seeding response:', seedResponse)
          // Try loading categories again after seeding
          const retryResponse: ForumCategoriesResponse = await forumApi.getCategories()
          if (retryResponse.categories && retryResponse.categories.length > 0) {
            setCategories(retryResponse.categories)
            toast.success(`Forum categories initialized (${retryResponse.categories.length} categories)`)
          } else {
            console.log('Still no categories after seeding, using fallback')
            setCategories(fallbackCategories)
          }
        } catch (seedError) {
          console.error('Failed to seed categories:', seedError)
          setCategories(fallbackCategories)
        }
      }
    } catch (error) {
      console.error("Failed to load categories:", error)
      console.log('Using fallback categories due to error')
      setCategories(fallbackCategories)
      toast.error("Using default categories - some features may be limited")
    } finally {
      setLoading(false)
    }
  }

  // Validation functions
  const validateForm = () => {
    const newErrors: typeof errors = {}

    if (!title.trim()) {
      newErrors.title = "Title is required"
    } else if (title.trim().length > 200) {
      newErrors.title = "Title cannot exceed 200 characters"
    }

    if (!content.trim()) {
      newErrors.content = "Content is required"
    } else if (content.trim().length > 5000) {
      newErrors.content = "Content cannot exceed 5000 characters"
    }

    if (!category) {
      newErrors.category = "Category is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Tag management
  const addTag = (e?: React.KeyboardEvent) => {
    if (e && e.key !== 'Enter') return
    
    const trimmedTag = tagInput.trim().toLowerCase()
    if (trimmedTag && !tags.includes(trimmedTag) && tags.length < 5) {
      setTags([...tags, trimmedTag])
      setTagInput("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  // Stock management
  const addStock = (e?: React.KeyboardEvent) => {
    if (e && e.key !== 'Enter') return
    
    const trimmedStock = stockInput.trim().toUpperCase()
    if (trimmedStock && !relatedStocks.includes(trimmedStock) && relatedStocks.length < 5) {
      setRelatedStocks([...relatedStocks, trimmedStock])
      setStockInput("")
    }
  }

  const removeStock = (stockToRemove: string) => {
    setRelatedStocks(relatedStocks.filter(stock => stock !== stockToRemove))
  }

  // Form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error("Please fix the form errors before submitting")
      return
    }

    try {
      setIsSubmitting(true)

      await forumApi.createPost({
        title: title.trim(),
        content: content.trim(),
        category,
        tags: tags.length > 0 ? tags : undefined,
        relatedStocks: relatedStocks.length > 0 ? relatedStocks : undefined,
        marketSentiment
      })

      toast.success("Post created successfully!")
      router.push("/forum")
      
    } catch (error) {
      console.error("Failed to create post:", error)
      toast.error("Failed to create post. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Load categories on mount
  useEffect(() => {
    loadCategories()
  }, [])

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish':
        return <TrendingUp className="h-4 w-4 text-success" />
      case 'bearish':
        return <TrendingDown className="h-4 w-4 text-error" />
      default:
        return <Minus className="h-4 w-4 text-warning" />
    }
  }

  const formatCategoryName = (slug: string) => {
    return slug.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading categories...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-4"
      >
        <Button variant="ghost" onClick={() => router.push("/forum")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Forum
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Create New Post</h1>
          <p className="text-muted-foreground">Share your insights with the community</p>
        </div>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Post Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Post Details</CardTitle>
              <CardDescription>Provide basic information about your post</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">
                  Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter a clear, descriptive title..."
                  className={errors.title ? "border-destructive" : ""}
                  maxLength={200}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  {errors.title && <span className="text-destructive">{errors.title}</span>}
                  <span>{title.length}/200</span>
                </div>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label>
                  Category <span className="text-destructive">*</span>
                </Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className={errors.category ? "border-destructive" : ""}>
                    <SelectValue placeholder={`Select a category (${categories.length} available)`} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.length === 0 ? (
                      <SelectItem value="loading" disabled>
                        No categories available
                      </SelectItem>
                    ) : (
                      categories.map((cat) => (
                        <SelectItem key={cat.slug} value={cat.slug}>
                          <div className="flex items-center gap-2">
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                            <Badge variant="secondary" className="text-xs">
                              {cat.postCount}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <span className="text-xs text-destructive">{errors.category}</span>
                )}
              </div>

              {/* Market Sentiment */}
              <div className="space-y-2">
                <Label>Market Sentiment</Label>
                <Select
                  value={marketSentiment}
                  onValueChange={(value: 'bullish' | 'bearish' | 'neutral') => setMarketSentiment(value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bullish">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-success" />
                        <span>Bullish</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="bearish">
                      <div className="flex items-center gap-2">
                        <TrendingDown className="h-4 w-4 text-error" />
                        <span>Bearish</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="neutral">
                      <div className="flex items-center gap-2">
                        <Minus className="h-4 w-4 text-warning" />
                        <span>Neutral</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  How do you feel about the market based on this post?
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Post Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Content</CardTitle>
              <CardDescription>Write the main body of your post</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="content">
                  Post Content <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Share your thoughts, analysis, or questions with the community..."
                  className={`min-h-[200px] ${errors.content ? "border-destructive" : ""}`}
                  maxLength={5000}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  {errors.content && <span className="text-destructive">{errors.content}</span>}
                  <span>{content.length}/5000</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tags and Stocks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle>Tags & Related Stocks</CardTitle>
              <CardDescription>Help others discover your post with relevant tags and stock symbols</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Tags */}
              <div className="space-y-2">
                <Label>Tags (Optional, max 5)</Label>
                <div className="flex gap-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={addTag}
                    placeholder="Type a tag and press Enter..."
                    disabled={tags.length >= 5}
                    maxLength={30}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addTag()}
                    disabled={!tagInput.trim() || tags.length >= 5}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        <Hash className="h-2 w-2 mr-1" />
                        {tag}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTag(tag)}
                          className="h-4 w-4 p-0 ml-1 hover:bg-transparent"
                        >
                          <X className="h-2 w-2" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  Add relevant tags to help categorize your post
                </p>
              </div>

              <Separator />

              {/* Related Stocks */}
              <div className="space-y-2">
                <Label>Related Stocks (Optional, max 5)</Label>
                <div className="flex gap-2">
                  <Input
                    value={stockInput}
                    onChange={(e) => setStockInput(e.target.value)}
                    onKeyPress={addStock}
                    placeholder="Enter stock symbol (e.g., AAPL) and press Enter..."
                    disabled={relatedStocks.length >= 5}
                    maxLength={10}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addStock()}
                    disabled={!stockInput.trim() || relatedStocks.length >= 5}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {relatedStocks.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {relatedStocks.map((stock) => (
                      <Badge key={stock} variant="outline" className="text-xs">
                        <DollarSign className="h-2 w-2 mr-1" />
                        {stock}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeStock(stock)}
                          className="h-4 w-4 p-0 ml-1 hover:bg-transparent"
                        >
                          <X className="h-2 w-2" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  Mention stock symbols relevant to your discussion
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Preview */}
        {(title || content) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Preview</CardTitle>
                <CardDescription>How your post will appear to other users</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border rounded-lg bg-muted/20">
                  {/* Preview badges */}
                  <div className="flex items-center gap-2 flex-wrap mb-3">
                    {category && (
                      <Badge variant="outline" className="text-xs">
                        {formatCategoryName(category)}
                      </Badge>
                    )}
                    {getSentimentIcon(marketSentiment)}
                  </div>

                  {/* Preview title */}
                  {title && (
                    <h3 className="text-lg font-semibold mb-2 line-clamp-2">
                      {title}
                    </h3>
                  )}

                  {/* Preview content */}
                  {content && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                      {content.substring(0, 200)}
                      {content.length > 200 && '...'}
                    </p>
                  )}

                  {/* Preview tags and stocks */}
                  {(tags.length > 0 || relatedStocks.length > 0) && (
                    <div className="flex items-center gap-2 flex-wrap">
                      {tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          <Hash className="h-2 w-2 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                      {relatedStocks.map((stock) => (
                        <Badge key={stock} variant="outline" className="text-xs">
                          ${stock}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Submit Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="flex items-center justify-between gap-4 pt-4"
        >
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/forum")}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          
          <Button
            type="submit"
            disabled={isSubmitting || !title.trim() || !content.trim() || !category}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <MessageSquare className="h-4 w-4 mr-2" />
                Publish Post
              </>
            )}
          </Button>
        </motion.div>
      </form>
    </div>
  )
}
