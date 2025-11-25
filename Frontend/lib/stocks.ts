export interface Stock {
  symbol: string
  name: string
  price: number
  change: number
  type: "stock" | "mutual_fund"
  sector?: string
}

export interface Portfolio {
  symbol: string
  quantity: number
  avgPrice: number
  currentPrice: number
}

export const mockStocks: Stock[] = [
  { symbol: "RELIANCE", name: "Reliance Industries", price: 2456.75, change: 2.3, type: "stock", sector: "Energy" },
  { symbol: "TCS", name: "Tata Consultancy Services", price: 3789.2, change: -1.2, type: "stock", sector: "IT" },
  { symbol: "INFY", name: "Infosys Limited", price: 1567.45, change: 0.8, type: "stock", sector: "IT" },
  { symbol: "HDFC", name: "HDFC Bank", price: 1678.9, change: 1.5, type: "stock", sector: "Banking" },
  { symbol: "ICICI", name: "ICICI Bank", price: 987.65, change: -0.7, type: "stock", sector: "Banking" },
  { symbol: "AXIS-MF", name: "Axis Bluechip Fund", price: 45.67, change: 0.5, type: "mutual_fund" },
  { symbol: "SBI-MF", name: "SBI Large Cap Fund", price: 78.23, change: -0.3, type: "mutual_fund" },
  { symbol: "HDFC-MF", name: "HDFC Top 100 Fund", price: 156.78, change: 1.2, type: "mutual_fund" },
]

export function getStockPrice(symbol: string): number {
  const stock = mockStocks.find((s) => s.symbol === symbol)
  return stock?.price || 0
}

export function simulatePriceChange(): Stock[] {
  return mockStocks.map((stock) => ({
    ...stock,
    price: stock.price * (1 + (Math.random() - 0.5) * 0.02), // ±1% random change
    change: (Math.random() - 0.5) * 4, // ±2% change
  }))
}
