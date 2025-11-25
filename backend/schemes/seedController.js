import { SchemeModel } from "./SchemeModel.js";

// Controller to seed schemes via API endpoint
const seedSchemesController = async (req, res) => {
  try {
    const schemes = [
      {
        name: "Pradhan Mantri Jan Dhan Yojana (PMJDY)",
        description: "Aims for financial inclusion by giving every unbanked adult a basic bank account with no minimum balance, a free RuPay debit card (with Rs. 2 lakh accident cover), overdraft (up to Rs. 10,000), and financial literacy support.",
        latest_stats: {
          accounts: "54.97 crore",
          total_deposit: "Rs. 2,52,750 crore",
          women_accounts: "30.60 crore"
        },
        valid_link: "https://financialservices.gov.in/beta/en/schemes-overview",
        category: "financial-inclusion",
        department: "Ministry of Finance",
        tags: ["banking", "financial-inclusion", "debit-card", "overdraft"],
        eligibility_criteria: "Unbanked adults above 18 years",
        benefits: ["No minimum balance", "Free RuPay debit card", "Accident insurance", "Overdraft facility"]
      },
      {
        name: "Pradhan Mantri Suraksha Bima Yojana (PMSBY)",
        description: "One-year accident insurance for ages 18–70, renewable annually, Rs. 2 lakh cover for a premium of Rs. 20/year. Linked to bank accounts for easy auto-debit.",
        latest_stats: {
          enrolment: "50.15 crore"
        },
        valid_link: "https://financialservices.gov.in/beta/en/schemes-overview",
        category: "insurance",
        department: "Ministry of Finance",
        tags: ["insurance", "accident", "low-premium", "auto-debit"],
        eligibility_criteria: "Ages 18-70 years with bank account",
        benefits: ["Rs. 2 lakh accident cover", "Low premium Rs. 20/year", "Auto-debit facility"]
      },
      {
        name: "Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)",
        description: "Annual renewable life insurance for ages 18–50, Rs. 2 lakh cover for a premium of Rs. 436/year, enrollment and premium payment are auto-debited from bank accounts.",
        latest_stats: {
          enrolment: "23.12 crore"
        },
        valid_link: "https://financialservices.gov.in/beta/en/schemes-overview",
        category: "insurance",
        department: "Ministry of Finance",
        tags: ["life-insurance", "low-premium", "auto-debit"],
        eligibility_criteria: "Ages 18-50 years with bank account",
        benefits: ["Rs. 2 lakh life cover", "Premium Rs. 436/year", "Auto-debit facility"]
      },
      {
        name: "Atal Pension Yojana (APY)",
        description: "Retirement pension scheme for unorganized sector, provides guaranteed pension between Rs. 1000 to Rs. 5000/month based on contributions. Government guarantees shortfall if investment returns are inadequate.",
        latest_stats: {
          subscribers: "7.47 crore"
        },
        valid_link: "https://financialservices.gov.in/beta/en/schemes-overview",
        category: "pension",
        department: "Ministry of Finance",
        tags: ["pension", "retirement", "unorganized-sector", "guaranteed"],
        eligibility_criteria: "Ages 18-40 years, unorganized sector workers",
        benefits: ["Guaranteed pension Rs. 1000-5000/month", "Government guarantee", "Flexible contributions"]
      },
      {
        name: "Pradhan Mantri MUDRA Yojana (PMMY)",
        description: "Provides collateral-free loans to micro-enterprises through various categories: Shishu (up to Rs. 50,000), Kishore (Rs. 50,000–5 lakh), Tarun (Rs. 5–10 lakh), and Tarun Plus (up to Rs. 20 lakh for repeat borrowers).",
        latest_stats: {
          accounts_sanctioned: "52.07 crore",
          sanctioned_amount: "Rs. 33.19 lakh crore",
          disbursed_amount: "Rs. 32.40 lakh crore"
        },
        valid_link: "https://financialservices.gov.in/beta/en/schemes-overview",
        category: "loans",
        department: "Ministry of Finance",
        tags: ["micro-loans", "collateral-free", "entrepreneurship", "msme"],
        eligibility_criteria: "Micro-enterprises and small businesses",
        benefits: ["Collateral-free loans", "Multiple loan categories", "Easy documentation"]
      },
      {
        name: "Stand Up India Scheme (SUPI)",
        description: "Encourages entrepreneurship among SC/ST and women, providing loans between Rs. 10 lakh and Rs. 1 crore for eligible greenfield projects in manufacturing/services/trading sectors.",
        latest_stats: {
          accounts_sanctioned: "2.67 lakh",
          amount_sanctioned: "Rs. 60,504 crore",
          amount_disbursed: "Rs. 34,450 crore"
        },
        valid_link: "https://financialservices.gov.in/beta/en/schemes-overview",
        category: "entrepreneurship",
        department: "Ministry of Finance",
        tags: ["entrepreneurship", "sc-st", "women", "greenfield"],
        eligibility_criteria: "SC/ST and women entrepreneurs for greenfield projects",
        benefits: ["Loans Rs. 10 lakh to Rs. 1 crore", "Greenfield projects", "Special focus on marginalized groups"]
      },
      {
        name: "Prime Minister Dhan-Dhaanya Krishi Yojana (2025)",
        description: "Special support for 1.7 crore farmers across 100 low-productivity districts; covers technology, skilling, crop intensity, and convergence of existing schemes for agricultural/rural development.",
        valid_link: "https://cleartax.in/s/full-list-of-schemes-announced-in-budget-2025-by-finance-minister",
        category: "agriculture",
        department: "Ministry of Agriculture",
        tags: ["agriculture", "farmers", "technology", "skilling"],
        eligibility_criteria: "Farmers in 100 low-productivity districts",
        benefits: ["Technology support", "Skill development", "Crop intensity improvement"]
      },
      {
        name: "Rural Prosperity and Resilience Programme (2025)",
        description: "Multi-sectoral effort focusing on boosting rural infrastructure, employment, skill development, and reduction of migration via technology and investment.",
        valid_link: "https://cleartax.in/s/full-list-of-schemes-announced-in-budget-2025-by-finance-minister",
        category: "social-welfare",
        department: "Ministry of Rural Development",
        tags: ["rural-development", "infrastructure", "employment", "migration"],
        eligibility_criteria: "Rural communities and workers",
        benefits: ["Infrastructure development", "Employment generation", "Skill development"]
      },
      {
        name: "Mission for Aatmanirbharta in Pulses and Edible Oils (2025)",
        description: "Supports farmers growing pulses and edible oils, with procurement guarantees and specialized schemes for registered growers.",
        valid_link: "https://cleartax.in/s/full-list-of-schemes-announced-in-budget-2025-by-finance-minister",
        category: "agriculture",
        department: "Ministry of Agriculture",
        tags: ["pulses", "edible-oils", "procurement", "aatmanirbhar"],
        eligibility_criteria: "Farmers growing pulses and edible oils",
        benefits: ["Procurement guarantees", "Specialized support", "Price stability"]
      },
      {
        name: "SWAMIH Fund 2 (Affordable Housing)",
        description: "Special window for affordable and mid-income housing with Rs. 15,000 crore fund to complete housing units for middle-class families in stressed projects.",
        valid_link: "https://cleartax.in/s/full-list-of-schemes-announced-in-budget-2025-by-finance-minister",
        category: "housing",
        department: "Ministry of Housing and Urban Affairs",
        tags: ["housing", "affordable", "middle-class", "stressed-projects"],
        eligibility_criteria: "Middle-class families in stressed housing projects",
        benefits: ["Rs. 15,000 crore fund", "Completion of stalled projects", "Affordable housing"]
      },
      {
        name: "PM SVANidhi Scheme (2025 update)",
        description: "Enhanced for street vendors; easier access to loans and capacity building, UPI-linked credit cards up to Rs. 30,000, supporting micro-entrepreneurs.",
        valid_link: "https://cleartax.in/s/full-list-of-schemes-announced-in-budget-2025-by-finance-minister",
        category: "entrepreneurship",
        department: "Ministry of Housing and Urban Affairs",
        tags: ["street-vendors", "micro-loans", "upi", "capacity-building"],
        eligibility_criteria: "Street vendors and micro-entrepreneurs",
        benefits: ["Easy loan access", "UPI-linked credit cards", "Capacity building"]
      },
      {
        name: "Public Provident Fund (PPF)",
        description: "PPF is a long-term savings and tax-free investment scheme, with a maturity period of 15 years. Annual interest for 2025 is 7.10%. Minimum investment is ₹500/year, maximum ₹1.5 lakh/year.",
        valid_link: "https://www.policybazaar.com/investment-plans/government-schemes/",
        category: "savings",
        department: "Ministry of Finance",
        tags: ["savings", "tax-free", "long-term", "ppf"],
        interest_rate: 7.10,
        minimum_investment: 500,
        maximum_investment: 150000,
        eligibility_criteria: "Indian residents, 15-year maturity",
        benefits: ["Tax-free returns", "7.10% interest rate", "Long-term savings"]
      },
      {
        name: "Senior Citizens Savings Scheme (SCSS)",
        description: "Guaranteed returns program for people aged 60+, offering 8.20% interest in 2025. Lock-in period is 5 years. Maximum investment is ₹15 lakhs.",
        valid_link: "https://cleartax.in/s/post-office-saving-schemes",
        category: "savings",
        department: "Ministry of Finance",
        tags: ["senior-citizens", "guaranteed-returns", "post-office"],
        interest_rate: 8.20,
        maximum_investment: 1500000,
        eligibility_criteria: "Ages 60+ years",
        benefits: ["8.20% interest rate", "Guaranteed returns", "5-year lock-in"]
      },
      {
        name: "Sukanya Samriddhi Yojana (SSY)",
        description: "Savings scheme for the girl child with an interest rate of 8.20% in 2025. Account matures after 21 years from opening or on marriage after age 18. Minimum deposit is ₹250/year.",
        valid_link: "https://jioinsure.in/investment-plans/blog/government-schemes-to-invest-in-india-in-the-year-2025",
        category: "savings",
        department: "Ministry of Finance",
        tags: ["girl-child", "savings", "education", "marriage"],
        interest_rate: 8.20,
        minimum_investment: 250,
        eligibility_criteria: "Girl child below 10 years",
        benefits: ["8.20% interest rate", "21-year maturity", "Girl child welfare"]
      },
      {
        name: "Post Office Monthly Income Scheme (POMIS)",
        description: "Government-backed savings plan offering 7.40% annual interest for steady monthly income. Lock-in period of 5 years, minimum investment ₹1,000.",
        valid_link: "https://www.indiapost.gov.in/banking-services/saving",
        category: "savings",
        department: "Ministry of Communications",
        tags: ["monthly-income", "post-office", "steady-income"],
        interest_rate: 7.40,
        minimum_investment: 1000,
        eligibility_criteria: "Indian residents, 5-year lock-in",
        benefits: ["7.40% annual interest", "Monthly income", "Government-backed"]
      },
      {
        name: "Mahila Samman Savings Certificate (MSSC)",
        description: "Exclusive two-year savings scheme for women, operational till March 31, 2025. Offers 7.50% interest, minimum investment ₹1,000, maximum ₹2 lakh.",
        valid_link: "https://www.myscheme.gov.in/schemes/mssc",
        category: "savings",
        department: "Ministry of Finance",
        tags: ["women", "savings", "short-term"],
        interest_rate: 7.50,
        minimum_investment: 1000,
        maximum_investment: 200000,
        validity_period: {
          start_date: new Date(),
          end_date: new Date('2025-03-31')
        },
        eligibility_criteria: "Women only, 2-year scheme",
        benefits: ["7.50% interest rate", "Women exclusive", "Short-term savings"]
      },
      {
        name: "National Savings Recurring Deposit (RD)",
        description: "Flexible recurring deposit scheme available at post offices, current interest rate 6.70%. Suitable for monthly savings, minimum ₹100/month.",
        valid_link: "https://www.indiapost.gov.in/banking-services/saving",
        category: "savings",
        department: "Ministry of Communications",
        tags: ["recurring-deposit", "monthly-savings", "post-office"],
        interest_rate: 6.70,
        minimum_investment: 100,
        eligibility_criteria: "Indian residents, monthly deposits",
        benefits: ["6.70% interest rate", "Flexible monthly deposits", "Post office scheme"]
      },
      {
        name: "National Savings Certificate (NSC)",
        description: "Fixed income investment for 5 years, offers 7.70% interest, eligible for Section 80C tax benefit, no upper investment limit.",
        valid_link: "https://cleartax.in/s/post-office-saving-schemes",
        category: "savings",
        department: "Ministry of Communications",
        tags: ["fixed-income", "tax-benefit", "5-year"],
        interest_rate: 7.70,
        eligibility_criteria: "Indian residents, 5-year investment",
        benefits: ["7.70% interest rate", "Section 80C tax benefit", "No upper limit"]
      },
      {
        name: "Kisan Vikas Patra (KVP)",
        description: "Small savings instrument doubling investment in about 115 months, interest rate is 7.50%, minimum investment ₹1,000.",
        valid_link: "https://www.policybazaar.com/investment-plans/government-schemes/",
        category: "savings",
        department: "Ministry of Communications",
        tags: ["doubling-scheme", "small-savings", "post-office"],
        interest_rate: 7.50,
        minimum_investment: 1000,
        eligibility_criteria: "Indian residents, 115-month maturity",
        benefits: ["Doubles investment", "7.50% interest rate", "Small savings"]
      },
      {
        name: "National Pension Scheme (NPS)",
        description: "Market-linked pension scheme for retirement planning with flexible contributions and returns between 9%–15% in recent years.",
        valid_link: "https://fi.money/guides/investments/best-government-investment-schemes-in-india",
        category: "pension",
        department: "Ministry of Finance",
        tags: ["pension", "market-linked", "retirement", "flexible"],
        eligibility_criteria: "Ages 18-70 years, retirement planning",
        benefits: ["Market-linked returns", "Flexible contributions", "Tax benefits"]
      },
      {
        name: "Social Welfare and Worker Schemes",
        description: "Includes Pradhan Mantri Kisan Mandhan Yojana for farmers, social security for gig workers, and direct cash assistance for eligible groups.",
        valid_link: "https://eshram.gov.in/social-security-welfare-schemes",
        category: "social-welfare",
        department: "Ministry of Labour and Employment",
        tags: ["social-security", "gig-workers", "farmers", "cash-assistance"],
        eligibility_criteria: "Farmers, gig workers, and eligible groups",
        benefits: ["Social security", "Cash assistance", "Worker protection"]
      }
    ];

    // Clear existing schemes first
    await SchemeModel.deleteMany({});
    console.log("🗑️ Cleared existing schemes");

    // Insert schemes
    const createdSchemes = await SchemeModel.insertMany(schemes);
    console.log(`✅ Created ${createdSchemes.length} schemes`);

    return res.status(200).json({
      message: "Schemes seeded successfully",
      count: createdSchemes.length,
      schemes: createdSchemes.map(scheme => ({
        id: scheme._id,
        name: scheme.name,
        category: scheme.category
      }))
    });

  } catch (error) {
    console.error("❌ Error seeding schemes:", error);
    return res.status(500).json({ 
      message: "Error seeding schemes: " + error.message 
    });
  }
};

export { seedSchemesController };
