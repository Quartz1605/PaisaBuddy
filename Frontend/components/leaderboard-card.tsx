"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, Medal, Award } from "lucide-react"

const mockLeaderboard = [
  { rank: 1, name: "Arjun Sharma", portfolio: 125000, gains: 25000, xp: 2500 },
  { rank: 2, name: "Priya Patel", portfolio: 118000, gains: 18000, xp: 2200 },
  { rank: 3, name: "Rahul Kumar", portfolio: 112000, gains: 12000, xp: 1900 },
  { rank: 4, name: "Sneha Singh", portfolio: 108000, gains: 8000, xp: 1600 },
  { rank: 5, name: "Vikram Gupta", portfolio: 105000, gains: 5000, xp: 1400 },
]

export function LeaderboardCard() {
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />
      default:
        return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Investors</CardTitle>
        <CardDescription>See how you rank against other PaisaBuddy users</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockLeaderboard.map((user) => (
            <div key={user.rank} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                {getRankIcon(user.rank)}
                <div>
                  <div className="font-semibold">{user.name}</div>
                  <div className="text-sm text-muted-foreground">{user.xp} XP</div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-semibold">₹{user.portfolio.toLocaleString()}</div>
                <div className="text-sm text-green-600">+₹{user.gains.toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-muted/50 rounded-lg text-center">
          <p className="text-sm text-muted-foreground mb-2">Your Current Rank</p>
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl font-bold">#12</span>
            <Badge variant="secondary">Rising Star</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
