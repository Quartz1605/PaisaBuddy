export interface FraudScenario {
  id: string
  type: "sms" | "upi" | "investment"
  difficulty: "Easy" | "Medium" | "Hard"
  correctAnswer: "fraud" | "safe"

  // SMS specific
  sender?: string
  content: string

  // UPI specific
  recipient?: string
  amount?: number
  upiId?: string
  note?: string

  // Investment specific
  title?: string
  returns?: string
  contact?: string

  explanation: string
  redFlags?: string[]
}

export const fraudScenarios: FraudScenario[] = [
  {
    id: "sms-1",
    type: "sms",
    difficulty: "Easy",
    correctAnswer: "fraud",
    sender: "SBI-BANK",
    content:
      "URGENT: Your account will be blocked in 2 hours. Click http://sbi-verify.com/urgent to verify your details immediately. Reply STOP to opt out.",
    explanation:
      "This is a classic phishing SMS. Banks never ask you to verify details through SMS links or threaten immediate account closure.",
    redFlags: [
      "Creates urgency with time pressure",
      "Suspicious URL (not official bank domain)",
      "Asks to verify details through link",
      "Threatens account closure",
    ],
  },
  {
    id: "sms-2",
    type: "sms",
    difficulty: "Easy",
    correctAnswer: "safe",
    sender: "HDFCBK",
    content:
      "Dear Customer, your account ending with 1234 has been debited with Rs.5000 on 15-Jan-2024. Available balance: Rs.45000. For queries call 18002586161.",
    explanation:
      "This is a legitimate transaction alert from HDFC Bank. It provides transaction details without asking for any personal information or action.",
    redFlags: [],
  },
  {
    id: "upi-1",
    type: "upi",
    difficulty: "Medium",
    correctAnswer: "fraud",
    recipient: "Customer Care",
    amount: 1,
    upiId: "refund@paytm",
    note: "Refund Processing Fee",
    content:
      "Pay ₹1 to process your pending refund of ₹5000. This is a mandatory processing fee required by RBI guidelines.",
    explanation:
      "This is a UPI fraud. Legitimate refunds never require you to pay a processing fee. The UPI ID also looks suspicious.",
    redFlags: [
      "Asking for money to process a refund",
      "Suspicious UPI ID format",
      "False claim about RBI guidelines",
      "Too good to be true (₹1 for ₹5000 refund)",
    ],
  },
  {
    id: "upi-2",
    type: "upi",
    difficulty: "Easy",
    correctAnswer: "safe",
    recipient: "Swiggy",
    amount: 350,
    upiId: "swiggy@paytm",
    note: "Food Order #SW123456",
    content: "Payment for your food order from McDonald's. Order ID: SW123456. Estimated delivery: 30 minutes.",
    explanation:
      "This is a legitimate UPI payment to Swiggy for a food order. The UPI ID, amount, and context all make sense.",
    redFlags: [],
  },
  {
    id: "investment-1",
    type: "investment",
    difficulty: "Hard",
    correctAnswer: "fraud",
    title: "GUARANTEED 50% RETURNS IN 30 DAYS!",
    returns: "Minimum Investment: ₹10,000",
    content:
      "Join our exclusive WhatsApp group for stock tips that guarantee 50% returns in just 30 days! Our expert team has helped 10,000+ investors become crorepatis. Limited time offer - only 100 spots left!",
    contact: "WhatsApp: +91-9876543210",
    explanation:
      "This is a classic investment fraud. No legitimate investment can guarantee such high returns in such a short time. The use of WhatsApp and urgency tactics are major red flags.",
    redFlags: [
      "Guarantees unrealistic returns (50% in 30 days)",
      "Uses urgency tactics (limited spots)",
      "Operates through WhatsApp (unregulated)",
      "Makes exaggerated claims (10,000+ crorepatis)",
      "No mention of risks or regulations",
    ],
  },
  {
    id: "investment-2",
    type: "investment",
    difficulty: "Medium",
    correctAnswer: "safe",
    title: "SIP in Mutual Funds",
    returns: "Expected Returns: 10-12% annually*",
    content:
      "Start your SIP journey with our diversified equity mutual funds. Invest as low as ₹500 per month. *Past performance doesn't guarantee future returns. Mutual fund investments are subject to market risks.",
    contact: "Visit: www.hdfcmf.com | Call: 1800-123-4567",
    explanation:
      "This is a legitimate mutual fund advertisement. It mentions realistic returns, includes risk disclaimers, and provides official contact information.",
    redFlags: [],
  },
  {
    id: "sms-3",
    type: "sms",
    difficulty: "Hard",
    correctAnswer: "fraud",
    sender: "AMAZON",
    content:
      "Congratulations! You've won ₹50,000 Amazon voucher in our anniversary celebration. To claim, pay ₹99 processing fee to amazon.pay@oksbi. Valid till midnight today!",
    explanation:
      "This is a sophisticated fraud that mimics Amazon. Real companies never ask winners to pay processing fees, and the UPI ID format is suspicious.",
    redFlags: [
      "Unexpected prize/lottery win",
      "Asks for processing fee payment",
      "Creates urgency (valid till midnight)",
      "Suspicious UPI ID format",
      "Too good to be true offer",
    ],
  },
  {
    id: "upi-3",
    type: "upi",
    difficulty: "Hard",
    correctAnswer: "fraud",
    recipient: "Electricity Board",
    amount: 2500,
    upiId: "electricity@paytm",
    note: "Electricity Bill Payment",
    content:
      "Your electricity connection will be disconnected in 2 hours due to non-payment. Pay immediately to avoid disconnection.",
    explanation:
      "This appears legitimate but has red flags. Real utility payments don't create such urgent deadlines, and the UPI ID format is suspicious for a government entity.",
    redFlags: [
      "Creates extreme urgency (2 hours)",
      "Suspicious UPI ID for government entity",
      "Unusual payment pressure tactics",
      "No bill details or consumer number provided",
    ],
  },
]
