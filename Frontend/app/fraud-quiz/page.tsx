"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Shield, CheckCircle, XCircle, ArrowRight, Trophy, AlertTriangle } from "lucide-react"
import { getUser, updateUser } from "@/lib/auth"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { fraudScenarios } from "@/lib/fraud-scenarios"

export default function FraudQuizPage() {
  const [user, setUser] = useState<any>(null)
  const [currentScenario, setCurrentScenario] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<"fraud" | "safe" | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [quizCompleted, setQuizCompleted] = useState(false)
  const router = useRouter()
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  
  useEffect(() => {
    const currentUser = getUser()
    if (!currentUser) {
      router.push("/login")
      return
    }
    setUser(currentUser)
  }, [router])

  if (!user) {
    return <div>Loading...</div>
  }

  const scenario = fraudScenarios[currentScenario]
  const totalScenarios = fraudScenarios.length

  const handleAnswer = (answer: "fraud" | "safe") => {
    setSelectedAnswer(answer)
    setShowResult(true)

    const isCorrect = answer === scenario.correctAnswer
    const newAnswers = [...answers, isCorrect]
    setAnswers(newAnswers)

    if (isCorrect) {
      setScore(score + 1)
    }
  }

  // New function to submit XP/score to backend
  const submitScoreToBackend = async (xpEarned: number) => {
    try {
      const currentUser = getUser()
      if (!currentUser) {
        console.warn("No user found. Cannot submit score.")
        return
      }

      console.log("Submitting score to backend...")
      console.log("User:", currentUser)
      console.log("XP/Score to submit:", xpEarned)

      const res = await fetch(`${baseUrl}/leaderboard/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user._id, // make sure this exists
          score: xpEarned,
        }),
      })

      console.log("Raw response:", res)

      const text = await res.text()
      console.log("Response text:", text)

      // Attempt to parse JSON safely
      let data
      try {
        data = JSON.parse(text)
      } catch (parseErr) {
        console.error("Failed to parse response as JSON:", parseErr)
        return
      }

      if (!res.ok) {
        console.error("Error submitting score:", data.message, "Full response:", data)
      } else {
        console.log("Score submitted successfully:", data.entry)
      }
    } catch (err) {
      console.error("Error submitting score:", err)
    }
  }

  const handleNext = () => {
    if (currentScenario === totalScenarios - 1) {
      // Quiz completed
      const finalScore = score
      const percentage = (finalScore / totalScenarios) * 100

      // Award XP and badges
      const xpEarned = Math.floor(percentage / 10) * 10 // 10 XP per 10% score
      const newXP = (user.xp || 0) + xpEarned

      const newBadges = [...(user.badges || [])]
      if (percentage >= 80 && !newBadges.includes("Fraud Detective")) {
        newBadges.push("Fraud Detective")
      }
      if (percentage >= 60 && !newBadges.includes("Security Aware")) {
        newBadges.push("Security Aware")
      }

      updateUser({ xp: newXP, badges: newBadges })
      setUser({ ...user, xp: newXP, badges: newBadges })
      setQuizCompleted(true)

      // 🔥 Submit XP to backend
      submitScoreToBackend(xpEarned)
      return
    }

    setCurrentScenario(currentScenario + 1)
    setSelectedAnswer(null)
    setShowResult(false)
  }

  const restartQuiz = () => {
    setCurrentScenario(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setScore(0)
    setAnswers([])
    setQuizCompleted(false)
  }

  if (quizCompleted) {
    const percentage = (score / totalScenarios) * 100
    const xpEarned = Math.floor(percentage / 10) * 10

    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-4 flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">Fraud Detection Challenge</h1>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Trophy className="h-16 w-16 text-yellow-500" />
              </div>
              <CardTitle className="text-2xl">Quiz Complete!</CardTitle>
              <CardDescription>
                You scored {score} out of {totalScenarios} ({percentage.toFixed(0)}%)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center p-4 bg-primary/10 rounded-lg">
                <p className="text-primary font-medium">
                  You earned {xpEarned} XP for completing the fraud detection challenge!
                </p>
              </div>

              {percentage >= 80 && (
                <div className="text-center p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                  <p className="text-yellow-900 dark:text-yellow-100 font-medium">Badge Unlocked: Fraud Detective!</p>
                </div>
              )}

              {percentage >= 60 && percentage < 80 && (
                <div className="text-center p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <Shield className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                  <p className="text-blue-900 dark:text-blue-100 font-medium">Badge Unlocked: Security Aware!</p>
                </div>
              )}

              <div className="flex gap-4 justify-center">
                <Button onClick={restartQuiz}>Retake Quiz</Button>
                <Button variant="outline" asChild>
                  <Link href="/portfolio" className="text-foreground hover:text-primary">
                    Back to portfolio
                  </Link>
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
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">Fraud Detection Challenge</h1>
          </div>
          <Badge variant="outline">
            {currentScenario + 1} of {totalScenarios}
          </Badge>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-6">
          <Progress value={((currentScenario + 1) / totalScenarios) * 100} className="h-2" />
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant={scenario.type === "sms" ? "default" : scenario.type === "upi" ? "secondary" : "outline"}>
                {scenario.type.toUpperCase()}
              </Badge>
              <Badge variant="outline">{scenario.difficulty}</Badge>
            </div>
            <CardTitle>Is this Fraud or Safe?</CardTitle>
            <CardDescription>Analyze the scenario carefully and decide if it's a scam or legitimate</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Scenario Display */}
            <div className="p-4 border-2 border-dashed border-muted rounded-lg bg-muted/20">
              {scenario.type === "sms" && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>SMS from {scenario.sender}</span>
                  </div>
                  <div className="p-3 rounded-lg border">
                    <p className="text-sm">{scenario.content}</p>
                  </div>
                </div>
              )}

              {scenario.type === "upi" && (
                <div className="space-y-3">
                  <div className="text-center text-sm text-muted-foreground">UPI Payment Screen</div>
                  <div className="bg-card border border-border p-4 rounded-lg max-w-sm mx-auto">
                    <div className="text-center mb-3">
                      <div className="text-lg font-bold text-foreground">Pay ₹{scenario.amount}</div>
                      <div className="text-sm text-muted-foreground">to {scenario.recipient}</div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>UPI ID:</span>
                        <span className="font-mono">{scenario.upiId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Note:</span>
                        <span>{scenario.note}</span>
                      </div>
                    </div>
                    <div className="mt-3 p-2 bg-muted rounded text-xs text-foreground">{scenario.content}</div>
                  </div>
                </div>
              )}

              {scenario.type === "investment" && (
                <div className="space-y-3">
                  <div className="text-center text-sm text-muted-foreground">Investment Advertisement</div>
                  <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-2 border-yellow-500/30 p-4 rounded-lg">
                    <div className="text-center mb-2">
                      <div className="text-xl font-bold text-orange-900 dark:text-orange-100">{scenario.title}</div>
                      <div className="text-lg text-orange-700 dark:text-orange-300">{scenario.returns}</div>
                    </div>
                    <p className="text-sm text-orange-800 dark:text-orange-200 mb-3">{scenario.content}</p>
                    <div className="text-xs text-orange-600 dark:text-orange-400">Contact: {scenario.contact}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Answer Buttons */}
            {!showResult ? (
              <div className="flex gap-4 justify-center">
                <Button
                  size="lg"
                  variant="destructive"
                  onClick={() => handleAnswer("fraud")}
                  className="flex-1 max-w-xs"
                >
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  This is FRAUD
                </Button>
                <Button size="lg" variant="default" onClick={() => handleAnswer("safe")} className="flex-1 max-w-xs">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  This is SAFE
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Result Display */}
                <div
                  className={`p-4 rounded-lg text-center ${selectedAnswer === scenario.correctAnswer
                      ? "bg-green-500/10 border border-green-500/20 text-green-900 dark:text-green-100"
                      : "bg-red-500/10 border border-red-500/20 text-red-900 dark:text-red-100"
                    }`}
                >
                  <div className="flex items-center justify-center gap-2 mb-2">
                    {selectedAnswer === scenario.correctAnswer ? (
                      <CheckCircle className="h-6 w-6" />
                    ) : (
                      <XCircle className="h-6 w-6" />
                    )}
                    <span className="font-semibold">
                      {selectedAnswer === scenario.correctAnswer ? "Correct!" : "Incorrect!"}
                    </span>
                  </div>
                  <p className="text-sm">
                    This scenario is <strong>{scenario.correctAnswer.toUpperCase()}</strong>
                  </p>
                </div>

                {/* Explanation */}
                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Explanation:</h4>
                  <p className="text-sm text-blue-800 dark:text-blue-200">{scenario.explanation}</p>

                  {scenario.redFlags && (
                    <div className="mt-3">
                      <h5 className="font-medium text-blue-900 dark:text-blue-100 mb-1">Red Flags:</h5>
                      <ul className="text-xs text-blue-700 dark:text-blue-300 list-disc list-inside space-y-1">
                        {scenario.redFlags.map((flag, index) => (
                          <li key={index}>{flag}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Next Button */}
                <div className="flex justify-center">
                  <Button onClick={handleNext}>
                    {currentScenario === totalScenarios - 1 ? "Finish Quiz" : "Next Scenario"}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
