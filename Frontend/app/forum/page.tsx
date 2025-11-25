"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { motion } from "framer-motion"
import { 
  MessageSquare, 
  Plus, 
  TrendingUp, 
  Users, 
  Clock,
  ChevronLeft,
  ChevronRight,
  Loader2
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { 
  forumApi, 
  ForumPost, 
  ForumCategory, 
  ForumPostsResponse, 
  ForumCategoriesResponse 
} from "@/lib/api"
import { 
  PostCard, 
  ForumSearchBar, 
  CategoryBadge 
} from "@/components/forum/ForumComponents"

const POSTS_PER_PAGE = 10

export default function ForumPage() {
  const { user } = useAuth()
  const router = useRouter()
  
  // State management
  const [posts, setPosts] = useState<ForumPost[]>([])
  const [categories, setCategories] = useState<ForumCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [postsLoading, setPostsLoading] = useState(false)
  
  // Pagination and filters
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalPosts, setTotalPosts] = useState(0)
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [selectedSentiment, setSelectedSentiment] = useState<string>("")
  const [sortBy, setSortBy] = useState("createdAt")
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>("desc")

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
      if (response.categories && response.categories.length > 0) {
        setCategories(response.categories)
      } else {
        console.log('No categories found, attempting to seed...')
        try {
          await forumApi.seedCategories()
          // Try loading categories again after seeding
          const retryResponse: ForumCategoriesResponse = await forumApi.getCategories()
          if (retryResponse.categories && retryResponse.categories.length > 0) {
            setCategories(retryResponse.categories)
          } else {
            setCategories(fallbackCategories)
          }
        } catch (seedError) {
          console.error('Failed to seed categories:', seedError)
          setCategories(fallbackCategories)
        }
      }
    } catch (error) {
      console.error("Failed to load categories:", error)
      setCategories(fallbackCategories)
      toast.error("Using default categories - some features may be limited")
    }
  }

  // Load posts
  const loadPosts = async (page = 1, resetPosts = false) => {
    try {
      if (resetPosts) {
        setPostsLoading(true)
      }

      const params = {
        page,
        limit: POSTS_PER_PAGE,
        ...(selectedCategory && { category: selectedCategory }),
        ...(selectedSentiment && { marketSentiment: selectedSentiment as any }),
        ...(searchQuery && { search: searchQuery }),
        sortBy,
        sortOrder
      }

      const response: ForumPostsResponse = await forumApi.getAllPosts(params)
      
      if (resetPosts || page === 1) {
        setPosts(response.posts)
      } else {
        setPosts(prev => [...prev, ...response.posts])
      }
      
      setCurrentPage(response.pagination.currentPage)
      setTotalPages(response.pagination.totalPages)
      setTotalPosts(response.pagination.totalPosts)
      
    } catch (error) {
      console.error("Failed to load posts:", error)
      toast.error("Failed to load forum posts")
    } finally {
      setPostsLoading(false)
      setLoading(false)
    }
  }

  // Search posts
  const searchPosts = async (query: string) => {
    try {
      setSearchQuery(query)
      if (query.trim()) {
        setPostsLoading(true)
        const response: ForumPostsResponse = await forumApi.searchPosts({
          q: query,
          ...(selectedCategory && { category: selectedCategory }),
          ...(selectedSentiment && { marketSentiment: selectedSentiment as any }),
          page: 1,
          limit: POSTS_PER_PAGE
        })
        
        setPosts(response.posts)
        setCurrentPage(response.pagination.currentPage)
        setTotalPages(response.pagination.totalPages)
        setTotalPosts(response.pagination.totalPosts)
      } else {
        // If search query is empty, reload regular posts
        loadPosts(1, true)
      }
    } catch (error) {
      console.error("Search failed:", error)
      toast.error("Search failed. Please try again.")
    } finally {
      setPostsLoading(false)
    }
  }

  // Handle post interactions
  const handlePostLike = async (postId: string, action: 'like' | 'dislike') => {
    try {
      await forumApi.togglePostLike(postId, action)
      // Reload posts to get updated counts
      loadPosts(currentPage, true)
      toast.success(`Post ${action}d successfully`)
    } catch (error) {
      console.error("Failed to like post:", error)
      toast.error(`Failed to ${action} post`)
    }
  }

  const handlePostDelete = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return
    
    try {
      await forumApi.deletePost(postId)
      toast.success("Post deleted successfully")
      loadPosts(currentPage, true)
    } catch (error) {
      console.error("Failed to delete post:", error)
      toast.error("Failed to delete post")
    }
  }

  // Filter and sort handlers
  const handleSortChange = (newSortBy: string, newOrder: 'asc' | 'desc') => {
    setSortBy(newSortBy)
    setSortOrder(newOrder)
    loadPosts(1, true)
  }

  const handleFilterChange = (filters: { category?: string; sentiment?: string }) => {
    setSelectedCategory(filters.category || "")
    setSelectedSentiment(filters.sentiment || "")
    setCurrentPage(1)
    loadPosts(1, true)
  }

  // Pagination
  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    loadPosts(page, true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Initial load
  useEffect(() => {
    Promise.all([loadCategories(), loadPosts()])
  }, [])

  // Reload posts when filters change
  useEffect(() => {
    if (!loading) {
      loadPosts(1, true)
    }
  }, [sortBy, sortOrder, selectedCategory, selectedSentiment])

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading forum...</span>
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
        className="space-y-2"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-info" />
            <h1 className="text-3xl font-bold tracking-tight">Community Forum</h1>
          </div>
          <Button onClick={() => router.push("/forum/new")} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Post
          </Button>
        </div>
        <p className="text-muted-foreground">
          Connect with fellow investors, share insights, and discuss market trends
        </p>
      </motion.div>

      {/* Categories Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-success" />
              Forum Categories
            </CardTitle>
            <CardDescription>Browse posts by category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={!selectedCategory ? "default" : "outline"}
                size="sm"
                onClick={() => handleFilterChange({ category: "", sentiment: selectedSentiment })}
                className="text-xs"
              >
                All Posts
                <Badge variant="secondary" className="ml-2 text-xs">
                  {totalPosts}
                </Badge>
              </Button>
              {categories.map((category) => (
                <CategoryBadge
                  key={category.slug}
                  category={category}
                  isActive={selectedCategory === category.slug}
                  onClick={(slug) => handleFilterChange({ 
                    category: slug, 
                    sentiment: selectedSentiment 
                  })}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <ForumSearchBar
          onSearch={searchPosts}
          onSortChange={handleSortChange}
          onFilterChange={handleFilterChange}
          categories={categories}
        />
      </motion.div>

      {/* Posts List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="space-y-4"
      >
        {postsLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Loading posts...</span>
            </div>
          </div>
        ) : posts.length > 0 ? (
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              currentUserId={user?.id}
              onLike={handlePostLike}
              onEdit={(post) => router.push(`/forum/edit/${post._id}`)}
              onDelete={handlePostDelete}
              onClick={(postId) => router.push(`/forum/${postId}`)}
            />
          ))
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="py-12 text-center">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No posts found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery 
                  ? `No posts match your search for "${searchQuery}"`
                  : "Be the first to start a discussion!"
                }
              </p>
              <Button onClick={() => router.push("/forum/new")}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Post
              </Button>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex items-center justify-center gap-2"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNumber;
              if (totalPages <= 5) {
                pageNumber = i + 1;
              } else if (currentPage <= 3) {
                pageNumber = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNumber = totalPages - 4 + i;
              } else {
                pageNumber = currentPage - 2 + i;
              }

              return (
                <Button
                  key={pageNumber}
                  variant={currentPage === pageNumber ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePageChange(pageNumber)}
                  className="w-8 h-8 p-0"
                >
                  {pageNumber}
                </Button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </motion.div>
      )}

      {/* Forum Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-info" />
              Forum Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <div className="text-lg font-bold text-info">{totalPosts}</div>
                <div className="text-xs text-muted-foreground">Total Posts</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <div className="text-lg font-bold text-success">{categories.length}</div>
                <div className="text-xs text-muted-foreground">Categories</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <div className="text-lg font-bold text-warning">
                  {categories.reduce((sum, cat) => sum + cat.commentCount, 0)}
                </div>
                <div className="text-xs text-muted-foreground">Comments</div>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <div className="text-lg font-bold text-accent">Active</div>
                <div className="text-xs text-muted-foreground">Community</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
