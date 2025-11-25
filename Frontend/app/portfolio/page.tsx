"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  TrendingUp,
  TrendingDown,
  BookOpen,
  Shield,
  Star,
  Award,
  BarChart3,
  ShoppingCart,
  DollarSign,
  Wallet,
  PieChart,
} from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { PortfolioChart } from "@/components/portfolio-chart"
import { mockStocks, type Portfolio } from "@/lib/stocks"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from "recharts"

// Backend base URL
const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
const INITIAL_CASH = 50000

// Minimal helpers to work with Yahoo tickers while keeping display symbols
const toTicker = (sym: string) => {
  if (!sym) return sym
  if (sym.includes(".")) return sym
  // Special-cases for common Indian tickers used in this UI
  const map: Record<string, string> = {
    HDFC: "HDFCBANK.NS",
    ICICI: "ICICIBANK.NS",
  }
  return map[sym] || `${sym}.NS`
}

const fromTicker = (ticker: string) => {
  if (!ticker) return ticker
  const dot = ticker.indexOf(".")
  return dot > 0 ? ticker.slice(0, dot) : ticker
}

type PositionDTO = { symbol: string; avgBuyPrice: number; quantity: number }
type Quote = {
  symbol: string
  price: number
  longName?: string
  change?: number
  changePercent?: number
  currency?: string
}
type PortfolioTx = {
  _id: string
  symbol: string
  side: "BUY" | "SELL"
  quantity: number
  price: number
  fees?: number
  timestamp: string
}

// Start with empty; we'll load from backend
const initialPortfolio: Portfolio[] = []

const defaultMonthlyExpenseData = [
  { month: "Jan", amount: 42000 },
  { month: "Feb", amount: 38000 },
  { month: "Mar", amount: 45000 },
  { month: "Apr", amount: 41000 },
  { month: "May", amount: 45000 },
  { month: "Jun", amount: 52000 },
  { month: "Jul", amount: 48000 },
  { month: "Aug", amount: 55000 },
  { month: "Sep", amount: 49000 },
  { month: "Oct", amount: 51000 },
  { month: "Nov", amount: 47000 },
  { month: "Dec", amount: 53000 },
]

const SECTOR_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"]

export default function PortfolioPage() {
  const { user, isLoading } = useAuth()
  const [portfolio, setPortfolio] = useState<Portfolio[]>(initialPortfolio)
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false)
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")
  const [selectedStock, setSelectedStock] = useState("")
  const [quantity, setQuantity] = useState("")
  const [portfolioValue, setPortfolioValue] = useState(0)
  const [totalGains, setTotalGains] = useState(0)
  const [cashBalance, setCashBalance] = useState(50000)
  const router = useRouter()
  const [loadingPositions, setLoadingPositions] = useState(false)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [quotes, setQuotes] = useState<Record<string, Quote>>({}) // keyed by ticker
  const quotesTimer = useRef<NodeJS.Timeout | null>(null)
  const [transactions, setTransactions] = useState<PortfolioTx[]>([])
  const [monthlyExpenseData, setMonthlyExpenseData] =
    useState<{ month: string; amount: number }[]>(defaultMonthlyExpenseData)
  // Search & selection for ticker
  const [searchQuery, setSearchQuery] = useState("")
  const [searching, setSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<
    { symbol: string; longName?: string; shortName?: string; exchange?: string; type?: string; currency?: string }[]
  >([])
  const [selectedTicker, setSelectedTicker] = useState("")
  const [selectedName, setSelectedName] = useState("")
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [activeResultIndex, setActiveResultIndex] = useState(0)
  const [userTyping, setUserTyping] = useState(false)

  const formatRelativeTime = (iso: string) => {
    const dt = new Date(iso)
    const diff = Date.now() - dt.getTime()
    const sec = Math.floor(diff / 1000)
    if (sec < 60) return `${sec}s ago`
    const min = Math.floor(sec / 60)
    if (min < 60) return `${min}m ago`
    const hr = Math.floor(min / 60)
    if (hr < 24) return `${hr}h ago`
    const d = Math.floor(hr / 24)
    return `${d}d ago`
  }

  const symbols = useMemo(() => portfolio.map((p) => p.symbol), [portfolio])
  const tickers = useMemo(() => symbols.map(toTicker), [symbols])

  // Merge quotes into portfolio to compute currentPrice
  const enrichedPortfolio = useMemo<Portfolio[]>(() => {
    if (!portfolio?.length) return []
    return portfolio.map((p) => {
      const t = toTicker(p.symbol)
      const q = quotes[t]
      const currentPrice =
        q?.price ?? p.currentPrice ?? mockStocks.find((s) => s.symbol === p.symbol)?.price ?? p.avgPrice
      return { ...p, currentPrice }
    })
  }, [portfolio, quotes])

  // Redirect if not logged-in (app-level auth)
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    }
  }, [user, isLoading, router])

  // Load positions from backend
  useEffect(() => {
    const load = async () => {
      if (!user) return
      try {
        setLoadingPositions(true)
        const res = await fetch(`${baseUrl}/portfolio/positions`, { credentials: "include" })
        if (!res.ok) throw new Error(`Failed to load positions (${res.status})`)
        const data = await res.json()
        const positions: PositionDTO[] = data.positions || []
        // Convert to UI portfolio shape (symbol without suffix for display)
        const ui: Portfolio[] = positions.map((pos) => ({
          symbol: fromTicker(pos.symbol),
          quantity: pos.quantity,
          avgPrice: pos.avgBuyPrice,
          currentPrice: pos.avgBuyPrice, // placeholder until quotes load
        }))
        setPortfolio(ui)
      } catch (e) {
        console.error("Error loading positions:", e)
      } finally {
        setLoadingPositions(false)
      }
    }
    load()
  }, [user])

  // Load recent portfolio transactions and compute cash balance
  useEffect(() => {
    const loadTx = async () => {
      if (!user) return
      try {
        const res = await fetch(`${baseUrl}/portfolio/transactions?limit=200`, { credentials: "include" })
        if (!res.ok) throw new Error(`Failed to load transactions (${res.status})`)
        const data = await res.json()
        const tx: PortfolioTx[] = data.transactions || []
        setTransactions(tx)
        // Compute cash from baseline
        const cash = tx.reduce((acc, t) => {
          const gross = t.price * t.quantity + (t.fees || 0)
          return t.side === "BUY" ? acc - gross : acc + gross
        }, INITIAL_CASH)
        setCashBalance(cash)
      } catch (e) {
        console.error("Error loading portfolio transactions:", e)
      }
    }
    loadTx()
  }, [user])

  // Debounced search for tickers
  useEffect(() => {
    if (!isTradeModalOpen) return
    if (!searchQuery || searchQuery.length < 2 || !userTyping) {
      setSearchResults([])
      setDropdownOpen(false)
      return
    }
    const ctrl = new AbortController()
    const t = setTimeout(async () => {
      try {
        setSearching(true)
        setDropdownOpen(true)
        const url = `${baseUrl}/market/search?q=${encodeURIComponent(searchQuery)}&region=IN`
        const res = await fetch(url, { signal: ctrl.signal, credentials: "include" })
        if (!res.ok) throw new Error(`Search failed (${res.status})`)
        const data = await res.json()
        setSearchResults(data.results || [])
        setActiveResultIndex(0)
      } catch (e) {
        if ((e as any).name !== "AbortError") console.error("Search error:", e)
      } finally {
        setSearching(false)
      }
    }, 250)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [searchQuery, isTradeModalOpen, userTyping])

  // When a ticker is selected, fetch its quote into our quotes map
  useEffect(() => {
    const loadQuote = async () => {
      if (!selectedTicker) return
      try {
        const qs = encodeURIComponent(selectedTicker)
        const res = await fetch(`${baseUrl}/market/quotes?symbols=${qs}`, { credentials: "include" })
        if (!res.ok) return
        const data = await res.json()
        const byTicker = { ...quotes }
        for (const q of data.quotes || []) {
          if (q?.symbol) byTicker[q.symbol] = q
        }
        setQuotes(byTicker)
      } catch {}
    }
    loadQuote()
  }, [selectedTicker])

  // Load monthly expense trends from budget service (aggregate client-side)
  useEffect(() => {
    const loadExpenses = async () => {
      if (!user) return
      try {
        // Build a 6-month window ending this month
        const now = new Date()
        const start = new Date(now.getFullYear(), now.getMonth() - 5, 1)
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        const url = new URL(`${baseUrl}/budget/transactions`)
        url.searchParams.set("type", "expense")
        url.searchParams.set("startDate", start.toISOString())
        url.searchParams.set("endDate", end.toISOString())
        url.searchParams.set("limit", "500")
        const res = await fetch(url.toString(), { credentials: "include" })
        if (!res.ok) throw new Error(`Failed to load expenses (${res.status})`)
        const data = await res.json()
        const txs: { amount: number; date: string }[] = data.transactions || []

        // Group by month (MMM) in range
        const months: { month: string; key: string }[] = []
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
          const key = `${d.getFullYear()}-${d.getMonth()}`
          const label = d.toLocaleString(undefined, { month: "short" })
          months.push({ month: label, key })
        }
        const bucket: Record<string, number> = {}
        for (const t of txs) {
          const d = new Date(t.date)
          const k = `${d.getFullYear()}-${d.getMonth()}`
          bucket[k] = (bucket[k] || 0) + (t.amount || 0)
        }
        const series = months.map((m) => ({ month: m.month, amount: bucket[m.key] || 0 }))
        setMonthlyExpenseData(series)
      } catch (e) {
        console.warn("Using default monthly expense data due to error:", e)
        setMonthlyExpenseData(defaultMonthlyExpenseData)
      }
    }
    loadExpenses()
  }, [user])

  // Fetch quotes for tickers periodically
  useEffect(() => {
    const fetchQuotes = async () => {
      const list = Array.from(new Set(tickers)).filter(Boolean)
      if (list.length === 0) return
      try {
        const qs = encodeURIComponent(list.join(","))
        const res = await fetch(`${baseUrl}/market/quotes?symbols=${qs}`, { credentials: "include" })
        if (!res.ok) throw new Error(`Quotes fetch failed (${res.status})`)
        const data = await res.json()
        const byTicker: Record<string, Quote> = {}
        for (const q of data.quotes || []) {
          if (q?.symbol) byTicker[q.symbol] = q
        }
        setQuotes(byTicker)
      } catch (e) {
        console.error("Error fetching quotes:", e)
      }
    }

    fetchQuotes()
    if (quotesTimer.current) clearInterval(quotesTimer.current)
    // Poll every 15s
    quotesTimer.current = setInterval(fetchQuotes, 15000)
    return () => {
      if (quotesTimer.current) clearInterval(quotesTimer.current)
    }
  }, [tickers])

  // Recompute totals when prices or positions change
  useEffect(() => {
    if (enrichedPortfolio.length > 0) {
      const totalValue = enrichedPortfolio.reduce((sum, h) => sum + h.quantity * h.currentPrice, 0)
      const totalCost = enrichedPortfolio.reduce((sum, h) => sum + h.quantity * h.avgPrice, 0)
      setPortfolioValue(totalValue)
      setTotalGains(totalValue - totalCost)
    } else {
      setPortfolioValue(0)
      setTotalGains(0)
    }
  }, [enrichedPortfolio])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const gainsPercentage = portfolioValue > 0 ? (totalGains / (portfolioValue - totalGains)) * 100 : 0
  // Compute today's P/L from live quotes (fallback 0 if change not available)
  const todayGains = enrichedPortfolio.reduce((acc, h) => {
    const q = quotes[toTicker(h.symbol)]
    const change = q?.change ?? (q?.changePercent ? (q.price * q.changePercent) / 100 : 0)
    return acc + h.quantity * (change || 0)
  }, 0)
  const todayGainsPercentage = portfolioValue > 0 ? (todayGains / portfolioValue) * 100 : 0

  const assetAllocation = enrichedPortfolio.reduce(
    (acc, holding) => {
      const stock = mockStocks.find((s) => s.symbol === holding.symbol)
      const sector = stock?.sector || "Other"
      const value = holding.quantity * holding.currentPrice
      acc[sector] = (acc[sector] || 0) + value
      return acc
    },
    {} as Record<string, number>,
  )

  const totalAssetValue = Object.values(assetAllocation).reduce((sum, value) => sum + value, 0)
  const totalForAllocation = totalAssetValue + cashBalance
  const assetAllocationData = [
    ...Object.entries(assetAllocation).map(([sector, value]) => ({ name: sector, value })),
    { name: "Cash", value: cashBalance },
  ].map((entry) => ({
    ...entry,
    percentage: totalForAllocation > 0 ? ((entry.value / totalForAllocation) * 100).toFixed(1) : "0.0",
  }))

  const handleTrade = async () => {
    try {
      if ((!selectedStock && !selectedTicker) || !quantity) return
      const tradeQuantity = Number.parseInt(quantity)
      if (!Number.isFinite(tradeQuantity) || tradeQuantity <= 0) return

      // Determine price: prefer live quote
      const ticker = selectedTicker || toTicker(selectedStock)
      const q = quotes[ticker]
      const price = q?.price ?? mockStocks.find((s) => s.symbol === selectedStock)?.price
      if (!price) {
        alert("Price unavailable for selected stock")
        return
      }

      setPlacingOrder(true)
      const res = await fetch(`${baseUrl}/portfolio/trade`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: ticker, side: tradeType.toUpperCase(), quantity: tradeQuantity, price }),
      })
      if (!res.ok) {
        const t = await res.text()
        throw new Error(`Trade failed (${res.status}): ${t}`)
      }
      // Refresh positions
      const posRes = await fetch(`${baseUrl}/portfolio/positions`, { credentials: "include" })
      if (posRes.ok) {
        const data = await posRes.json()
        const positions: PositionDTO[] = data.positions || []
        const ui: Portfolio[] = positions.map((pos) => ({
          symbol: fromTicker(pos.symbol),
          quantity: pos.quantity,
          avgPrice: pos.avgBuyPrice,
          currentPrice: pos.avgBuyPrice,
        }))
        setPortfolio(ui)
      }

      // Refresh transactions and cash as well
      try {
        const txRes = await fetch(`${baseUrl}/portfolio/transactions?limit=200`, { credentials: "include" })
        if (txRes.ok) {
          const { transactions: tx } = await txRes.json()
          setTransactions(tx || [])
          const cash = (tx || []).reduce((acc: number, t: PortfolioTx) => {
            const gross = t.price * t.quantity + (t.fees || 0)
            return t.side === "BUY" ? acc - gross : acc + gross
          }, INITIAL_CASH)
          setCashBalance(cash)
        }
      } catch {}

      setIsTradeModalOpen(false)
      setSelectedStock("")
      setSelectedTicker("")
      setSelectedName("")
      setSearchQuery("")
      setSearchResults([])
      setQuantity("")
    } catch (e) {
      console.error(e)
      alert("Trade failed. Please try again.")
    } finally {
      setPlacingOrder(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 text-foreground">Portfolio Dashboard</h1>
          <p className="text-muted-foreground">
            Track your investments, analyze performance, and make informed trading decisions
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-2 hover:shadow-lg transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Wallet className="h-4 w-4" />
                Total Portfolio Value
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1 text-foreground">₹{portfolioValue.toLocaleString()}</div>
              <div
                className={`flex items-center gap-1 text-sm font-medium ${
                  totalGains >= 0 ? "text-success" : "text-error"
                }`}
              >
                {totalGains >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}₹
                {Math.abs(totalGains).toLocaleString()} ({gainsPercentage.toFixed(2)}%)
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Today's Gain/Loss
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold mb-1 ${todayGains >= 0 ? "text-success" : "text-error"}`}>
                {todayGains >= 0 ? "+" : ""}₹{todayGains.toLocaleString()}
              </div>
              <div
                className={`flex items-center gap-1 text-sm font-medium ${
                  todayGains >= 0 ? "text-success" : "text-error"
                }`}
              >
                {todayGains >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                {todayGainsPercentage.toFixed(2)}%
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Cash Balance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1 text-foreground">₹{cashBalance.toLocaleString()}</div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">Available for trading</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Portfolio Performance Chart */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-foreground">Portfolio Performance</CardTitle>
              <CardDescription>Your investment journey over time</CardDescription>
            </CardHeader>
            <CardContent>
              <PortfolioChart />
            </CardContent>
          </Card>

          {/* Asset Allocation Pie Chart */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Asset Allocation
              </CardTitle>
              <CardDescription>Distribution of your investments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={assetAllocationData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name} ${percentage}%`}
                      outerRadius={100}
                      innerRadius={40}
                      fill="#8884d8"
                      dataKey="value"
                      stroke="hsl(var(--background))"
                      strokeWidth={3}
                    >
                      {assetAllocationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={SECTOR_COLORS[index % SECTOR_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, "Value"]} />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-2 mb-8">
          <CardHeader>
            <CardTitle className="text-foreground">Monthly Expense Trends</CardTitle>
            <CardDescription>Your spending patterns over the last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyExpenseData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <XAxis dataKey="month" className="text-xs fill-muted-foreground" />
                  <YAxis
                    className="text-xs fill-muted-foreground"
                    tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, "Expenses"]} />
                  <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Your Holdings</CardTitle>
              <CardDescription>Manage your stock positions</CardDescription>
            </div>
            <Dialog open={isTradeModalOpen} onOpenChange={setIsTradeModalOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Trade
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Place Order</DialogTitle>
                  <DialogDescription>Buy or sell stocks with market orders</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Order Type</Label>
                      <Select value={tradeType} onValueChange={(value: "buy" | "sell") => setTradeType(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="buy">Buy</SelectItem>
                          <SelectItem value="sell">Sell</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="relative">
                      <Label>Stock</Label>
                      <Input
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value)
                          setUserTyping(true)
                          if (e.target.value.length >= 2) setDropdownOpen(true)
                        }}
                        onFocus={() => {
                          if (userTyping && searchQuery.length >= 2 && (searching || searchResults.length > 0))
                            setDropdownOpen(true)
                        }}
                        onKeyDown={(e) => {
                          if (!dropdownOpen) return
                          if (e.key === "ArrowDown") {
                            e.preventDefault()
                            setActiveResultIndex((i) => Math.min(i + 1, Math.max(0, searchResults.length - 1)))
                          } else if (e.key === "ArrowUp") {
                            e.preventDefault()
                            setActiveResultIndex((i) => Math.max(0, i - 1))
                          } else if (e.key === "Enter") {
                            e.preventDefault()
                            const r = searchResults[activeResultIndex]
                            if (r) {
                              setSelectedTicker(r.symbol)
                              setSelectedStock(fromTicker(r.symbol))
                              setSelectedName(r.longName || r.shortName || r.symbol)
                              setSearchQuery(`${r.symbol} — ${r.longName || r.shortName || ""}`)
                            }
                            setSearchResults([])
                            setDropdownOpen(false)
                            setUserTyping(false)
                          } else if (e.key === "Escape") {
                            e.preventDefault()
                            setDropdownOpen(false)
                            setUserTyping(false)
                          }
                        }}
                        placeholder="Search by company or ticker (e.g., RELIANCE, TCS.NS)"
                      />
                      {dropdownOpen && (
                        <div className="absolute z-50 mt-1 w-full max-h-60 overflow-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
                          {searching && <div className="px-3 py-2 text-sm text-muted-foreground">Searching…</div>}
                          {!searching && searchResults.length === 0 && (
                            <div className="px-3 py-2 text-sm text-muted-foreground">No results</div>
                          )}
                          {searchResults.map((r, idx) => (
                            <button
                              type="button"
                              key={`${r.symbol}`}
                              onClick={() => {
                                setSelectedTicker(r.symbol)
                                setSelectedStock(fromTicker(r.symbol))
                                setSelectedName(r.longName || r.shortName || r.symbol)
                                setSearchQuery(`${r.symbol} — ${r.longName || r.shortName || ""}`)
                                setSearchResults([])
                                setDropdownOpen(false)
                                setUserTyping(false)
                              }}
                              onMouseEnter={() => setActiveResultIndex(idx)}
                              className={`w-full text-left px-3 py-2 rounded hover:bg-accent hover:text-accent-foreground ${
                                idx === activeResultIndex ? "bg-accent text-accent-foreground" : ""
                              }`}
                            >
                              <div className="text-sm font-medium">{r.symbol}</div>
                              <div className="text-xs text-muted-foreground">{r.longName || r.shortName}</div>
                            </button>
                          ))}
                        </div>
                      )}
                      {/* Quick picks */}
                      {!searchQuery && (
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          {mockStocks.slice(0, 6).map((s) => (
                            <Button
                              key={s.symbol}
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const t = toTicker(s.symbol)
                                setSelectedTicker(t)
                                setSelectedStock(s.symbol)
                                setSelectedName(s.name)
                                setSearchQuery(`${t} — ${s.name}`)
                              }}
                            >
                              {s.symbol}
                            </Button>
                          ))}
                        </div>
                      )}
                      {selectedTicker && (
                        <div className="mt-2 text-xs text-muted-foreground">
                          Selected: <span className="font-medium">{selectedTicker}</span>
                          {selectedName ? ` • ${selectedName}` : ""}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>Quantity</Label>
                    <Input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="Enter quantity"
                    />
                  </div>
                  {selectedStock && quantity && (
                    <div className="p-4 bg-muted rounded-lg">
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span>Stock Price:</span>
                          <span>
                            ₹
                            {(
                              quotes[selectedTicker || toTicker(selectedStock)]?.price ??
                              mockStocks.find((s) => s.symbol === selectedStock)?.price ??
                              0
                            ).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Quantity:</span>
                          <span>{quantity}</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span>Total Cost:</span>
                          <span>
                            ₹
                            {(
                              ((quotes[selectedTicker || toTicker(selectedStock)]?.price ??
                                mockStocks.find((s) => s.symbol === selectedStock)?.price ??
                                0) as number) * Number.parseInt(quantity || "0")
                            ).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Available Cash:</span>
                          <span>₹{cashBalance.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Button onClick={handleTrade} className="flex-1" disabled={placingOrder}>
                      {tradeType === "buy" ? "Buy" : "Sell"} Stock
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsTradeModalOpen(false)
                        setSelectedStock("")
                        setSelectedTicker("")
                        setSelectedName("")
                        setSearchQuery("")
                        setSearchResults([])
                        setDropdownOpen(false)
                        setUserTyping(false)
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol & Name</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Avg Price</TableHead>
                  <TableHead className="text-right">Current Price</TableHead>
                  <TableHead className="text-right">Total Value</TableHead>
                  <TableHead className="text-right">Gain/Loss</TableHead>
                  <TableHead className="text-right">% of Portfolio</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {portfolio.map((holding) => {
                  const stock = mockStocks.find((s) => s.symbol === holding.symbol)
                  const totalValue = holding.quantity * holding.currentPrice
                  const gainLoss = totalValue - holding.quantity * holding.avgPrice
                  const gainLossPercentage = ((holding.currentPrice - holding.avgPrice) / holding.avgPrice) * 100
                  const portfolioPercentage = (totalValue / portfolioValue) * 100

                  return (
                    <TableRow key={holding.symbol}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            <Link href={`/stocks/${holding.symbol}`} className="hover:underline">
                              {holding.symbol}
                            </Link>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {quotes[toTicker(holding.symbol)]?.longName || stock?.name}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{holding.quantity}</TableCell>
                      <TableCell className="text-right">₹{holding.avgPrice.toFixed(2)}</TableCell>
                      <TableCell className="text-right">₹{holding.currentPrice.toFixed(2)}</TableCell>
                      <TableCell className="text-right">₹{totalValue.toLocaleString()}</TableCell>
                      <TableCell className={`text-right ${gainLoss >= 0 ? "text-success" : "text-error"}`}>
                        {gainLoss >= 0 ? "+" : ""}₹{gainLoss.toFixed(2)} ({gainLossPercentage.toFixed(2)}%)
                      </TableCell>
                      <TableCell className="text-right">{portfolioPercentage.toFixed(1)}%</TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="hover:bg-success/10 hover:text-success hover:border-success/30 bg-transparent"
                            onClick={() => {
                              setTradeType("buy")
                              setSelectedStock(holding.symbol)
                              setSelectedTicker(toTicker(holding.symbol))
                              setSelectedName(quotes[toTicker(holding.symbol)]?.longName || stock?.name || "")
                              setIsTradeModalOpen(true)
                            }}
                          >
                            Buy
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="hover:bg-error/10 hover:text-error hover:border-error/30 bg-transparent"
                            onClick={() => {
                              setTradeType("sell")
                              setSelectedStock(holding.symbol)
                              setSelectedTicker(toTicker(holding.symbol))
                              setSelectedName(quotes[toTicker(holding.symbol)]?.longName || stock?.name || "")
                              setIsTradeModalOpen(true)
                            }}
                          >
                            Sell
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-2 hover:shadow-lg transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">XP Points</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1 text-foreground">{user.xp || 0}</div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="h-4 w-4 fill-warning text-warning" />
                Level {user.level || 1}
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Badges Earned</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1 text-foreground">{user.badges?.length || 0}</div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Award className="h-4 w-4 text-primary" />
                Achievements unlocked
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Portfolio Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold mb-1 text-foreground">85</div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4 text-green-500" />
                Excellent diversification
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/20 group">
            <Link href="/learn" className="block p-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-info/10 flex items-center justify-center group-hover:bg-info/20 transition-colors">
                  <BookOpen className="h-5 w-5 text-info" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Learn</h3>
                  <p className="text-sm text-muted-foreground">Financial lessons</p>
                </div>
              </div>
            </Link>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/20 group">
            <Link href="/quiz" className="block p-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center group-hover:bg-success/20 transition-colors">
                  <Star className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Quiz</h3>
                  <p className="text-sm text-muted-foreground">Test knowledge</p>
                </div>
              </div>
            </Link>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/20 group">
            <Link href="/budget" className="block p-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <BarChart3 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Budget</h3>
                  <p className="text-sm text-muted-foreground">Track expenses</p>
                </div>
              </div>
            </Link>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/20 group">
            <Link href="/fraud-quiz" className="block p-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-error/10 flex items-center justify-center group-hover:bg-error/20 transition-colors">
                  <Shield className="h-5 w-5 text-error" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Fraud Quiz</h3>
                  <p className="text-sm text-muted-foreground">Stay protected</p>
                </div>
              </div>
            </Link>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="text-foreground">Recent Activity</CardTitle>
            <CardDescription>Your latest trading activity and achievements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transactions.length === 0 && (
                <div className="text-sm text-muted-foreground">No recent trades yet. Place your first order!</div>
              )}
              {transactions.slice(0, 5).map((t) => {
                const isBuy = t.side === "BUY"
                const amount = t.price * t.quantity
                return (
                  <div key={t._id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center ${
                        isBuy ? "bg-success/10" : "bg-error/10"
                      }`}
                    >
                      {isBuy ? (
                        <TrendingUp className="h-4 w-4 text-success" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-error" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {isBuy ? "Bought" : "Sold"} {t.quantity} shares of {fromTicker(t.symbol)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ₹{amount.toLocaleString()} • {formatRelativeTime(t.timestamp)}
                      </p>
                    </div>
                    <Badge
                      variant="secondary"
                      className={`${isBuy ? "bg-success/10 text-success" : "bg-error/10 text-error"}`}
                    >
                      {isBuy ? "+" : "-"}₹{amount.toLocaleString()}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
