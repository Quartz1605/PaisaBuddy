"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, AlertTriangle, Lightbulb, ChevronDown, Brain, Target, Shield, Zap } from "lucide-react"
import { LineChart, Line, ResponsiveContainer } from "recharts"
import { motion, AnimatePresence } from "framer-motion"
import { AnimatedWrapper, StaggeredContainer, StaggeredItem } from "@/components/animations/AnimatedWrapper"
import { AnimatedButton, AnimatedCard } from "@/components/animations/AnimatedUI"

// Mock data for market trends
const marketTrendData = [
  { time: "9:00", value: 4250 },
  { time: "10:00", value: 4280 },
  { time: "11:00", value: 4265 },
  { time: "12:00", value: 4290 },
  { time: "13:00", value: 4310 },
  { time: "14:00", value: 4295 },
  { time: "15:00", value: 4320 },
]

// Mock data for portfolio allocation
const allocationData = [
  { name: "Stocks", value: 65, color: "#3b82f6" },
  { name: "Bonds", value: 20, color: "#10b981" },
  { name: "Cash", value: 15, color: "#f59e0b" },
]

export default function AIInsightsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [expandedCard, setExpandedCard] = useState<string | null>(null)

  // ConditionalLayout handles authentication - no need for guards here

  const toggleExpansion = (cardId: string) => {
    setExpandedCard(expandedCard === cardId ? null : cardId)
  }

  const insights = [
    {
      id: "market-trends",
      title: "Market Trends",
      icon: TrendingUp,
      value: "+2.4%",
      description: "Nifty50 showing bullish momentum",
      status: "positive",
      chart: (
        <ResponsiveContainer width="100%" height={60}>
          <LineChart data={marketTrendData}>
            <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      ),
      explanation:
        "The market is experiencing a strong upward trend driven by positive earnings reports and economic indicators. Technology and healthcare sectors are leading the rally with sustained buying pressure.",
    },
    {
      id: "portfolio-health",
      title: "Portfolio Health Score",
      icon: Target,
      value: "87/100",
      description: "Excellent diversification",
      status: "positive",
      chart: (
        <div className="flex items-center justify-center h-16">
          <div className="relative w-16 h-16">
            <Progress value={87} className="w-full h-2" />
            <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-info">87</span>
          </div>
        </div>
      ),
      explanation:
        "Your portfolio demonstrates strong diversification across sectors and asset classes. The risk-adjusted returns are above average, with optimal allocation between growth and value stocks.",
    },
    {
      id: "risk-alerts",
      title: "Risk Alerts",
      icon: AlertTriangle,
      value: "2 Active",
      description: "Moderate concentration risk",
      status: "warning",
      chart: (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <span className="text-sm text-muted-foreground">Tech overweight</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <span className="text-sm text-muted-foreground">Low cash reserves</span>
          </div>
        </div>
      ),
      explanation:
        "Your portfolio has 35% allocation in technology stocks, which exceeds the recommended 25% threshold. Consider rebalancing to reduce sector concentration risk and increase cash reserves for opportunities.",
    },
    {
      id: "suggested-actions",
      title: "Suggested Actions",
      icon: Lightbulb,
      value: "3 Recommendations",
      description: "Optimize your portfolio",
      status: "neutral",
      chart: (
        <div className="space-y-2">
          <Badge variant="outline" className="text-xs">
            Buy: Healthcare ETF
          </Badge>
          <Badge variant="outline" className="text-xs">
            Sell: 10% Tech holdings
          </Badge>
          <Badge variant="outline" className="text-xs">
            Add: Bond allocation
          </Badge>
        </div>
      ),
      explanation:
        "Based on current market conditions and your risk profile, consider adding healthcare exposure, reducing technology concentration, and increasing bond allocation for better risk-adjusted returns.",
    },
  ]

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <AnimatedWrapper animation="fadeInUp">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-info" />
            <h1 className="text-3xl font-bold tracking-tight">AI Insights</h1>
          </div>
          <p className="text-muted-foreground">
            Personalized analysis and recommendations powered by artificial intelligence
          </p>
        </div>
      </AnimatedWrapper>

      {/* Insights Grid */}
      <StaggeredContainer className="grid gap-6 md:grid-cols-2" staggerDelay={0.15}>
        {insights.map((insight) => {
          const Icon = insight.icon
          const isExpanded = expandedCard === insight.id

          return (
            <StaggeredItem key={insight.id}>
              <AnimatedCard className="relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <motion.div
                        className={`p-2 rounded-lg ${
                          insight.status === "positive"
                            ? "bg-success/10 text-success"
                            : insight.status === "warning"
                              ? "bg-warning/10 text-warning"
                              : "bg-info/10 text-info"
                        }`}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Icon className="h-4 w-4" />
                      </motion.div>
                      <div>
                        <CardTitle className="text-lg">{insight.title}</CardTitle>
                        <CardDescription className="text-sm">{insight.description}</CardDescription>
                      </div>
                    </div>
                    <div className="text-right">
                      <motion.div
                        className={`text-2xl font-bold ${
                          insight.status === "positive"
                            ? "text-success"
                            : insight.status === "warning"
                              ? "text-warning"
                              : "text-info"
                        }`}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                      >
                        {insight.value}
                      </motion.div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <motion.div
                    className="mb-4"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.4 }}
                  >
                    {insight.chart}
                  </motion.div>

                  <AnimatedButton
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleExpansion(insight.id)}
                    className="w-full justify-between text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                  >
                    <motion.span
                      className="flex items-center gap-2"
                      whileHover={{ x: 2 }}
                      transition={{ duration: 0.2 }}
                    >
                      <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.3 }}>
                        <Zap className="h-3 w-3" />
                      </motion.div>
                      Why this insight?
                    </motion.span>
                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </motion.div>
                  </AnimatedButton>

                  <AnimatePresence mode="wait">
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{
                          opacity: 1,
                          height: "auto",
                          y: 0,
                          transition: {
                            duration: 0.4,
                            ease: [0.22, 1, 0.36, 1],
                            opacity: { delay: 0.1 },
                          },
                        }}
                        exit={{
                          opacity: 0,
                          height: 0,
                          y: -10,
                          transition: {
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1],
                          },
                        }}
                        className="overflow-hidden"
                      >
                        <motion.div
                          className="mt-3 p-3 rounded-lg bg-muted/50 border border-border/50"
                          initial={{ scale: 0.95 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.2, duration: 0.3 }}
                        >
                          <motion.p
                            className="text-sm text-muted-foreground leading-relaxed"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3, duration: 0.4 }}
                          >
                            {insight.explanation}
                          </motion.p>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </CardContent>
              </AnimatedCard>
            </StaggeredItem>
          )
        })}
      </StaggeredContainer>

      {/* AI Analysis Summary */}
      <AnimatedWrapper animation="fadeInUp" delay={0.6}>
        <AnimatedCard className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <motion.div
                className="p-2 rounded-lg bg-purple-500/10 text-purple-400"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ duration: 0.2 }}
              >
                <Shield className="h-4 w-4" />
              </motion.div>
              <div>
                <CardTitle>AI Analysis Summary</CardTitle>
                <CardDescription>Overall portfolio assessment and market outlook</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <StaggeredContainer className="grid gap-4 md:grid-cols-3" staggerDelay={0.1}>
                <StaggeredItem>
                  <motion.div
                    className="text-center p-4 rounded-lg bg-muted/50"
                    whileHover={{ scale: 1.02, y: -2 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="text-2xl font-bold text-success">Strong</div>
                    <div className="text-sm text-muted-foreground">Performance</div>
                  </motion.div>
                </StaggeredItem>
                <StaggeredItem>
                  <motion.div
                    className="text-center p-4 rounded-lg bg-muted/50"
                    whileHover={{ scale: 1.02, y: -2 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="text-2xl font-bold text-warning">Moderate</div>
                    <div className="text-sm text-muted-foreground">Risk Level</div>
                  </motion.div>
                </StaggeredItem>
                <StaggeredItem>
                  <motion.div
                    className="text-center p-4 rounded-lg bg-muted/50"
                    whileHover={{ scale: 1.02, y: -2 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="text-2xl font-bold text-info">Bullish</div>
                    <div className="text-sm text-muted-foreground">Market Outlook</div>
                  </motion.div>
                </StaggeredItem>
              </StaggeredContainer>

              <motion.div
                className="p-4 rounded-lg bg-muted/50 border border-border/50"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.5 }}
              >
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Your portfolio is well-positioned for the current market environment. While showing strong
                  performance, consider the recommended adjustments to optimize risk-adjusted returns. The AI model
                  suggests a 12-month target return of 8-12% based on current allocations and market conditions.
                </p>
              </motion.div>
            </div>
          </CardContent>
        </AnimatedCard>
      </AnimatedWrapper>
    </div>
  )
}
