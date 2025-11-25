"use client"

import React from "react"
import { motion } from "framer-motion"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LoadingSpinner } from "@/components/animations/LoadingSpinner"
import {
  ExternalLink,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  X,
  FileText,
  AlertCircle,
  CheckCircle,
} from "lucide-react"

interface NewsArticle {
  id: number
  headline: string
  summary: string
  source: string
  timestamp: string
  category: string
  sentiment: string
  url: string
}

interface NewsSummaryModalProps {
  isOpen: boolean
  onClose: () => void
  article: NewsArticle | null
  summary: string | null
  loading: boolean
  error: string | null
}

export function NewsSummaryModal({
  isOpen,
  onClose,
  article,
  summary,
  loading,
  error,
}: NewsSummaryModalProps) {
  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case "positive":
        return <TrendingUp className="h-4 w-4 text-success" />
      case "negative":
        return <TrendingDown className="h-4 w-4 text-error" />
      case "neutral":
      case "mixed":
      default:
        return <Minus className="h-4 w-4 text-warning" />
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case "positive":
        return "border-success/20 bg-success/5 text-success"
      case "negative":
        return "border-error/20 bg-error/5 text-error"
      case "neutral":
      case "mixed":
      default:
        return "border-warning/20 bg-warning/5 text-warning"
    }
  }

  if (!article) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge 
                  variant="outline" 
                  className={`text-xs ${getSentimentColor(article.sentiment)}`}
                >
                  {article.category}
                </Badge>
                {getSentimentIcon(article.sentiment)}
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {article.timestamp}
                </div>
                <Badge variant="secondary" className="text-xs">
                  {article.source}
                </Badge>
              </div>
              <DialogTitle className="text-xl leading-tight text-left">
                {article.headline}
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-left">
                {article.summary}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          <div className="space-y-6">
            {/* AI Summary Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold">AI Summary</h3>
              </div>
              
              <div className="rounded-lg border bg-card p-4">
                {loading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3"
                  >
                    <LoadingSpinner size="sm" />
                    <span className="text-sm text-muted-foreground">
                      Generating AI summary...
                    </span>
                  </motion.div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3 text-error"
                  >
                    <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Failed to generate summary</p>
                      <p className="text-xs text-muted-foreground">{error}</p>
                    </div>
                  </motion.div>
                )}

                {summary && !loading && !error && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-2 text-success">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Summary Generated</span>
                    </div>
                    <div className="prose prose-sm max-w-none">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {summary}
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
              <Button
                variant="default"
                size="sm"
                className="flex items-center gap-2"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.open(article.url, "_blank")
                  }
                }}
              >
                <ExternalLink className="h-4 w-4" />
                Read Full Article
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                className="flex items-center gap-2"
              >
                <X className="h-4 w-4" />
                Close
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
