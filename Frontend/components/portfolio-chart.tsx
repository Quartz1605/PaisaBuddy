"use client"

import { ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart } from "recharts"

const portfolioData = [
  { month: "Jan", value: 100000, growth: 0 },
  { month: "Feb", value: 102000, growth: 2 },
  { month: "Mar", value: 98000, growth: -2 },
  { month: "Apr", value: 105000, growth: 5 },
  { month: "May", value: 108000, growth: 8 },
  { month: "Jun", value: 103000, growth: 3 },
  { month: "Jul", value: 107000, growth: 7 },
  { month: "Aug", value: 112000, growth: 12 },
  { month: "Sep", value: 109000, growth: 9 },
  { month: "Oct", value: 115000, growth: 15 },
]

export function PortfolioChart() {
  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={portfolioData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <defs>
            <linearGradient id="portfolioGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
              <stop offset="50%" stopColor="#059669" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#047857" stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="portfolioStroke" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            className="text-xs fill-muted-foreground"
            tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            className="text-xs fill-muted-foreground"
            tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip
            formatter={(value: number) => [`₹${value.toLocaleString()}`, "Portfolio Value"]}
            labelStyle={{
              color: "hsl(var(--foreground))",
              fontWeight: "500",
            }}
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
              fontSize: "14px",
              color: "hsl(var(--foreground))",
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="url(#portfolioStroke)"
            strokeWidth={3}
            fill="url(#portfolioGradient)"
            dot={{
              fill: "#10b981",
              strokeWidth: 2,
              r: 4,
              stroke: "hsl(var(--background))",
            }}
            activeDot={{
              r: 6,
              stroke: "#10b981",
              strokeWidth: 3,
              fill: "hsl(var(--background))",
              filter: "drop-shadow(0 2px 4px rgba(16, 185, 129, 0.3))",
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
