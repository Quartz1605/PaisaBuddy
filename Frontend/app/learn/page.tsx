"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BookOpen, TrendingUp, CreditCard, Shield, Smartphone, Star, Lock } from "lucide-react"
import { getUser } from "@/lib/auth"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { LoadingScreen } from "@/components/animations/LoadingSpinner"

interface LearningModule {
  id: string
  title: string
  description: string
  icon: any
  difficulty: "Beginner" | "Intermediate" | "Advanced"
  xpReward: number
  duration: string
  topics: string[]
  completed: boolean
  locked: boolean
}

const learningModules: LearningModule[] = [
  {
    id: "budgeting",
    title: "Budgeting Basics",
    description: "Master the 50-30-20 rule and create your first budget",
    icon: BookOpen,
    difficulty: "Beginner",
    xpReward: 100,
    duration: "15 min",
    topics: ["50-30-20 Rule", "Emergency Fund", "Expense Tracking", "Goal Setting"],
    completed: false,
    locked: false,
  },
  {
    id: "sip",
    title: "SIP Investing",
    description: "Learn about Systematic Investment Plans and compound growth",
    icon: TrendingUp,
    difficulty: "Intermediate",
    xpReward: 150,
    duration: "20 min",
    topics: ["What is SIP", "Compound Interest", "Mutual Funds", "Risk Management"],
    completed: false,
    locked: false,
  },
  {
    id: "upi",
    title: "UPI & Digital Payments",
    description: "Safe digital payment practices and UPI security",
    icon: Smartphone,
    difficulty: "Beginner",
    xpReward: 100,
    duration: "12 min",
    topics: ["UPI Basics", "Payment Security", "Transaction Limits", "Fraud Prevention"],
    completed: false,
    locked: false,
  },
  {
    id: "taxes",
    title: "Tax Planning",
    description: "Understand income tax, deductions, and tax-saving investments",
    icon: Shield,
    difficulty: "Advanced",
    xpReward: 200,
    duration: "25 min",
    topics: ["Income Tax Slabs", "80C Deductions", "ELSS Funds", "Tax Filing"],
    completed: false,
    locked: true,
  },
  {
    id: "credit",
    title: "Credit Score Mastery",
    description: "Build and maintain excellent credit health",
    icon: CreditCard,
    difficulty: "Intermediate",
    xpReward: 150,
    duration: "18 min",
    topics: ["Credit Score Factors", "Credit Cards", "Loan Management", "Credit Report"],
    completed: false,
    locked: true,
  },
]

export default function LearnPage() {
  const [user, setUser] = useState<any>(null)
  const [modules, setModules] = useState(learningModules)
  const router = useRouter()

  useEffect(() => {
    const currentUser = getUser()
    setUser(currentUser)
    if (currentUser) {

      // Unlock modules based on XP
      const userXP = currentUser.xp || 0
      const updatedModules = modules.map((module) => ({
        ...module,
        locked: module.id === "taxes" ? userXP < 300 : module.id === "credit" ? userXP < 200 : false,
      }))
      setModules(updatedModules)
    }
  }, [router])

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-success/10 text-success"
      case "Intermediate":
        return "bg-warning/10 text-warning"
      case "Advanced":
        return "bg-error/10 text-error"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400"
    }
  }

  const completedModules = modules.filter((m) => m.completed).length
  const totalModules = modules.length
  const progressPercentage = (completedModules / totalModules) * 100

  if (!user) {
    return <LoadingScreen message="Loading learning modules..." />
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Learning Center</h1>
          </div>
          <p className="text-muted-foreground">Master financial concepts through interactive lessons</p>
        </div>

        {/* Progress Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-foreground">Your Learning Progress</CardTitle>
            <CardDescription>
              {completedModules} of {totalModules} modules completed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Progress value={progressPercentage} className="h-2" />
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progress: {progressPercentage.toFixed(0)}%</span>
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-warning" />
                  <span className="text-foreground">Total XP: {user.xp || 0}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Learning Modules Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module) => {
            const IconComponent = module.icon
            return (
              <Card
                key={module.id}
                className={`relative transition-all duration-200 hover:scale-[1.02] border-2 hover:border-primary/20 ${
                  module.locked ? "opacity-60" : "cursor-pointer hover:shadow-lg"
                }`}
              >
                {module.locked && (
                  <div className="absolute top-4 right-4">
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}

                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <IconComponent className="h-6 w-6 text-primary" />
                    </div>
                    {module.completed && <Star className="h-5 w-5 text-warning" />}
                  </div>
                  <CardTitle className="text-lg text-foreground">{module.title}</CardTitle>
                  <CardDescription>{module.description}</CardDescription>
                </CardHeader>

                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge className={getDifficultyColor(module.difficulty)}>{module.difficulty}</Badge>
                      <span className="text-sm text-muted-foreground">{module.duration}</span>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-foreground">Topics covered:</h4>
                      <div className="flex flex-wrap gap-1">
                        {module.topics.slice(0, 2).map((topic) => (
                          <Badge key={topic} variant="outline" className="text-xs">
                            {topic}
                          </Badge>
                        ))}
                        {module.topics.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{module.topics.length - 2} more
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="h-4 w-4" />+{module.xpReward} XP
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          disabled={module.locked}
                          asChild={!module.locked}
                          variant={module.completed ? "outline" : "default"}
                        >
                          {module.locked ? (
                            "Locked"
                          ) : (
                            <Link href={`/learn/${module.id}`}>{module.completed ? "Review" : "Start Learning"}</Link>
                          )}
                        </Button>
                        {!module.locked && (
                          <Button size="sm" variant="secondary" asChild>
                            <Link href={`/quiz/${module.id}`}>Take Quiz</Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Unlock Requirements */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="text-foreground">Unlock More Modules</CardTitle>
            <CardDescription>Complete lessons to unlock advanced topics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-muted-foreground" />
                  <span className="text-foreground">Tax Planning</span>
                </div>
                <Badge variant="outline">Requires 300 XP</Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-muted-foreground" />
                  <span className="text-foreground">Credit Score Mastery</span>
                </div>
                <Badge variant="outline">Requires 200 XP</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
