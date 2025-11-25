"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown } from "lucide-react"

const mockStocks = [
  { symbol: "RELIANCE", name: "Reliance Industries", price: 2456.75, change: 2.3, type: "stock" },
  { symbol: "TCS", name: "Tata Consultancy Services", price: 3789.2, change: -1.2, type: "stock" },
  { symbol: "INFY", name: "Infosys Limited", price: 1567.45, change: 0.8, type: "stock" },
  { symbol: "HDFC", name: "HDFC Bank", price: 1678.9, change: 1.5, type: "stock" },
  { symbol: "AXIS-MF", name: "Axis Bluechip Fund", price: 45.67, change: 0.5, type: "mutual_fund" },
  { symbol: "SBI-MF", name: "SBI Large Cap Fund", price: 78.23, change: -0.3, type: "mutual_fund" },
]

export function StockList() {
  const [selectedStock, setSelectedStock] = useState<string | null>(null)

  const handleBuy = (symbol: string) => {
    // Simulate buying stock
    alert(`Bought ${symbol} successfully!`)
  }

  const handleSell = (symbol: string) => {
    // Simulate selling stock
    alert(`Sold ${symbol} successfully!`)
  }

  return (
    <div className="space-y-3">
      {mockStocks.map((stock) => (
        <div key={stock.symbol} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-sm">{stock.symbol}</span>
              <Badge variant={stock.type === "stock" ? "default" : "secondary"}>
                {stock.type === "stock" ? "Stock" : "MF"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">{stock.name}</p>
          </div>

          <div className="text-right mr-4">
            <div className="font-semibold">₹{stock.price.toFixed(2)}</div>
            <div className={`flex items-center gap-1 text-xs ${stock.change >= 0 ? "text-green-600" : "text-red-600"}`}>
              {stock.change >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {stock.change.toFixed(1)}%
            </div>
          </div>

          <div className="flex gap-2">
            <Button size="sm" onClick={() => handleBuy(stock.symbol)}>
              Buy
            </Button>
            <Button size="sm" variant="outline" onClick={() => handleSell(stock.symbol)}>
              Sell
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
