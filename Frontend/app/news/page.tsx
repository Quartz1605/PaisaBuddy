"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { NewsSummaryModal } from "@/components/ui/news-summary-modal"
import {
  Newspaper,
  ExternalLink,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

// Mock news data
// const newsData = [
//   {
//     id: 1,
//     headline: "GST rate cuts to boost economy, but revenue loss could hit banking sector: Report",
//     summary:
//       "A report from Systematix Research suggests that while recent GST rate cuts are likely to stimulate domestic demand, the government may face a revenue shortfall (≈ ₹1.2 lakh crore), potentially squeezing bank profitability via lower infrastructure credit demand. Banking margins could be impacted if interest rates aren’t favourable. ",
//     source: "The Economic Times",
//     timestamp: "Today",
//     category: "Tax / Fiscal Policy",
//     sentiment: "mixed",
//     url: "https://economictimes.indiatimes.com/news/economy/finance/gst-cuts-to-boost-economy-but-revenue-loss-could-hit-banking-sector-report/articleshow/…",
//   },
//   {
//     id: 2,
//     headline: "India sanctions ₹3.6 lakh crore interest‐free loans to states for capital investment",
//     summary:
//       "The central government has approved ₹3.6 lakh crore in 50-year interest‐free loans under the Scheme for Special Assistance to States for Capital Investment (SASCI), to help states finance large infrastructure projects, boost capital expenditure, and stimulate growth. ",
//     source: "Economic Times",
//     timestamp: "3 days ago",
//     category: "Public Finance / Infrastructure",
//     sentiment: "positive",
//     url: "https://economictimes.indiatimes.com/news/india/rs-3.6-lakh-crore-sanctioned-to-states-as-50-year-interest-free-loans/articleshow/…",
//   },
//   {
//     id: 3,
//     headline: "Unilever picks longtime insider Srinivas Phatak as finance chief",
//     summary:
//       "Unilever has appointed Srinivas Phatak as its new CFO. Phatak, who has worked with the company for over 25 years, steps in following leadership changes. The appointment reflects Unilever’s focus on continuity as it navigates global supply chain and cost pressures. ",
//     source: "Reuters",
//     timestamp: "4 days ago",
//     category: "Corporate / Executive",
//     sentiment: "neutral",
//     url: "https://www.reuters.com/business/unilever-picks-longtime-insider-srinivas-phatak-finance-chief-2025-09-16/",
//   },
//   {
//     id: 4,
//     headline: "Tech-Outsourcing Risk: US bill could damage India's model",
//     summary:
//       "A new US proposal, the HIRE Act 2025, could impose a 25% tax on payments to foreign workers whose services are consumed in the US, making them non-deductible for US firms. This could hit Indian IT / global capability centres heavily. Firms are being advised to diversify and focus more on value-added services. ",
//     source: "Financial Times",
//     timestamp: "5 days ago",
//     category: "Trade / Regulation",
//     sentiment: "negative",
//     url: "https://ft.com/content/5e9cdd4b-08dc-412a-bb61-f55dea372641",
//   },
//   {
//     id: 5,
//     headline: "ESAF Small Finance Bank plans ₹300-500 crore capital infusion amid turnaround expectations",
//     summary:
//       "ESAF SFB is raising capital in the ₹300-500 crore range to strengthen its financial base. The bank expects a business improvement by Q3 of the financial year, and is preparing for regulatory and credit environment challenges. ",
//     source: "Economic Times",
//     timestamp: "4 days ago",
//     category: "Banking / Capital Markets",
//     sentiment: "positive",
//     url: "https://economictimes.indiatimes.com/markets/stocks/news/esaf-sfb-plans-rs-300-500-crore-capital-infusion/articleshow/…",
//   },
//   {
//     id: 6,
//     headline: "European Markets Rally on ECB Policy Optimism",
//     summary:
//       "European stocks gain as investors anticipate supportive monetary policy measures from the European Central Bank.",
//     source: "MarketWatch",
//     timestamp: "12 hours ago",
//     category: "International",
//     sentiment: "positive",
//     url: "#",
//   },
//   {
//     id: 7,
//     headline: "Supply Chain Disruptions Impact Manufacturing Sector",
//     summary:
//       "Global supply chain bottlenecks continue to affect production schedules and inventory levels across multiple industries.",
//     source: "Financial Times",
//     timestamp: "14 hours ago",
//     category: "Manufacturing",
//     sentiment: "negative",
//     url: "#",
//   },
//   {
//     id: 8,
//     headline: "Green Energy Investments Reach Record High",
//     summary:
//       "Renewable energy sector attracts $2.8 trillion in global investments as governments accelerate climate transition policies.",
//     source: "Reuters",
//     timestamp: "16 hours ago",
//     category: "Energy",
//     sentiment: "positive",
//     url: "#",
//   },
// ]

const newsData = [
  {
    id: 1,
    headline: "SEBI, PFRDA, IFSCA & ASSOCHAM push for a stronger corporate bond market in India",
    summary:
      "At Assocham's 8th Annual Conclave, regulators and industry representatives emphasised that the corporate bond market is emerging as a crucial source of finance for India’s growth. They called for greater efficiency, transparency, better instruments (like municipal bonds, REITs), better retail participation. ",
    source: "Economic Times",
    timestamp: "1 day ago",
    category: "Capital Markets / Debt / Bonds",
    sentiment: "positive",
    url: "https://m.economictimes.com/markets/bonds/building-a-robust-corporate-bond-market-key-to-indias-growth-sebi-pfrda-ifsca-and-assocham-officials/articleshow/124012685.cms"
  },
  {
    id: 2,
    headline: "India's Chief Economic Advisor urges balance between energy transition, growth and fiscal stability",
    summary:
      "Dr. V. Anantha Nageswaran warned that while transitioning to cleaner energy is necessary, it should not come at the cost of economic growth or fiscal imbalance. He advocated for pragmatic climate adaptation, fiscal discipline, and diversification. ",
    source: "Indian Masterminds",
    timestamp: "1 day ago",
    category: "Energy",
    sentiment: "mixed",
    url: "https://indianmasterminds.com/news/india-energy-transition-economic-growth-cea-146451/"
  },
  {
    id: 3,
    headline: "India records significant growth in pharmaceutical market; sector projected to reach $130B by 2030",
    summary:
      "In August, India’s pharmaceutical sector grew ~8.1% YoY, according to IQVIA data cited in an HDFC Securities report. Trends in domestic demand, exports, and policy support are driving the growth. Projections expect the market to reach around $130 billion by 2030. ",
    source: "Times of India",
    timestamp: "1 day ago",
    category: "Manufacturing",
    sentiment: "positive",
    url: "https://timesofindia.indiatimes.com/business/india-business/indias-medicine-market-pharma-sector-grows-8-in-august-industry-projected-to-reach-130-billion-by-2030/articleshow/124013395.cms"
  },
  {
    id: 4,
    headline: "Jharkhand warns of ₹2,000-crore revenue loss due to GST cuts in auto, cement sectors",
    summary:
      "Following recent GST rate cuts affecting the automobile and cement sectors, the Jharkhand finance minister has raised concerns that these cuts will cause about ₹2,000 crore in revenue loss for the state. This underscores the tension between tax incentives for industry vs state fiscal health. ",
    source: "Times of India",
    timestamp: "1 day ago",
    category: "Policy",
    sentiment: "negative",
    url: "https://timesofindia.indiatimes.com/city/ranchi/jharkhand-finance-minister-warns-of-rs-2000-crore-loss-due-to-gst-cuts-in-auto-and-cement-sectors/articleshow/124017706.cms"
  },
  {
    id: 5,
    headline: "India central bank expected to keep headline inflation target at 4% in upcoming review",
    summary:
      "RBI is likely to recommend continuation of the current inflation targeting framework (4% headline CPI with a 2%-6% band), following feedback ahead of its 2026 review. Most stakeholders appear satisfied with the current system. Some suggest giving more weight to core inflation, but no major change expected. ", 
    source: "Reuters",
    timestamp: "1 day ago",
    category: "Monetary Policy",
    sentiment: "neutral",
    url: "https://www.reuters.com/world/india/india-cenbank-back-sticking-with-headline-inflation-target-ahead-review-sources-2025-09-19/"
  },
  {
    id: 6,
    headline: "India-US trade talks: Piyush Goyal to visit US on September 22 to advance trade deal",
    summary:
      "Commerce Minister Piyush Goyal is going to Washington, D.C. for trade negotiations with the US. These talks aim to resolve tariff disputes and improve trade relations between the two countries. The visit follows earlier positive discussions between Indian and US negotiators. ",
    source: "Livemint / Reuters",
    timestamp: "1 day ago",
    category: "International / Trade Policy",
    sentiment: "positive",
    url: "https://www.reuters.com/world/india/indias-goyal-visit-us-sept-22-trade-talks-2025-09-20/"
  }
];


const ITEMS_PER_PAGE = 6

export default function NewsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  
  // Modal state management
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedArticle, setSelectedArticle] = useState<typeof newsData[0] | null>(null)
  const [aiSummary, setAiSummary] = useState<string | null>(null)
  const [isLoadingSummary, setIsLoadingSummary] = useState(false)
  const [summaryError, setSummaryError] = useState<string | null>(null)
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

  // Function to handle opening modal and fetching summary
  const handleOpenSummaryModal = async (article: typeof newsData[0]) => {
    setSelectedArticle(article)
    setIsModalOpen(true)
    setIsLoadingSummary(true)
    setAiSummary(null)
    setSummaryError(null)
    
    try {
      const res = await fetch(`${baseUrl}/news/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: article.url })
      })
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      
      const data = await res.json()
      setAiSummary(data.summary || "No summary available")
    } catch (err) {
      console.error("Summary fetch error:", err)
      setSummaryError(
        err instanceof Error ? err.message : "Failed to generate summary. Please try again."
      )
    } finally {
      setIsLoadingSummary(false)
    }
  }

  // Function to close modal and reset state
  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedArticle(null)
    setAiSummary(null)
    setSummaryError(null)
    setIsLoadingSummary(false)
  }

  if (!user) {
    router.push("/login")
    return null
  }

  const categories = [
    "All",
    "Earnings",
    "Policy",
    "Commodities",
    "Crypto",
    "Real Estate",
    "International",
    "Manufacturing",
    "Energy",
  ]

  const filteredNews =
    selectedCategory && selectedCategory !== "All"
      ? newsData.filter((item) => item.category === selectedCategory)
      : newsData

  const totalPages = Math.ceil(filteredNews.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const paginatedNews = filteredNews.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return <TrendingUp className="h-3 w-3 text-success" />
      case "negative":
        return <TrendingDown className="h-3 w-3 text-error" />
      default:
        return <Minus className="h-3 w-3 text-warning" />
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "border-success/20 bg-success/5"
      case "negative":
        return "border-error/20 bg-error/5"
      default:
        return "border-warning/20 bg-warning/5"
    }
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Newspaper className="h-6 w-6 text-info" />
          <h1 className="text-3xl font-bold tracking-tight">Daily Finance News</h1>
        </div>
        <p className="text-muted-foreground">Latest market headlines and updates from trusted financial sources</p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category || (category === "All" && !selectedCategory) ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category === "All" ? null : category)}
            className="text-xs"
          >
            {category}
          </Button>
        ))}
      </div>

      {/* News List */}
      <div className="space-y-4">
        {paginatedNews.map((article) => (
          <Card
            key={article.id}
            className={`border-border/50 bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-colors ${getSentimentColor(article.sentiment)}`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {article.category}
                    </Badge>
                    {getSentimentIcon(article.sentiment)}
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {article.timestamp}
                    </div>
                  </div>
                  <CardTitle className="text-lg leading-tight hover:text-primary transition-colors cursor-pointer">
                    {article.headline}
                  </CardTitle>
                  <CardDescription className="text-sm leading-relaxed">{article.summary}</CardDescription>
                </div>
                {/* Use this btn for summary */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                  onClick={() => handleOpenSummaryModal(article)}
                  title="Get AI Summary"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-medium">{article.source}</span>
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-xs text-primary hover:text-primary/80"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.open(article.url, "_blank")
                    }
                  }}
                >
                  Read full article
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentPage(page)}
                className="w-8 h-8 p-0"
              >
                {page}
              </Button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Market Summary */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-success" />
            Market Summary
          </CardTitle>
          <CardDescription>Key market indicators and trends</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-bold text-success">+1.2%</div>
              <div className="text-xs text-muted-foreground">Nifty50</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-bold text-success">+0.8%</div>
              <div className="text-xs text-muted-foreground">NASDAQ</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-bold text-error">-0.3%</div>
              <div className="text-xs text-muted-foreground">DOW</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/50">
              <div className="text-lg font-bold text-warning">4.25%</div>
              <div className="text-xs text-muted-foreground">10Y Treasury</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* News Summary Modal */}
      <NewsSummaryModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        article={selectedArticle}
        summary={aiSummary}
        loading={isLoadingSummary}
        error={summaryError}
      />
    </div>
  )
}
