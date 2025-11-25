"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { PlusCircle, Target, Calendar, Loader2 } from "lucide-react"
import { goalsApi, transformGoalForFrontend } from "@/lib/api"
import { toast } from "sonner"

interface Goal {
  id: string
  title: string
  targetAmount: number
  currentAmount: number
  deadline: string
  category: string
  status?: string
  progressPercentage?: number
  daysRemaining?: number
  remainingAmount?: number
}

interface GoalTrackerProps {
  goals: Goal[]
  setGoals: (goals: Goal[]) => void
  onGoalsUpdate?: () => void
  isLoading?: boolean
}

export function GoalTracker({ goals, setGoals, onGoalsUpdate, isLoading = false }: GoalTrackerProps) {
  const [addingToGoal, setAddingToGoal] = useState<string | null>(null)
  const [addAmount, setAddAmount] = useState("")
  const [isAddingMoney, setIsAddingMoney] = useState(false)

  const addToGoal = async (goalId: string) => {
    const amount = Number.parseFloat(addAmount)
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    setIsAddingMoney(true)
    try {
      await goalsApi.addMoneyToGoal(goalId, amount, `Added ₹${amount} to goal`)
      toast.success(`₹${amount} added to goal successfully!`)
      
      setAddingToGoal(null)
      setAddAmount("")
      
      // Refresh goals data
      if (onGoalsUpdate) {
        onGoalsUpdate()
      }
      
    } catch (error: any) {
      console.error('Error adding money to goal:', error)
      toast.error('Failed to add money: ' + (error.response?.data?.message || error.message))
    } finally {
      setIsAddingMoney(false)
    }
  }

  const getDaysRemaining = (goal: Goal) => {
    // Use backend calculated days if available, otherwise calculate
    if (goal.daysRemaining !== undefined) {
      return goal.daysRemaining
    }
    
    const today = new Date()
    const deadlineDate = new Date(goal.deadline)
    const diffTime = deadlineDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm text-muted-foreground">Loading goals...</span>
        </div>
      </div>
    )
  }

  if (goals.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No goals set yet. Create your first financial goal!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      {goals.map((goal) => {
        const progress = goal.progressPercentage ?? (goal.currentAmount / goal.targetAmount) * 100
        const daysRemaining = getDaysRemaining(goal)
        const isCompleted = goal.status === 'completed' || goal.currentAmount >= goal.targetAmount

        return (
          <div key={goal.id} className="p-4 border rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold">{goal.title}</h4>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {daysRemaining > 0 ? `${daysRemaining} days left` : "Overdue"}
                </div>
              </div>
              <Badge variant={isCompleted ? "default" : "secondary"}>{goal.category}</Badge>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>₹{goal.currentAmount.toLocaleString()}</span>
                <span>₹{goal.targetAmount.toLocaleString()}</span>
              </div>
              <Progress value={progress} className="h-2" />
              <div className="text-center text-sm text-muted-foreground">{progress.toFixed(1)}% complete</div>
            </div>

            {!isCompleted && (
              <div className="flex gap-2">
                {addingToGoal === goal.id ? (
                  <div className="flex gap-2 flex-1">
                    <Input
                      type="number"
                      placeholder="Amount"
                      value={addAmount}
                      onChange={(e) => setAddAmount(e.target.value)}
                      className="flex-1"
                    />
                    <Button size="sm" onClick={() => addToGoal(goal.id)} disabled={isAddingMoney}>
                      {isAddingMoney ? (
                        <>
                          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          Adding...
                        </>
                      ) : (
                        "Add"
                      )}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setAddingToGoal(null)}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" onClick={() => setAddingToGoal(goal.id)} className="flex-1">
                    <PlusCircle className="h-3 w-3 mr-1" />
                    Add Money
                  </Button>
                )}
              </div>
            )}

            {isCompleted && (
              <div className="text-center p-2 bg-green-50 rounded text-green-800 text-sm font-medium">
                🎉 Goal Completed!
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
