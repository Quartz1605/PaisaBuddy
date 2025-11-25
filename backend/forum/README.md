# 📊 Investors Forum Backend

A comprehensive forum system for investors to discuss market trends, stocks, and investment strategies.

## 🏗️ Architecture

The forum follows the same pattern as other modules in the backend:
- **Models**: Database schemas for posts, comments, and categories
- **Controllers**: Business logic and API handlers
- **Routes**: API endpoint definitions
- **Middleware**: Authentication and validation

## 📁 File Structure

```
forum/
├── ForumPostModel.js      # Post schema and methods
├── ForumCommentModel.js   # Comment schema and methods
├── ForumCategoryModel.js  # Category schema and methods
├── ForumController.js     # All API controllers
├── ForumRoutes.js         # Route definitions
├── seedCategories.js      # Initial category data
└── README.md             # This file
```

## 🗄️ Database Models

### ForumPostModel
- **Fields**: title, content, category, tags, likes, views, comments
- **Features**: Market sentiment, related stocks, engagement metrics
- **Indexes**: User, category, status, text search

### ForumCommentModel
- **Fields**: content, parentCommentId, depth, likes
- **Features**: Nested comments (up to 3 levels), market sentiment
- **Indexes**: Post, user, parent comment

### ForumCategoryModel
- **Fields**: name, slug, description, icon, color
- **Features**: Statistics tracking, rules, sort order
- **Indexes**: Slug, active status

## 🚀 API Endpoints

### Posts
- `POST /forum/posts` - Create new post (Protected)
- `GET /forum/posts` - Get all posts with filters
- `GET /forum/posts/:id` - Get post by ID with comments
- `PUT /forum/posts/:id` - Update post (Owner only)
- `DELETE /forum/posts/:id` - Delete post (Owner only)
- `POST /forum/posts/:id/like` - Like/dislike post (Protected)

### Comments
- `POST /forum/comments` - Create new comment (Protected)
- `GET /forum/posts/:postId/comments` - Get comments for post
- `PUT /forum/comments/:id` - Update comment (Owner only)
- `DELETE /forum/comments/:id` - Delete comment (Owner only)

### Categories
- `GET /forum/categories` - Get all categories
- `GET /forum/categories/stats` - Get category statistics

### Search
- `GET /forum/search` - Search posts with filters

## 🔧 Query Parameters

### Posts
- `category` - Filter by category slug
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `sortBy` - Sort field (default: 'createdAt')
- `sortOrder` - Sort direction ('asc' or 'desc')
- `search` - Text search query
- `marketSentiment` - Filter by sentiment ('bullish', 'bearish', 'neutral')
- `userId` - Filter by user ID

### Comments
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)

### Search
- `q` - Search query (min 2 characters)
- `category` - Filter by category
- `marketSentiment` - Filter by sentiment
- `page` - Page number
- `limit` - Items per page

## 📊 Categories

The forum includes 9 predefined categories:

1. **Market Analysis** 📈 - Market trends and predictions
2. **Stock Discussion** 💼 - Specific stocks and companies
3. **Investment Strategy** 🎯 - Investment strategies
4. **News Discussion** 📰 - Financial news impact
5. **Portfolio Review** 📊 - Portfolio feedback
6. **Beginner Questions** ❓ - Basic investment questions
7. **Technical Analysis** 📉 - Charts and indicators
8. **Fundamental Analysis** 📋 - Company fundamentals
9. **General Discussion** 💬 - General topics

## 🔐 Authentication

Most endpoints require authentication via JWT cookies:
- Protected routes use `authMiddleware`
- User ID is extracted from JWT token
- Owner-only operations check user permissions

## 📈 Features

### Engagement Metrics
- **Likes/Dislikes**: Post and comment reactions
- **Views**: Post view tracking
- **Comments**: Nested comment system
- **Engagement Rate**: Calculated metrics

### Market Integration
- **Related Stocks**: Link posts to specific stocks
- **Market Sentiment**: Bullish/bearish/neutral tagging
- **Stock Mentions**: Automatic stock symbol detection

### Content Management
- **Soft Delete**: Posts/comments marked as deleted
- **Featured Posts**: Highlight important content
- **Pinned Posts**: Keep important posts at top
- **Text Search**: Full-text search across posts

### Moderation
- **Category Rules**: Guidelines per category
- **Content Validation**: Length limits and validation
- **Status Management**: Active/locked/deleted states

## 🚀 Getting Started

1. **Seed Categories**: Run `node forum/seedCategories.js` to populate initial categories
2. **Test APIs**: Use the endpoints above to test functionality
3. **Frontend Integration**: Connect your frontend to these APIs

## 📝 Example Usage

### Create a Post
```bash
POST /forum/posts
{
  "title": "Market Analysis: Tech Stocks Rally",
  "content": "Today's tech sector showed strong performance...",
  "category": "market-analysis",
  "tags": ["tech", "analysis", "rally"],
  "relatedStocks": ["TCS", "INFY", "WIPRO"],
  "marketSentiment": "bullish"
}
```

### Create a Comment
```bash
POST /forum/comments
{
  "postId": "post_id_here",
  "content": "Great analysis! I agree with your points.",
  "marketSentiment": "bullish"
}
```

### Search Posts
```bash
GET /forum/search?q=tech stocks&category=market-analysis&marketSentiment=bullish
```

## 🔄 Integration with Existing System

The forum integrates seamlessly with your existing backend:
- Uses same authentication system
- Follows same coding patterns
- Shares user model references
- Maintains consistent API structure

## 🎯 Future Enhancements

- **Real-time Updates**: WebSocket integration for live discussions
- **Advanced Moderation**: Automated content filtering
- **Analytics**: Detailed engagement analytics
- **Notifications**: User notification system
- **File Uploads**: Image and document attachments
- **Voting System**: Advanced voting mechanisms
