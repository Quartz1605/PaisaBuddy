"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { PlusCircle, Wallet, Target, TrendingUp, TrendingDown, Loader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import Link from "next/link"
import { ExpenseChart } from "@/components/expense-chart"
import { GoalTracker } from "@/components/goal-tracker"
import {
  budgetApi,
  transformTransactionForFrontend,
  type BudgetOverview,
  type CategoryBreakdown,
  goalsApi,
  transformGoalForFrontend,
} from "@/lib/api"
import { toast } from "sonner"

interface Expense {
  id: string
  amount: number
  category: string
  description: string
  date: string
  type: "expense" | "income"
}

interface Goal {
  id: string
  title: string
  targetAmount: number
  currentAmount: number
  deadline: string
  category: string
}

const expenseCategories = [
  "Food & Dining",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Bills & Utilities",
  "Healthcare",
  "Education",
  "Travel",
  "Other",
]

const incomeCategories = ["Salary", "Freelance", "Investment", "Gift", "Other"]

const goalCategories = ["Savings", "Shopping", "Travel", "Education", "Healthcare", "Emergency", "Investment", "Other"]

export default function BudgetPage() {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<Expense[]>([])
  const [budgetOverview, setBudgetOverview] = useState<BudgetOverview | null>(null)
  const [categoryBreakdown, setCategoryBreakdown] = useState<CategoryBreakdown[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingGoals, setIsLoadingGoals] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmittingGoal, setIsSubmittingGoal] = useState(false)
  const [newExpense, setNewExpense] = useState({
    amount: "",
    category: "",
    description: "",
    type: "expense" as "expense" | "income",
  })
  const [newGoal, setNewGoal] = useState({
    title: "",
    targetAmount: "",
    deadline: "",
    category: "",
  })
  // Router removed - ConditionalLayout handles auth routing

  // Load data from API
  const loadBudgetData = async () => {
    if (!user) return

    setIsLoading(true)
    try {
      // Load transactions and budget overview in parallel
      const [transactionsRes, overviewRes, breakdownRes] = await Promise.all([
        budgetApi.getTransactions({ limit: 100 }),
        budgetApi.getBudgetOverview(),
        budgetApi.getCategoryBreakdown({ type: "expense" }),
      ])

      // Transform transactions for frontend
      const transformedTransactions = transactionsRes.transactions.map(transformTransactionForFrontend)
      setTransactions(transformedTransactions)
      setBudgetOverview(overviewRes.data)
      setCategoryBreakdown(breakdownRes.breakdown)
    } catch (error: any) {
      console.error("Error loading budget data:", error)
      toast.error("Failed to load budget data: " + (error.response?.data?.message || error.message))
    } finally {
      setIsLoading(false)
    }
  }

  // Load goals from API
  const loadGoals = async () => {
    if (!user) return

    setIsLoadingGoals(true)
    try {
      const response = await goalsApi.getGoals({ limit: 50 })
      const transformedGoals = response.goals.map(transformGoalForFrontend)
      setGoals(transformedGoals)
    } catch (error: any) {
      console.error("Error loading goals:", error)
      toast.error("Failed to load goals: " + (error.response?.data?.message || error.message))
    } finally {
      setIsLoadingGoals(false)
    }
  }

  useEffect(() => {
    if (user) {
      loadBudgetData()
      loadGoals()
    }
  }, [user])

  const addExpense = async () => {
    if (!newExpense.amount || !newExpense.category || !newExpense.description) {
      toast.error("Please fill in all required fields")
      return
    }

    setIsSubmitting(true)
    try {
      await budgetApi.addTransaction({
        type: newExpense.type,
        amount: Number.parseFloat(newExpense.amount),
        category: newExpense.category,
        description: newExpense.description,
        date: new Date().toISOString(),
      })

      toast.success(`${newExpense.type === "income" ? "Income" : "Expense"} added successfully!`)

      // Reset form
      setNewExpense({
        amount: "",
        category: "",
        description: "",
        type: "expense",
      })

      // Reload data
      await loadBudgetData()
    } catch (error: any) {
      console.error("Error adding transaction:", error)
      toast.error("Failed to add transaction: " + (error.response?.data?.message || error.message))
    } finally {
      setIsSubmitting(false)
    }
  }

  const addGoal = async () => {
    if (!newGoal.title || !newGoal.targetAmount || !newGoal.deadline) {
      toast.error("Please fill in all required fields")
      return
    }

    setIsSubmittingGoal(true)
    try {
      await goalsApi.createGoal({
        title: newGoal.title,
        targetAmount: Number.parseFloat(newGoal.targetAmount),
        deadline: newGoal.deadline,
        category: newGoal.category || "Other",
        description: `Goal for ${newGoal.title}`,
        priority: "medium",
      })

      toast.success("Goal created successfully!")

      // Reset form
      setNewGoal({
        title: "",
        targetAmount: "",
        deadline: "",
        category: "",
      })

      // Reload goals
      await loadGoals()
    } catch (error: any) {
      console.error("Error creating goal:", error)
      toast.error("Failed to create goal: " + (error.response?.data?.message || error.message))
    } finally {
      setIsSubmittingGoal(false)
    }
  }

  // Show login prompt if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <Wallet className="h-12 w-12 text-primary mx-auto mb-4" />
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please login to access your budget tracker
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild>
              <Link href="/login?returnTo=/budget">
                Login to Continue
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Use API data if available, otherwise calculate from transactions
  const totalIncome =
    budgetOverview?.totalIncome ?? transactions.filter((e) => e.type === "income").reduce((sum, e) => sum + e.amount, 0)
  const totalExpenses =
    budgetOverview?.totalExpenses ??
    transactions.filter((e) => e.type === "expense").reduce((sum, e) => sum + e.amount, 0)
  const netBalance = budgetOverview?.netBalance ?? totalIncome - totalExpenses

  // Create category breakdown from transactions for chart
  const expensesByCategory = transactions
    .filter((e) => e.type === "expense")
    .reduce(
      (acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount
        return acc
      },
      {} as Record<string, number>,
    )

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="container mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Wallet className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Budget Tracker</h1>
          </div>
          <p className="text-muted-foreground">Track your income, expenses, and financial goals</p>
        </div>

        {/* Budget Overview */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Income</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">Loading...</span>
                </div>
              ) : (
                <>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    ₹{totalIncome.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <TrendingUp className="h-4 w-4" />
                    {budgetOverview?.period.periodName || "This month"}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">Loading...</span>
                </div>
              ) : (
                <>
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                    ₹{totalExpenses.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <TrendingDown className="h-4 w-4" />
                    {budgetOverview?.period.periodName || "This month"}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Net Balance</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-muted-foreground">Loading...</span>
                </div>
              ) : (
                <>
                  <div
                    className={`text-2xl font-bold ${
                      netBalance >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    ₹{netBalance.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    {netBalance >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    {budgetOverview?.balanceStatus || (netBalance >= 0 ? "Surplus" : "Deficit")}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="expenses" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="expenses" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Add Expense Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Add Transaction</CardTitle>
                  <CardDescription>Record your income and expenses</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type" className="text-foreground">
                        Type
                      </Label>
                      <Select
                        value={newExpense.type}
                        onValueChange={(value: "expense" | "income") =>
                          setNewExpense({ ...newExpense, type: value, category: "" })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="expense">Expense</SelectItem>
                          <SelectItem value="income">Income</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="amount" className="text-foreground">
                        Amount
                      </Label>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="₹0"
                        value={newExpense.amount}
                        onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category" className="text-foreground">
                      Category
                    </Label>
                    <Select
                      value={newExpense.category}
                      onValueChange={(value) => setNewExpense({ ...newExpense, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {(newExpense.type === "expense" ? expenseCategories : incomeCategories).map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-foreground">
                      Description
                    </Label>
                    <Input
                      id="description"
                      placeholder="What was this for?"
                      value={newExpense.description}
                      onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                    />
                  </div>

                  <Button onClick={addExpense} className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Add Transaction
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Transactions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Recent Transactions</CardTitle>
                  <CardDescription>Your latest income and expenses</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {isLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="text-sm text-muted-foreground">Loading transactions...</span>
                        </div>
                      </div>
                    ) : transactions.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <p>No transactions yet</p>
                        <p className="text-sm">Add your first transaction to get started!</p>
                      </div>
                    ) : (
                      transactions
                        .slice(-10)
                        .reverse()
                        .map((expense) => (
                          <div key={expense.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-sm text-foreground">{expense.description}</span>
                                <Badge
                                  variant={expense.type === "income" ? "default" : "secondary"}
                                  className={
                                    expense.type === "income"
                                      ? "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400"
                                      : "bg-gray-100 dark:bg-gray-900/20 text-gray-800 dark:text-gray-400"
                                  }
                                >
                                  {expense.category}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">{expense.date}</p>
                            </div>
                            <div
                              className={`font-semibold ${
                                expense.type === "income"
                                  ? "text-green-600 dark:text-green-400"
                                  : "text-red-600 dark:text-red-400"
                              }`}
                            >
                              {expense.type === "income" ? "+" : "-"}₹{expense.amount.toLocaleString()}
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="goals" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Add Goal Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Set Financial Goal</CardTitle>
                  <CardDescription>Create a savings target to work towards</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="goal-title" className="text-foreground">
                      Goal Title
                    </Label>
                    <Input
                      id="goal-title"
                      placeholder="e.g., Emergency Fund, New Phone"
                      value={newGoal.title}
                      onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="target-amount" className="text-foreground">
                        Target Amount
                      </Label>
                      <Input
                        id="target-amount"
                        type="number"
                        placeholder="₹0"
                        value={newGoal.targetAmount}
                        onChange={(e) => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="deadline" className="text-foreground">
                        Deadline
                      </Label>
                      <Input
                        id="deadline"
                        type="date"
                        value={newGoal.deadline}
                        onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="goal-category" className="text-foreground">
                      Category (Optional)
                    </Label>
                    <Select
                      value={newGoal.category}
                      onValueChange={(value) => setNewGoal({ ...newGoal, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {goalCategories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button onClick={addGoal} className="w-full" disabled={isSubmittingGoal}>
                    {isSubmittingGoal ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Target className="h-4 w-4 mr-2" />
                        Create Goal
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Goals List */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Your Goals</CardTitle>
                  <CardDescription>Track your progress towards financial targets</CardDescription>
                </CardHeader>
                <CardContent>
                  <GoalTracker goals={goals} setGoals={setGoals} onGoalsUpdate={loadGoals} isLoading={isLoadingGoals} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Expense Breakdown</CardTitle>
                  <CardDescription>See where your money goes</CardDescription>
                </CardHeader>
                <CardContent>
                  <ExpenseChart data={expensesByCategory} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Spending Insights</CardTitle>
                  <CardDescription>Analysis of your spending patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(expensesByCategory)
                      .sort(([, a], [, b]) => b - a)
                      .slice(0, 5)
                      .map(([category, amount]) => {
                        const percentage = (amount / totalExpenses) * 100
                        return (
                          <div key={category} className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-foreground">{category}</span>
                              <span className="text-foreground">
                                ₹{amount.toLocaleString()} ({percentage.toFixed(1)}%)
                              </span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        )
                      })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
