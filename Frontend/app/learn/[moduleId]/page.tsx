"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, BookOpen, ArrowLeft, ArrowRight, Trophy } from "lucide-react"
import { getUser, updateUser } from "@/lib/auth"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { learningContent } from "@/lib/learning-content"
import { LoadingScreen } from "@/components/animations/LoadingSpinner"

export default function ModulePage() {
  const [user, setUser] = useState<any>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [completed, setCompleted] = useState(false)
  const router = useRouter()
  const params = useParams()
  const moduleId = params.moduleId as string

  const module = learningContent[moduleId]

  useEffect(() => {
    const currentUser = getUser()
    setUser(currentUser)
  }, [router])

  if (!user || !module) {
    return <LoadingScreen message="Loading lesson..." />
  }

  const currentLesson = module.lessons[currentStep]
  const totalLessons = module.lessons.length

  const handleNext = () => {
    if (currentStep === totalLessons - 1) {
      setCompleted(true)
      // Award partial XP for completing theory (half of total module XP)
      const theoryXP = Math.floor(module.xpReward / 2)
      const newXP = (user.xp || 0) + theoryXP
      updateUser({ xp: newXP })
      setUser({ ...user, xp: newXP })
      return
    }

    setCurrentStep(currentStep + 1)
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  if (completed) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-4 flex items-center gap-2">
            <BookOpen className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">{module.title}</h1>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>
              <CardTitle className="text-2xl">Theory Complete!</CardTitle>
              <CardDescription>You've completed all the lessons for {module.title}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-green-800 dark:text-green-400 font-medium">
                  You earned {Math.floor(module.xpReward / 2)} XP for completing the theory!
                </p>
              </div>

              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Trophy className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <p className="text-blue-800 dark:text-blue-400 font-medium">Ready to test your knowledge?</p>
                </div>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Take the quiz to earn an additional {Math.ceil(module.xpReward / 2)} XP!
                </p>
              </div>

              <div className="flex gap-4 justify-center">
                <Button asChild>
                  <Link href={`/quiz/${moduleId}`}>
                    <Trophy className="h-4 w-4 mr-2" />
                    Take Quiz
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/learn">Back to Learning</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">{module.title}</h1>
          </div>
          <Badge variant="outline">
            Lesson {currentStep + 1} of {totalLessons}
          </Badge>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-6">
          <Progress value={((currentStep + 1) / totalLessons) * 100} className="h-2" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{currentLesson?.title}</CardTitle>
            <Badge className="w-fit">{currentLesson?.type === "lesson" ? "Lesson" : "Content"}</Badge>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="prose prose-sm max-w-none">
                {currentLesson?.content.split("\n").map((paragraph, index) => (
                  <p key={index} className="mb-4">
                    {paragraph}
                  </p>
                ))}
              </div>
              {currentLesson?.keyPoints && (
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">Key Points:</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {currentLesson.keyPoints.map((point, index) => (
                      <li key={index} className="text-sm">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 0}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              <Button onClick={handleNext}>
                {currentStep === totalLessons - 1 ? "Complete Theory" : "Next"}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
