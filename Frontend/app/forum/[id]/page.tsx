"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { motion, AnimatePresence } from "framer-motion"
import { formatDistanceToNow } from "date-fns"
import {
  ArrowLeft,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Eye,
  Calendar,
  Hash,
  TrendingUp,
  TrendingDown,
  Minus,
  User,
  Star,
  Pin,
  MoreHorizontal,
  Edit,
  Trash2,
  Send,
  Loader2,
  Reply
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import {
  forumApi,
  ForumPost,
  ForumComment,
  ForumPostResponse,
  ForumCommentsResponse
} from "@/lib/api"
import { CommentCard } from "@/components/forum/ForumComponents"

export default function ForumPostPage() {
  const { user } = useAuth()
  const router = useRouter()
  const params = useParams()
  const postId = params.id as string

  // State management
  const [post, setPost] = useState<ForumPost | null>(null)
  const [comments, setComments] = useState<ForumComment[]>([])
  const [loading, setLoading] = useState(true)
  const [commentsLoading, setCommentsLoading] = useState(false)
  const [newComment, setNewComment] = useState("")
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [replyingToComment, setReplyingToComment] = useState<ForumComment | null>(null)
  const [replyContent, setReplyContent] = useState("")

  // Redirect if not authenticated
  if (!user) {
    router.push("/login")
    return null
  }

  // Load post and initial comments
  const loadPost = async () => {
    try {
      const response: ForumPostResponse = await forumApi.getPostById(postId)
      setPost(response.post)
      setComments(response.comments)
    } catch (error) {
      console.error("Failed to load post:", error)
      toast.error("Failed to load post")
      router.push("/forum")
    } finally {
      setLoading(false)
    }
  }

  // Load more comments
  const loadComments = async () => {
    if (!post) return
    
    try {
      setCommentsLoading(true)
      const response: ForumCommentsResponse = await forumApi.getComments(post._id)
      setComments(response.comments)
    } catch (error) {
      console.error("Failed to load comments:", error)
      toast.error("Failed to load comments")
    } finally {
      setCommentsLoading(false)
    }
  }

  // Handle post interactions
  const handlePostLike = async (action: 'like' | 'dislike') => {
    if (!post) return
    
    try {
      await forumApi.togglePostLike(post._id, action)
      // Reload post to get updated counts
      await loadPost()
      toast.success(`Post ${action}d successfully`)
    } catch (error) {
      console.error("Failed to like post:", error)
      toast.error(`Failed to ${action} post`)
    }
  }

  const handlePostEdit = () => {
    router.push(`/forum/edit/${postId}`)
  }

  const handlePostDelete = async () => {
    if (!post || !confirm("Are you sure you want to delete this post?")) return
    
    try {
      await forumApi.deletePost(post._id)
      toast.success("Post deleted successfully")
      router.push("/forum")
    } catch (error) {
      console.error("Failed to delete post:", error)
      toast.error("Failed to delete post")
    }
  }

  // Handle comments
  const handleCommentSubmit = async () => {
    if (!post || !newComment.trim()) return
    
    try {
      setIsSubmittingComment(true)
      await forumApi.createComment({
        postId: post._id,
        content: newComment,
        marketSentiment: 'neutral'
      })
      setNewComment("")
      toast.success("Comment posted successfully")
      await loadComments()
    } catch (error) {
      console.error("Failed to post comment:", error)
      toast.error("Failed to post comment")
    } finally {
      setIsSubmittingComment(false)
    }
  }

  const handleCommentReply = (comment: ForumComment) => {
    setReplyingToComment(comment)
    setReplyContent("")
  }

  const handleReplySubmit = async (parentComment: ForumComment, content: string) => {
    if (!post || !content.trim()) return
    
    try {
      await forumApi.createComment({
        postId: post._id,
        content: content,
        parentCommentId: parentComment._id,
        marketSentiment: 'neutral'
      })
      toast.success("Reply posted successfully")
      setReplyingToComment(null)
      await loadComments()
    } catch (error) {
      console.error("Failed to post reply:", error)
      toast.error("Failed to post reply")
    }
  }

  const handleCommentLike = async (commentId: string, action: 'like' | 'dislike') => {
    // This would need a separate API endpoint for comment likes
    // For now, we'll just show a message
    toast.info("Comment reactions will be available soon!")
  }

  const handleCommentEdit = (comment: ForumComment) => {
    // This would open an edit dialog
    toast.info("Comment editing will be available soon!")
  }

  const handleCommentDelete = async (commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) return
    
    try {
      await forumApi.deleteComment(commentId)
      toast.success("Comment deleted successfully")
      await loadComments()
    } catch (error) {
      console.error("Failed to delete comment:", error)
      toast.error("Failed to delete comment")
    }
  }

  // Helper functions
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

  useEffect(() => {
    if (postId) {
      loadPost()
    }
  }, [postId])

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading post...</span>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Post not found</h3>
          <p className="text-muted-foreground mb-4">The post you're looking for doesn't exist or has been deleted.</p>
          <Button onClick={() => router.push("/forum")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Forum
          </Button>
        </div>
      </div>
    )
  }

  const isOwner = user?.id === post.userId._id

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
          <h1 className="text-3xl font-bold tracking-tight">Post Details</h1>
          <p className="text-muted-foreground">View and discuss this community post</p>
        </div>
      </motion.div>

      {/* Post Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card className={`border-border/50 bg-card/50 backdrop-blur-sm ${getSentimentColor(post.marketSentiment)}`}>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-4">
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
                <CardTitle className="text-2xl leading-tight">{post.title}</CardTitle>

                {/* Author info */}
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-sm">
                      {post.userId.name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{post.userId.name}</p>
                    <p className="text-xs text-muted-foreground">{post.userId.email}</p>
                  </div>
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
                    <DropdownMenuItem onClick={handlePostEdit}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handlePostDelete} className="text-destructive">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Post content */}
            <div className="prose prose-sm max-w-none">
              <p className="text-base leading-relaxed whitespace-pre-wrap">{post.content}</p>
            </div>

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

            <Separator />

            {/* Post stats and actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  {post.views} views
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" />
                  {post.commentCount} {post.commentCount === 1 ? 'comment' : 'comments'}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePostLike('like')}
                  className="h-9"
                >
                  <ThumbsUp className="h-4 w-4 mr-2" />
                  {post.likes}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePostLike('dislike')}
                  className="h-9"
                >
                  <ThumbsDown className="h-4 w-4 mr-2" />
                  {post.dislikes}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* New Comment Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg">Add a Comment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts on this post..."
              className="min-h-[100px]"
            />
            <div className="flex justify-end">
              <Button
                onClick={handleCommentSubmit}
                disabled={!newComment.trim() || isSubmittingComment}
              >
                <Send className="h-4 w-4 mr-2" />
                {isSubmittingComment ? 'Posting...' : 'Post Comment'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Comments Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Comments ({post.commentCount})
          </h2>
          {commentsLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        </div>

        {comments.length > 0 ? (
          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentCard
                key={comment._id}
                comment={comment}
                currentUserId={user.id}
                onLike={handleCommentLike}
                onReply={handleCommentReply}
                onEdit={handleCommentEdit}
                onDelete={handleCommentDelete}
                isReplying={replyingToComment?._id === comment._id}
                onCancelReply={() => setReplyingToComment(null)}
                onSubmitReply={(content) => handleReplySubmit(comment, content)}
              />
            ))}
          </div>
        ) : (
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="py-8 text-center">
              <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No comments yet. Be the first to comment!</p>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  )
}
