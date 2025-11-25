"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TrendingUp, TrendingDown, ArrowLeft } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000"

const rangeOptions = [
  { label: "1D", range: "1d", interval: "1m" },
  { label: "5D", range: "5d", interval: "15m" },
  { label: "1M", range: "1mo", interval: "1d" },
  { label: "6M", range: "6mo", interval: "1d" },
  { label: "1Y", range: "1y", interval: "1wk" },
  { label: "5Y", range: "5y", interval: "1mo" },
]

export default function StockDetailPage() {
  const params = useParams() as { symbol?: string }
  const displaySymbol = params?.symbol || ""
  const ticker = useMemo(() => (displaySymbol.includes(".") ? displaySymbol : `${displaySymbol}.NS`), [displaySymbol])

  const [quote, setQuote] = useState<any>(null)
  const [history, setHistory] = useState<any[]>([])
  const [activeRange, setActiveRange] = useState(rangeOptions[2])
  const [loading, setLoading] = useState(false)
  const [loadingQuote, setLoadingQuote] = useState(false)

  useEffect(() => {
    if (!ticker) return

    const loadQuote = async () => {
      try {
        setLoadingQuote(true)
        const res = await fetch(`${API_BASE}/market/quotes?symbols=${encodeURIComponent(ticker)}`, {
          credentials: "include",
        })
        const data = await res.json()
        setQuote(Array.isArray(data.quotes) ? data.quotes[0] : null)
      } catch (e) {
        console.error("quote error", e)
      } finally {
        setLoadingQuote(false)
      }
    }

    loadQuote()
  }, [ticker])

  useEffect(() => {
    if (!ticker) return
    const controller = new AbortController()

    const loadHistory = async () => {
      try {
        setLoading(true)
        const url = `${API_BASE}/market/history/${encodeURIComponent(ticker)}?range=${activeRange.range}&interval=${activeRange.interval}`
        const res = await fetch(url, { credentials: "include", signal: controller.signal })
        const data = await res.json()
        const points = Array.isArray(data.history)
          ? data.history.map((p: any) => ({
              date: new Date(p.date).toLocaleDateString(),
              close: p.close,
            }))
          : []
        setHistory(points)
      } catch (e) {
        if ((e as any).name !== "AbortError") console.error("history error", e)
      } finally {
        setLoading(false)
      }
    }

    loadHistory()
    return () => controller.abort()
  }, [ticker, activeRange])

  const change = quote?.change ?? 0
  const changePct = quote?.changePercent ?? 0
  const isUp = change >= 0

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="mb-4">
          <Link href="/portfolio" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to Portfolio
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="border-2">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-foreground">{quote?.longName || displaySymbol}</CardTitle>
                    <CardDescription>{ticker}</CardDescription>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-foreground">
                      {loadingQuote ? "…" : (quote?.price ?? "-")}
                    </div>
                    <div className={`flex items-center justify-end gap-1 text-sm font-medium ${isUp ? "text-success" : "text-error"}`}>
                      {isUp ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                      {change?.toFixed?.(2)} ({changePct?.toFixed?.(2)}%)
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex gap-2 flex-wrap">
                  {rangeOptions.map((r) => (
                    <Button
                      key={r.label}
                      size="sm"
                      variant={activeRange.label === r.label ? "default" : "outline"}
                      onClick={() => setActiveRange(r)}
                    >
                      {r.label}
                    </Button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-[360px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                      <XAxis dataKey="date" className="text-xs fill-muted-foreground" hide={history.length > 80} />
                      <YAxis className="text-xs fill-muted-foreground" domain={["auto", "auto"]} />
                      <Tooltip formatter={(v: number) => [`₹${v.toLocaleString()}`, "Close"]} />
                      <Line type="monotone" dataKey="close" stroke="#10b981" dot={false} strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-foreground">Overview</CardTitle>
                <CardDescription>Key stats</CardDescription>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <div className="flex justify-between"><span>Symbol</span><span>{ticker}</span></div>
                <div className="flex justify-between"><span>Price</span><span>{quote?.price ?? "-"}</span></div>
                <div className="flex justify-between"><span>Change</span><span>{quote?.change?.toFixed?.(2)} ({quote?.changePercent?.toFixed?.(2)}%)</span></div>
                <div className="flex justify-between"><span>Currency</span><span>{quote?.currency ?? "INR"}</span></div>
                <div className="flex justify-between"><span>Market State</span><span>{quote?.marketState ?? "-"}</span></div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
