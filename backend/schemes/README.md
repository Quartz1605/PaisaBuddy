# 🏛️ Government Schemes API

A comprehensive API for accessing government schemes and benefits that users can take advantage of.

## 🏗️ Architecture

The schemes module follows the same pattern as other modules in the backend:
- **SchemeModel**: Database schema for government schemes
- **SchemeController**: Business logic and API handlers
- **SchemeRoutes**: API endpoint definitions
- **seedSchemes.js**: Database population script

## 📁 File Structure

```
schemes/
├── SchemeModel.js       # Scheme schema and methods
├── SchemeController.js  # All API controllers
├── SchemeRoutes.js      # Route definitions
├── seedSchemes.js       # Initial schemes data
└── README.md           # This file
```

## 🗄️ Database Model

### SchemeModel
- **Core Fields**: name, description, valid_link, latest_stats
- **Categorization**: category, department, tags
- **Financial Details**: interest_rate, minimum_investment, maximum_investment
- **Validity**: is_active, validity_period, launch_date
- **Engagement**: view_count, bookmark_count
- **Eligibility**: eligibility_criteria, benefits

## 🚀 API Endpoints

### Schemes
- `GET /schemes` - Get all schemes with filters
- `GET /schemes/:id` - Get scheme by ID
- `GET /schemes/search` - Search schemes
- `GET /schemes/popular` - Get popular schemes (most viewed)
- `GET /schemes/recent` - Get recent schemes

### Categories
- `GET /schemes/categories` - Get all categories
- `GET /schemes/categories/:category` - Get schemes by category

### Statistics
- `GET /schemes/stats` - Get scheme statistics

### Interactions
- `POST /schemes/:id/bookmark` - Toggle bookmark (for future use)

## 🔧 Query Parameters

### Get All Schemes
- `category` - Filter by category
- `department` - Filter by government department
- `search` - Text search query
- `is_active` - Filter by active status (default: true)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `sortBy` - Sort field (default: 'view_count')
- `sortOrder` - Sort direction ('asc' or 'desc')

### Search Schemes
- `q` - Search query (min 2 characters)
- `category` - Filter by category
- `department` - Filter by department
- `page` - Page number
- `limit` - Items per page

### Get Schemes by Category
- `page` - Page number
- `limit` - Items per page

## 📊 Categories

The schemes are organized into 9 categories:

1. **financial-inclusion** - Banking and financial inclusion schemes
2. **insurance** - Insurance and protection schemes
3. **pension** - Retirement and pension schemes
4. **loans** - Loan and credit schemes
5. **agriculture** - Agricultural and farming schemes
6. **housing** - Housing and real estate schemes
7. **savings** - Savings and investment schemes
8. **social-welfare** - Social welfare and support schemes
9. **entrepreneurship** - Business and entrepreneurship schemes

## 🏛️ Government Departments

Schemes are categorized by government departments:
- Ministry of Finance
- Ministry of Agriculture
- Ministry of Rural Development
- Ministry of Housing and Urban Affairs
- Ministry of Communications
- Ministry of Labour and Employment

## 📈 Features

### Search and Filter
- **Text Search**: Full-text search across name, description, and tags
- **Category Filter**: Filter by scheme category
- **Department Filter**: Filter by government department
- **Active Status**: Filter active/inactive schemes

### Engagement Tracking
- **View Count**: Track scheme popularity
- **Bookmark Count**: Track user interest
- **Popular Schemes**: Most viewed schemes
- **Recent Schemes**: Newly added schemes

### Financial Information
- **Interest Rates**: Current interest rates for savings schemes
- **Investment Limits**: Minimum and maximum investment amounts
- **Validity Period**: Scheme validity dates
- **Latest Statistics**: Current enrollment and performance data

## 🚀 Getting Started

1. **Seed Database**: Run `node schemes/seedSchemes.js` to populate initial data
2. **Test APIs**: Use the endpoints above to test functionality
3. **Frontend Integration**: Connect your frontend to these APIs

## 📝 Example Usage

### Get All Schemes
```bash
GET /schemes?category=savings&page=1&limit=10
```

### Search Schemes
```bash
GET /schemes/search?q=PPF&category=savings
```

### Get Scheme by ID
```bash
GET /schemes/scheme_id_here
```

### Get Categories
```bash
GET /schemes/categories
```

### Get Popular Schemes
```bash
GET /schemes/popular?limit=5
```

## 📊 Sample Response

### Get All Schemes
```json
{
  "message": "Schemes retrieved successfully",
  "schemes": [
    {
      "_id": "scheme_id",
      "name": "Public Provident Fund (PPF)",
      "description": "PPF is a long-term savings and tax-free investment scheme...",
      "category": "savings",
      "department": "Ministry of Finance",
      "interest_rate": 7.10,
      "minimum_investment": 500,
      "maximum_investment": 150000,
      "tags": ["savings", "tax-free", "long-term"],
      "view_count": 1250,
      "bookmark_count": 89,
      "valid_link": "https://www.policybazaar.com/...",
      "latest_stats": {},
      "eligibility_criteria": "Indian residents, 15-year maturity",
      "benefits": ["Tax-free returns", "7.10% interest rate"],
      "is_active": true,
      "createdAt": "2025-01-21T10:30:00.000Z",
      "updatedAt": "2025-01-21T10:30:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalSchemes": 50,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Get Categories
```json
{
  "message": "Categories retrieved successfully",
  "categories": [
    "financial-inclusion",
    "insurance",
    "pension",
    "loans",
    "agriculture",
    "housing",
    "savings",
    "social-welfare",
    "entrepreneurship"
  ],
  "categoryStats": [
    {
      "_id": "savings",
      "count": 8,
      "schemes": [...]
    }
  ]
}
```

## 🔄 Integration with Existing System

The schemes API integrates seamlessly with your existing backend:
- Uses same authentication patterns (where needed)
- Follows same coding patterns and structure
- Maintains consistent API response format
- Shares common utilities and middleware

## 🎯 Future Enhancements

- **User Preferences**: Personalized scheme recommendations
- **Notifications**: Scheme updates and deadline alerts
- **Application Tracking**: Track scheme applications
- **Documentation**: Detailed application procedures
- **Eligibility Checker**: Automated eligibility verification
- **Comparison Tool**: Compare similar schemes
- **Favorites**: User bookmarking system
- **Reviews**: User reviews and ratings

## 📚 Included Schemes

The database includes 22 government schemes covering:

### Financial Inclusion
- Pradhan Mantri Jan Dhan Yojana (PMJDY)

### Insurance
- Pradhan Mantri Suraksha Bima Yojana (PMSBY)
- Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)

### Pension
- Atal Pension Yojana (APY)
- National Pension Scheme (NPS)

### Loans
- Pradhan Mantri MUDRA Yojana (PMMY)
- Stand Up India Scheme (SUPI)

### Agriculture
- Prime Minister Dhan-Dhaanya Krishi Yojana (2025)
- Mission for Aatmanirbharta in Pulses and Edible Oils (2025)

### Housing
- SWAMIH Fund 2 (Affordable Housing)

### Savings
- Public Provident Fund (PPF)
- Senior Citizens Savings Scheme (SCSS)
- Sukanya Samriddhi Yojana (SSY)
- Post Office Monthly Income Scheme (POMIS)
- Mahila Samman Savings Certificate (MSSC)
- National Savings Recurring Deposit (RD)
- National Savings Certificate (NSC)
- Kisan Vikas Patra (KVP)

### Social Welfare
- Rural Prosperity and Resilience Programme (2025)
- Social Welfare and Worker Schemes

### Entrepreneurship
- PM SVANidhi Scheme (2025 update)
