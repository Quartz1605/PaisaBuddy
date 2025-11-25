"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { CheckCircle, XCircle, Trophy, ArrowLeft, ArrowRight, Clock } from "lucide-react"
import { getUser, updateUser } from "@/lib/auth"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { quizApi, type QuizQuestion, type QuizSubmissionResponse } from "@/lib/api"
import { toast } from "sonner"
import { LoadingScreen, LoadingSpinner } from "@/components/animations/LoadingSpinner"

const quizConfig: Record<string, { title: string; xpReward: number }> = {
  budgeting: {
    title: "Budgeting Basics Quiz",
    xpReward: 50,
  },
  investments: {
    title: "Investment Quiz",
    xpReward: 75,
  },
  savings: {
    title: "Savings Quiz",
    xpReward: 50,
  },
  insurance: {
    title: "Insurance Quiz",
    xpReward: 100,
  },
  credit: {
    title: "Credit Score Quiz",
    xpReward: 75,
  },
}

export default function QuizModulePage() {
  const [user, setUser] = useState<any>(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [quizResult, setQuizResult] = useState<QuizSubmissionResponse | null>(null)
  const router = useRouter()
  const params = useParams()
  const moduleId = params.moduleId as string

  const quiz = quizConfig[moduleId]

  useEffect(() => {
    const currentUser = getUser()
    if (!currentUser) {
      return
    }
    setUser(currentUser)
    loadQuizQuestions()
  }, [router, moduleId])

  const loadQuizQuestions = async () => {
    try {
      setLoading(true)
      const response = await quizApi.getCategoryQuiz(moduleId as any)
      setQuestions(response.questions)
    } catch (error) {
      console.error("Error loading quiz questions:", error)
      toast.error("Failed to load quiz questions")
      router.push("/quiz")
    } finally {
      setLoading(false)
    }
  }

  if (!user || !quiz || loading) {
    return <LoadingScreen message="Loading quiz..." />
  }

  const handleNext = async () => {
    if (selectedAnswer === null) return

    const newAnswers = [...answers, selectedAnswer]
    setAnswers(newAnswers)

    if (currentQuestion === questions.length - 1) {
      // Quiz completed - submit to backend
      await submitQuiz(newAnswers)
      return
    }

    setCurrentQuestion(currentQuestion + 1)
    setSelectedAnswer(null)
  }

  const submitQuiz = async (finalAnswers: number[]) => {
    try {
      setSubmitting(true)

      // Prepare answers for backend
      const answersForSubmission = questions.map((question, index) => ({
        questionId: question._id,
        selectedAnswer: finalAnswers[index],
      }))

      const result = await quizApi.submitQuiz(answersForSubmission)
      setQuizResult(result)

      // Award XP if score is good enough
      if (result.score >= 70) {
        const newXP = (user.xp || 0) + quiz.xpReward
        updateUser({ xp: newXP })
        setUser({ ...user, xp: newXP })
        toast.success(`Quiz completed! You earned ${quiz.xpReward} XP!`)
      } else {
        toast.info("Quiz completed! Try again to earn XP.")
      }

      setQuizCompleted(true)
    } catch (error) {
      console.error("Error submitting quiz:", error)
      toast.error("Failed to submit quiz")
    } finally {
      setSubmitting(false)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
      setSelectedAnswer(answers[currentQuestion - 1] || null)
    }
  }

  const restartQuiz = () => {
    setCurrentQuestion(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setScore(0)
    setAnswers([])
    setQuizCompleted(false)
    setQuizResult(null)
    loadQuizQuestions()
  }

  if (quizCompleted && quizResult) {
    const passed = quizResult.score >= 70

    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                {passed ? (
                  <CheckCircle className="h-16 w-16 text-green-500" />
                ) : (
                  <XCircle className="h-16 w-16 text-red-500" />
                )}
              </div>
              <CardTitle className="text-2xl text-foreground">
                {passed ? "Congratulations!" : "Keep Learning!"}
              </CardTitle>
              <CardDescription>
                You scored {quizResult.correctAnswers} out of {quizResult.totalQuestions} ({quizResult.score}%)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {passed && (
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <p className="text-green-800 dark:text-green-400 font-medium">
                    You earned {quiz.xpReward} XP! Quiz completed successfully.
                  </p>
                </div>
              )}

              {/* Show detailed results */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Quiz Results</h3>
                {quizResult.results.map((result, index) => (
                  <div key={index} className="p-3 rounded-lg border">
                    <p className="text-sm text-foreground mb-2">{result.question}</p>
                    <div className="flex items-center gap-2">
                      {result.isCorrect ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span className="text-sm text-muted-foreground">
                        Your answer: {questions[index]?.options[result.userAnswer] || "N/A"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{result.explanation}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-4 justify-center">
                {!passed && <Button onClick={restartQuiz}>Retake Quiz</Button>}
                <Button variant="outline" asChild>
                  <Link href="/quiz">Back to Quiz Center</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const currentQ = questions[currentQuestion]

  if (!currentQ) {
    return <LoadingScreen message="Loading question..." />
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Trophy className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">{quiz.title}</h1>
            </div>
            <Badge variant="outline">
              Question {currentQuestion + 1} of {questions.length}
            </Badge>
          </div>
          <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-2" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-foreground">Question {currentQuestion + 1}</CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>Take your time to think</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-lg text-foreground">{currentQ.question}</p>

            <RadioGroup
              value={selectedAnswer?.toString() || ""}
              onValueChange={(value) => setSelectedAnswer(Number.parseInt(value))}
            >
              {currentQ.options.map((option: string, index: number) => (
                <div
                  key={index}
                  className="flex items-center space-x-2 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} className="border-primary" />
                  <Label htmlFor={`option-${index}`} className="cursor-pointer flex-1 text-foreground">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={handlePrevious} disabled={currentQuestion === 0}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              <Button onClick={handleNext} disabled={selectedAnswer === null || submitting}>
                {submitting ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Submitting...
                  </>
                ) : currentQuestion === questions.length - 1 ? (
                  "Finish Quiz"
                ) : (
                  "Next"
                )}
                {!submitting && <ArrowRight className="h-4 w-4 ml-2" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
