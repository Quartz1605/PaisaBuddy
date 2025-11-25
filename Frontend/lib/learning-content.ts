export interface Lesson {
  title: string
  type: "lesson" | "content"
  content: string
  keyPoints?: string[]
}

export interface QuizQuestion {
  question: string
  options: string[]
  correctAnswer: string
  explanation?: string
}

export interface LearningModule {
  title: string
  description: string
  xpReward: number
  lessons: Lesson[]
  quiz: QuizQuestion[]
}

export const learningContent: Record<string, LearningModule> = {
  budgeting: {
    title: "Budgeting Basics",
    description: "Master the 50-30-20 rule and create your first budget",
    xpReward: 100,
    lessons: [
      {
        title: "What is Budgeting?",
        type: "lesson",
        content: `Budgeting is the process of creating a plan for how you'll spend your money. It helps you ensure that you have enough money for the things you need and want while also saving for the future.

A budget is essentially a roadmap for your money. It tells your money where to go instead of wondering where it went. When you budget, you're taking control of your financial future.

The key to successful budgeting is to make it realistic and sustainable. Your budget should reflect your actual income and expenses, not what you think they should be.`,
        keyPoints: [
          "Budgeting helps you control your spending",
          "It ensures you save money for future goals",
          "A realistic budget is more likely to be followed",
          "Budgeting reduces financial stress",
        ],
      },
      {
        title: "The 50-30-20 Rule",
        type: "lesson",
        content: `The 50-30-20 rule is a simple budgeting framework that divides your after-tax income into three categories:

50% for Needs: These are essential expenses you can't avoid, like rent, groceries, utilities, minimum debt payments, and transportation.

30% for Wants: These are things you enjoy but could live without, like dining out, entertainment, hobbies, and shopping for non-essential items.

20% for Savings and Debt Repayment: This includes emergency fund contributions, retirement savings, extra debt payments, and other financial goals.

This rule provides a balanced approach to spending and saving, ensuring you cover your essentials while still enjoying life and building wealth.`,
        keyPoints: [
          "50% for essential needs and expenses",
          "30% for wants and entertainment",
          "20% for savings and debt repayment",
          "Adjust percentages based on your situation",
        ],
      },
    ],
    quiz: [
      {
        question: "According to the 50-30-20 rule, what percentage of your income should go to savings?",
        options: ["10%", "20%", "30%", "50%"],
        correctAnswer: "20%",
        explanation: "The 50-30-20 rule allocates 20% of after-tax income to savings and debt repayment.",
      },
      {
        question: "Which of these is considered a 'need' in the 50-30-20 rule?",
        options: ["Netflix subscription", "Rent payment", "Dining out", "New clothes"],
        correctAnswer: "Rent payment",
        explanation: "Rent is an essential expense you cannot avoid, making it a 'need'.",
      },
      {
        question: "What is the main benefit of budgeting?",
        options: ["Making more money", "Controlling your spending", "Avoiding all expenses", "Getting rich quickly"],
        correctAnswer: "Controlling your spending",
        explanation:
          "Budgeting helps you take control of your spending and ensures your money goes toward your priorities.",
      },
    ],
  },
  sip: {
    title: "SIP Investing",
    description: "Learn about Systematic Investment Plans and compound growth",
    xpReward: 150,
    lessons: [
      {
        title: "What is SIP?",
        type: "lesson",
        content: `A Systematic Investment Plan (SIP) is a method of investing in mutual funds where you invest a fixed amount regularly (monthly, quarterly, etc.) instead of investing a lump sum.

SIP works on the principle of rupee cost averaging. When markets are high, you buy fewer units, and when markets are low, you buy more units. Over time, this averages out your purchase cost.

SIPs are perfect for beginners because they require discipline rather than market timing skills. You don't need to worry about when to invest - you just invest regularly regardless of market conditions.`,
        keyPoints: [
          "Invest fixed amounts regularly",
          "Benefits from rupee cost averaging",
          "No need to time the market",
          "Builds investment discipline",
        ],
      },
      {
        title: "Power of Compounding",
        type: "lesson",
        content: `Compounding is often called the eighth wonder of the world. It's the process where your investment earnings generate their own earnings over time.

For example, if you invest ₹1,000 monthly in a SIP that gives 12% annual returns:
- After 5 years: ₹8.17 lakhs
- After 10 years: ₹23.23 lakhs  
- After 15 years: ₹50.02 lakhs

The key is to start early and stay invested for the long term. Even small amounts invested regularly can grow into substantial wealth over time.`,
        keyPoints: [
          "Earnings generate more earnings over time",
          "Starting early maximizes compounding benefits",
          "Regular investments compound faster",
          "Time is more important than timing",
        ],
      },
    ],
    quiz: [
      {
        question: "What is the main advantage of SIP over lump sum investment?",
        options: ["Higher returns", "Rupee cost averaging", "No risk", "Guaranteed profits"],
        correctAnswer: "Rupee cost averaging",
        explanation: "SIP provides rupee cost averaging, which helps reduce the impact of market volatility.",
      },
      {
        question: "When should you start investing in SIP?",
        options: ["When markets are low", "When markets are high", "As early as possible", "After retirement"],
        correctAnswer: "As early as possible",
        explanation: "Starting early maximizes the power of compounding, regardless of market conditions.",
      },
    ],
  },
  upi: {
    title: "UPI & Digital Payments",
    description: "Safe digital payment practices and UPI security",
    xpReward: 100,
    lessons: [
      {
        title: "Understanding UPI",
        type: "lesson",
        content: `Unified Payments Interface (UPI) is a real-time payment system that allows you to transfer money between bank accounts instantly using your smartphone.

UPI has revolutionized digital payments in India by making them simple, fast, and secure. You can send money using just a phone number, UPI ID, or by scanning a QR code.

Popular UPI apps include Google Pay, PhonePe, Paytm, BHIM, and many bank-specific apps. All these apps are interoperable, meaning you can send money from any UPI app to any other UPI app.`,
        keyPoints: [
          "Instant money transfers 24/7",
          "Works with phone numbers or UPI IDs",
          "All UPI apps are interoperable",
          "Regulated by RBI for security",
        ],
      },
      {
        title: "UPI Security Best Practices",
        type: "lesson",
        content: `While UPI is secure, you need to follow best practices to protect yourself:

1. Never share your UPI PIN with anyone
2. Always verify the recipient before sending money
3. Don't click on suspicious links asking for UPI details
4. Use only official UPI apps from trusted sources
5. Enable app lock and phone lock for additional security
6. Regularly check your bank statements for unauthorized transactions

Remember: UPI transactions are irreversible, so always double-check before confirming any payment.`,
        keyPoints: [
          "Never share your UPI PIN",
          "Verify recipients before sending money",
          "Use official apps only",
          "Enable additional security features",
        ],
      },
    ],
    quiz: [
      {
        question: "What should you never share with anyone?",
        options: ["UPI ID", "Phone number", "UPI PIN", "Bank name"],
        correctAnswer: "UPI PIN",
        explanation: "Your UPI PIN is like your ATM PIN and should never be shared with anyone.",
      },
      {
        question: "Are UPI transactions reversible?",
        options: ["Yes, always", "No, they are irreversible", "Only within 24 hours", "Only for large amounts"],
        correctAnswer: "No, they are irreversible",
        explanation:
          "UPI transactions are irreversible, which is why you should always verify the recipient before sending money.",
      },
    ],
  },
}
