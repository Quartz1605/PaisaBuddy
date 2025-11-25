"use client"

import { useState } from "react"
import { formatDistanceToNow } from "date-fns"
import { motion, AnimatePresence } from "framer-motion"
import {
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Eye,
  Calendar,
  User,
  Hash,
  TrendingUp,
  TrendingDown,
  Minus,
  Search,
  Filter,
  ArrowUp,
  ArrowDown,
  Clock,
  Star,
  Pin,
  MoreHorizontal,
  Edit,
  Trash2,
  Reply,
  Send
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { ForumPost, ForumComment, ForumCategory } from "@/lib/api"

interface PostCardProps {
  post: ForumPost
  currentUserId?: string
  onLike?: (postId: string, action: 'like' | 'dislike') => void
  onEdit?: (post: ForumPost) => void
  onDelete?: (postId: string) => void
  onClick?: (postId: string) => void
}

export const PostCard = ({ 
  post, 
  currentUserId, 
  onLike, 
  onEdit, 
  onDelete, 
  onClick 
}: PostCardProps) => {
  const [isLiking, setIsLiking] = useState(false)
  const isOwner = currentUserId === post.userId._id

  const handleLike = async (action: 'like' | 'dislike') => {
    if (isLiking || !onLike) return
    setIsLiking(true)
    try {
      await onLike(post._id, action)
    } finally {
      setIsLiking(false)
    }
  }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish':
        return <TrendingUp className="h-3 w-3 text-success" />
      case 'bearish':
        return <TrendingDown className="h-3 w-3 text-error" />
      default:
        return <Minus className="h-3 w-3 text-warning" />
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish':
        return "border-success/20 bg-success/5"
      case 'bearish':
        return "border-error/20 bg-error/5"
      default:
        return "border-warning/20 bg-warning/5"
    }
  }

  const formatCategory = (category: string) => {
    return category.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card 
        className={`border-border/50 bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all cursor-pointer ${getSentimentColor(post.marketSentiment)}`}
        onClick={() => onClick?.(post._id)}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              {/* Post badges and metadata */}
              <div className="flex items-center gap-2 flex-wrap">
                {post.isPinned && (
                  <Badge variant="outline" className="text-xs bg-accent/10 border-accent">
                    <Pin className="h-3 w-3 mr-1" />
                    Pinned
                  </Badge>
                )}
                {post.isFeatured && (
                  <Badge variant="outline" className="text-xs bg-success/10 border-success">
                    <Star className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                )}
                <Badge variant="outline" className="text-xs">
                  {formatCategory(post.category)}
                </Badge>
                {getSentimentIcon(post.marketSentiment)}
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                </div>
              </div>

              {/* Post title */}
              <CardTitle className="text-lg leading-tight hover:text-primary transition-colors">
                {post.title}
              </CardTitle>

              {/* Post content preview */}
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                {post.content.substring(0, 200)}
                {post.content.length > 200 && '...'}
              </p>

              {/* Tags and stocks */}
              <div className="flex items-center gap-2 flex-wrap">
                {post.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    <Hash className="h-2 w-2 mr-1" />
                    {tag}
                  </Badge>
                ))}
                {post.relatedStocks.map((stock, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    ${stock}
                  </Badge>
                ))}
              </div>

              {/* Author info */}
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {post.userId.name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm text-muted-foreground">{post.userId.name}</span>
              </div>
            </div>

            {/* Post actions */}
            {isOwner && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit?.(post) }}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => { e.stopPropagation(); onDelete?.(post._id) }}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="flex items-center justify-between">
            {/* Engagement metrics */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {post.views}
              </div>
              <div className="flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                {post.commentCount}
              </div>
            </div>

            {/* Like/Dislike buttons */}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleLike('like') }}
                disabled={isLiking}
                className="h-8 px-2"
              >
                <ThumbsUp className="h-3 w-3 mr-1" />
                {post.likes}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleLike('dislike') }}
                disabled={isLiking}
                className="h-8 px-2"
              >
                <ThumbsDown className="h-3 w-3 mr-1" />
                {post.dislikes}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

interface CommentCardProps {
  comment: ForumComment
  currentUserId?: string
  onLike?: (commentId: string, action: 'like' | 'dislike') => void
  onReply?: (comment: ForumComment) => void
  onEdit?: (comment: ForumComment) => void
  onDelete?: (commentId: string) => void
  isReplying?: boolean
  onCancelReply?: () => void
  onSubmitReply?: (content: string) => void
}

export const CommentCard = ({
  comment,
  currentUserId,
  onLike,
  onReply,
  onEdit,
  onDelete,
  isReplying,
  onCancelReply,
  onSubmitReply
}: CommentCardProps) => {
  const [replyContent, setReplyContent] = useState("")
  const [isLiking, setIsLiking] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isOwner = currentUserId === comment.userId._id

  const handleLike = async (action: 'like' | 'dislike') => {
    if (isLiking || !onLike) return
    setIsLiking(true)
    try {
      await onLike(comment._id, action)
    } finally {
      setIsLiking(false)
    }
  }

  const handleSubmitReply = async () => {
    if (!replyContent.trim() || !onSubmitReply) return
    setIsSubmitting(true)
    try {
      await onSubmitReply(replyContent)
      setReplyContent("")
    } finally {
      setIsSubmitting(false)
    }
  }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish':
        return <TrendingUp className="h-3 w-3 text-success" />
      case 'bearish':
        return <TrendingDown className="h-3 w-3 text-error" />
      default:
        return <Minus className="h-3 w-3 text-warning" />
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className={`ml-${comment.depth * 4} border-l-2 border-border/20 pl-4`}
    >
      <Card className="border-border/30 bg-card/30">
        <CardContent className="pt-4">
          <div className="space-y-3">
            {/* Comment header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 flex-1">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {comment.userId.name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{comment.userId.name}</span>
                {getSentimentIcon(comment.marketSentiment)}
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                </span>
                {comment.depth > 0 && (
                  <Badge variant="outline" className="text-xs">
                    Reply
                  </Badge>
                )}
              </div>

              {isOwner && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit?.(comment)}>
                      <Edit className="h-3 w-3 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onDelete?.(comment._id)}
                      className="text-destructive"
                    >
                      <Trash2 className="h-3 w-3 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            {/* Comment content */}
            <p className="text-sm leading-relaxed">{comment.content}</p>

            {/* Comment actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleLike('like')}
                  disabled={isLiking}
                  className="h-7 px-2 text-xs"
                >
                  <ThumbsUp className="h-3 w-3 mr-1" />
                  {comment.likes}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleLike('dislike')}
                  disabled={isLiking}
                  className="h-7 px-2 text-xs"
                >
                  <ThumbsDown className="h-3 w-3 mr-1" />
                  {comment.dislikes}
                </Button>
                
                {comment.depth < 3 && onReply && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onReply(comment)}
                    className="h-7 px-2 text-xs"
                  >
                    <Reply className="h-3 w-3 mr-1" />
                    Reply
                  </Button>
                )}
              </div>

              {comment.replyCount > 0 && (
                <span className="text-xs text-muted-foreground">
                  {comment.replyCount} {comment.replyCount === 1 ? 'reply' : 'replies'}
                </span>
              )}
            </div>

            {/* Reply form */}
            <AnimatePresence>
              {isReplying && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2"
                >
                  <Textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Write your reply..."
                    className="min-h-[80px] text-sm"
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={handleSubmitReply}
                      disabled={!replyContent.trim() || isSubmitting}
                    >
                      <Send className="h-3 w-3 mr-1" />
                      {isSubmitting ? 'Sending...' : 'Reply'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={onCancelReply}>
                      Cancel
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

interface CategoryBadgeProps {
  category: ForumCategory
  isActive?: boolean
  onClick?: (slug: string) => void
}

export const CategoryBadge = ({ category, isActive, onClick }: CategoryBadgeProps) => {
  return (
    <Button
      variant={isActive ? "default" : "outline"}
      size="sm"
      onClick={() => onClick?.(category.slug)}
      className="text-xs"
      style={{ 
        borderColor: isActive ? category.color : undefined,
        backgroundColor: isActive ? category.color : undefined 
      }}
    >
      <span className="mr-1">{category.icon}</span>
      {category.name}
      <Badge variant="secondary" className="ml-2 text-xs">
        {category.postCount}
      </Badge>
    </Button>
  )
}

interface ForumSearchBarProps {
  onSearch: (query: string) => void
  onSortChange: (sortBy: string, order: 'asc' | 'desc') => void
  onFilterChange: (filters: { category?: string; sentiment?: string }) => void
  categories: ForumCategory[]
}

export const ForumSearchBar = ({ 
  onSearch, 
  onSortChange, 
  onFilterChange, 
  categories 
}: ForumSearchBarProps) => {
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState("createdAt")
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>("desc")
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [selectedSentiment, setSelectedSentiment] = useState<string>("")

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch(searchQuery)
  }

  const handleSortChange = (newSortBy: string) => {
    const newOrder = sortBy === newSortBy && sortOrder === 'desc' ? 'asc' : 'desc'
    setSortBy(newSortBy)
    setSortOrder(newOrder)
    onSortChange(newSortBy, newOrder)
  }

  const handleFilterChange = (type: 'category' | 'sentiment', value: string) => {
    if (type === 'category') {
      const categoryValue = value === 'all' ? '' : value
      setSelectedCategory(categoryValue)
      onFilterChange({ category: categoryValue, sentiment: selectedSentiment === 'all' ? '' : selectedSentiment })
    } else {
      const sentimentValue = value === 'all' ? '' : value
      setSelectedSentiment(sentimentValue)
      onFilterChange({ category: selectedCategory === 'all' ? '' : selectedCategory, sentiment: sentimentValue })
    }
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardContent className="pt-4">
        <div className="flex flex-col gap-4">
          {/* Search form */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts..."
                className="pl-10"
              />
            </div>
            <Button type="submit">Search</Button>
          </form>

          {/* Filters and sorting */}
          <div className="flex flex-wrap gap-2 items-center">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Filter:</span>
            </div>

            <Select value={selectedCategory || 'all'} onValueChange={(value) => handleFilterChange('category', value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.slug} value={category.slug}>
                    <span className="mr-2">{category.icon}</span>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedSentiment || 'all'} onValueChange={(value) => handleFilterChange('sentiment', value)}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="All sentiment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sentiment</SelectItem>
                <SelectItem value="bullish">
                  <TrendingUp className="h-3 w-3 mr-2 text-success" />
                  Bullish
                </SelectItem>
                <SelectItem value="bearish">
                  <TrendingDown className="h-3 w-3 mr-2 text-error" />
                  Bearish
                </SelectItem>
                <SelectItem value="neutral">
                  <Minus className="h-3 w-3 mr-2 text-warning" />
                  Neutral
                </SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center gap-1">
              <span className="text-sm text-muted-foreground">Sort:</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSortChange('createdAt')}
                className={sortBy === 'createdAt' ? 'bg-accent' : ''}
              >
                <Clock className="h-3 w-3 mr-1" />
                Date
                {sortBy === 'createdAt' && (
                  sortOrder === 'desc' ? <ArrowDown className="h-3 w-3 ml-1" /> : <ArrowUp className="h-3 w-3 ml-1" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSortChange('likes')}
                className={sortBy === 'likes' ? 'bg-accent' : ''}
              >
                <ThumbsUp className="h-3 w-3 mr-1" />
                Likes
                {sortBy === 'likes' && (
                  sortOrder === 'desc' ? <ArrowDown className="h-3 w-3 ml-1" /> : <ArrowUp className="h-3 w-3 ml-1" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleSortChange('commentCount')}
                className={sortBy === 'commentCount' ? 'bg-accent' : ''}
              >
                <MessageSquare className="h-3 w-3 mr-1" />
                Comments
                {sortBy === 'commentCount' && (
                  sortOrder === 'desc' ? <ArrowDown className="h-3 w-3 ml-1" /> : <ArrowUp className="h-3 w-3 ml-1" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
