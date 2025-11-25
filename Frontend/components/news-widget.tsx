"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Newspaper, ExternalLink, Clock, TrendingUp, TrendingDown, Minus } from "lucide-react"
import Link from "next/link"

// Mock data for top 3 headlines
const topHeadlines = [
  {
    id: 1,
    headline: "Fed Signals Rate Cut in Q2",
    source: "Financial Times",
    timestamp: "2h ago",
    sentiment: "positive",
    url: "#",
  },
  {
    id: 2,
    headline: "Tech Giants Beat Q4 Earnings",
    source: "Reuters",
    timestamp: "4h ago",
    sentiment: "positive",
    url: "#",
  },
  {
    id: 3,
    headline: "Oil Prices Surge on Supply Concerns",
    source: "Bloomberg",
    timestamp: "6h ago",
    sentiment: "neutral",
    url: "#",
  },
]

export function NewsWidget() {
  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return <TrendingUp className="h-3 w-3 text-green-400" />
      case "negative":
        return <TrendingDown className="h-3 w-3 text-red-400" />
      default:
        return <Minus className="h-3 w-3 text-yellow-400" />
    }
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Newspaper className="h-4 w-4 text-blue-400" />
          Top Headlines
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="max-h-48 overflow-y-auto space-y-3">
          {topHeadlines.map((article) => (
            <div key={article.id} className="space-y-1 pb-3 border-b border-border/30 last:border-b-0 last:pb-0">
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-medium leading-tight line-clamp-2 hover:text-blue-400 transition-colors cursor-pointer">
                  {article.headline}
                </h4>
                <Button
                  variant="ghost"
                  size="sm"
                  className="shrink-0 h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                  onClick={() => window.open(article.url, "_blank")}
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {getSentimentIcon(article.sentiment)}
                <span>{article.source}</span>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {article.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>

        <Link href="/news">
          <Button variant="outline" size="sm" className="w-full text-xs bg-transparent">
            View More News
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
