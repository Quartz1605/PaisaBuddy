"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BookOpen, TrendingUp, CreditCard, Shield, Smartphone, Star, Trophy, Clock } from "lucide-react"
import { getUser } from "@/lib/auth"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { quizApi } from "@/lib/api"
import { toast } from "sonner"
import { LoadingScreen } from "@/components/animations/LoadingSpinner"

interface QuizModule {
  id: string
  title: string
  description: string
  icon: any
  difficulty: "Beginner" | "Intermediate" | "Advanced"
  xpReward: number
  duration: string
  questions: number
  completed: boolean
  bestScore?: number
}

const quizModules: QuizModule[] = [
  {
    id: "budgeting",
    title: "Budgeting Quiz",
    description: "Test your knowledge of budgeting fundamentals and the 50-30-20 rule",
    icon: BookOpen,
    difficulty: "Beginner",
    xpReward: 50,
    duration: "10 min",
    questions: 5,
    completed: false,
  },
  {
    id: "investments",
    title: "Investment Quiz",
    description: "Challenge yourself on investment strategies and market concepts",
    icon: TrendingUp,
    difficulty: "Intermediate",
    xpReward: 75,
    duration: "15 min",
    questions: 5,
    completed: false,
  },
  {
    id: "savings",
    title: "Savings Quiz",
    description: "Test your understanding of savings strategies and financial planning",
    icon: Smartphone,
    difficulty: "Beginner",
    xpReward: 50,
    duration: "8 min",
    questions: 5,
    completed: false,
  },
  {
    id: "insurance",
    title: "Insurance Quiz",
    description: "Advanced quiz on insurance types and risk management",
    icon: Shield,
    difficulty: "Advanced",
    xpReward: 100,
    duration: "20 min",
    questions: 5,
    completed: false,
  },
  {
    id: "credit",
    title: "Credit Score Quiz",
    description: "Test your credit management knowledge",
    icon: CreditCard,
    difficulty: "Intermediate",
    xpReward: 75,
    duration: "12 min",
    questions: 5,
    completed: false,
  },
]

export default function QuizPage() {
  const [user, setUser] = useState<any>(null)
  const [modules, setModules] = useState(quizModules)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const currentUser = getUser()
    setUser(currentUser)
    if (currentUser) {
      fetchQuestionCounts()
    }
  }, [router])

  const fetchQuestionCounts = async () => {
    try {
      setLoading(true)
      const updatedModules = await Promise.all(
        quizModules.map(async (module) => {
          try {
            const response = await quizApi.getAllQuestions({
              category: module.id as any,
              limit: 1,
            })
            return {
              ...module,
              questions: Math.min(response.count, 5), // Cap at 5 questions per quiz
            }
          } catch (error) {
            console.error(`Error fetching questions for ${module.id}:`, error)
            return module // Return original module if API fails
          }
        }),
      )
      setModules(updatedModules)
    } catch (error) {
      console.error("Error fetching question counts:", error)
      toast.error("Failed to load quiz data")
    } finally {
      setLoading(false)
    }
  }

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

  const completedQuizzes = modules.filter((m) => m.completed).length
  const totalQuizzes = modules.length
  const progressPercentage = (completedQuizzes / totalQuizzes) * 100

  if (!user || loading) {
    return <LoadingScreen message="Loading quiz center..." />
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Quiz Center</h1>
          </div>
          <p className="text-muted-foreground">Test your financial knowledge and earn XP points</p>
        </div>

        {/* Progress Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-foreground">Quiz Progress</CardTitle>
            <CardDescription>
              {completedQuizzes} of {totalQuizzes} quizzes completed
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

        {/* Quiz Modules Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module) => {
            const IconComponent = module.icon
            return (
              <Card
                key={module.id}
                className="relative cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-[1.02] border-2 hover:border-primary/20"
              >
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
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        {module.duration}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{module.questions} questions</span>
                      {module.bestScore && <span className="text-primary font-medium">Best: {module.bestScore}%</span>}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="h-4 w-4" />+{module.xpReward} XP
                      </div>
                      <Button
                        size="sm"
                        asChild
                        variant={module.completed ? "outline" : "default"}
                        className="min-w-[100px]"
                      >
                        <Link href={`/quiz/${module.id}`}>{module.completed ? "Retake Quiz" : "Start Quiz"}</Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Quizzes Completed</p>
                  <p className="text-2xl font-bold text-foreground">{completedQuizzes}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Total XP Earned</p>
                  <p className="text-2xl font-bold text-foreground">{user.xp || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Average Score</p>
                  <p className="text-2xl font-bold text-foreground">--</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
