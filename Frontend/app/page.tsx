"use client"

import { TrendingUp, BookOpen, Shield, Trophy, Wallet, Users, ArrowRight, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import Link from "next/link"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { AnimatedWrapper, StaggeredContainer, StaggeredItem } from "@/components/animations/AnimatedWrapper"
import { buttonHover, cardHover } from "@/lib/animations/variants"

export default function HomePage() {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && user) {
      router.push("/portfolio")
    }
  }, [user, isLoading, router])

  if (user) {
    return null // Will redirect to portfolio
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2 }}
        />
        <div className="container mx-auto text-center relative">
          <AnimatedWrapper animation="scaleIn" delay={0.2}>
            <Badge variant="secondary" className="mb-4">
              🚀 Now Live - Start Your Financial Journey
            </Badge>
          </AnimatedWrapper>

          <AnimatedWrapper animation="fadeInUp" delay={0.4}>
            <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              Master Your Money with <span className="text-primary">PaisaBuddy</span>
            </h1>
          </AnimatedWrapper>

          <AnimatedWrapper animation="fadeInUp" delay={0.6}>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty leading-relaxed">
              Learn investing, practice with virtual money, and protect yourself from fraud. Your journey to financial
              literacy starts here!
            </p>
          </AnimatedWrapper>

          <AnimatedWrapper animation="fadeInUp" delay={0.8}>
            <div className="flex gap-4 justify-center flex-wrap">
              <motion.div variants={buttonHover} initial="rest" whileHover="hover" whileTap="tap">
                <Button size="lg" className="group" asChild>
                  <Link href="/signup">
                    Start Learning Free
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
              </motion.div>
              <motion.div variants={buttonHover} initial="rest" whileHover="hover" whileTap="tap">
                <Button size="lg" variant="outline" asChild>
                  <Link href="/login">Login to Continue</Link>
                </Button>
              </motion.div>
            </div>
          </AnimatedWrapper>

          {/* Stats */}
          <StaggeredContainer
            className="flex justify-center gap-8 mt-12 text-sm text-muted-foreground"
            staggerDelay={0.15}
            childDelay={1.0}
          >
            <StaggeredItem>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>4.9/5 Rating</span>
              </div>
            </StaggeredItem>
            <StaggeredItem>
              <div>10,000+ Students</div>
            </StaggeredItem>
            <StaggeredItem>
              <div>100% Free</div>
            </StaggeredItem>
          </StaggeredContainer>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <AnimatedWrapper animation="fadeInUp">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Everything You Need to Learn Finance</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Comprehensive tools and gamified learning to make financial education engaging and practical
              </p>
            </div>
          </AnimatedWrapper>

          <StaggeredContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.1}>
            <StaggeredItem>
              <motion.div variants={cardHover} initial="rest" whileHover="hover" className="h-full">
                <Card className="h-full border-2 hover:border-primary/20 transition-colors duration-300">
                  <CardHeader>
                    <motion.div
                      className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </motion.div>
                    <CardTitle className="text-xl">Virtual Portfolio</CardTitle>
                    <CardDescription className="text-base leading-relaxed">
                      Practice investing with ₹1,00,000 virtual money. Trade stocks and mutual funds risk-free with real
                      market data.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            </StaggeredItem>

            <StaggeredItem>
              <motion.div variants={cardHover} initial="rest" whileHover="hover" className="h-full">
                <Card className="h-full border-2 hover:border-primary/20 transition-colors duration-300">
                  <CardHeader>
                    <motion.div
                      className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <BookOpen className="h-6 w-6 text-primary" />
                    </motion.div>
                    <CardTitle className="text-xl">Interactive Learning</CardTitle>
                    <CardDescription className="text-base leading-relaxed">
                      Master budgeting, SIPs, taxes, and credit scores through gamified lessons and interactive quizzes.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            </StaggeredItem>

            <StaggeredItem>
              <motion.div variants={cardHover} initial="rest" whileHover="hover" className="h-full">
                <Card className="h-full border-2 hover:border-primary/20 transition-colors duration-300">
                  <CardHeader>
                    <motion.div
                      className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Shield className="h-6 w-6 text-primary" />
                    </motion.div>
                    <CardTitle className="text-xl">Fraud Detection</CardTitle>
                    <CardDescription className="text-base leading-relaxed">
                      Learn to identify phishing SMS, UPI fraud, and fake investment schemes through realistic
                      scenarios.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            </StaggeredItem>

            <StaggeredItem>
              <motion.div variants={cardHover} initial="rest" whileHover="hover" className="h-full">
                <Card className="h-full border-2 hover:border-primary/20 transition-colors duration-300">
                  <CardHeader>
                    <motion.div
                      className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Trophy className="h-6 w-6 text-primary" />
                    </motion.div>
                    <CardTitle className="text-xl">Gamification</CardTitle>
                    <CardDescription className="text-base leading-relaxed">
                      Earn XP, unlock badges, and track your progress as you build comprehensive financial knowledge.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            </StaggeredItem>

            <StaggeredItem>
              <motion.div variants={cardHover} initial="rest" whileHover="hover" className="h-full">
                <Card className="h-full border-2 hover:border-primary/20 transition-colors duration-300">
                  <CardHeader>
                    <motion.div
                      className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Wallet className="h-6 w-6 text-primary" />
                    </motion.div>
                    <CardTitle className="text-xl">Budget Tracker</CardTitle>
                    <CardDescription className="text-base leading-relaxed">
                      Set financial goals, track expenses, and visualize spending patterns with beautiful charts.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            </StaggeredItem>

            <StaggeredItem>
              <motion.div variants={cardHover} initial="rest" whileHover="hover" className="h-full">
                <Card className="h-full border-2 hover:border-primary/20 transition-colors duration-300">
                  <CardHeader>
                    <motion.div
                      className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Users className="h-6 w-6 text-primary" />
                    </motion.div>
                    <CardTitle className="text-xl">Leaderboard</CardTitle>
                    <CardDescription className="text-base leading-relaxed">
                      Compete with friends and see who's the best virtual investor in your network.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            </StaggeredItem>
          </StaggeredContainer>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <AnimatedWrapper animation="scaleIn">
            <motion.div
              className="bg-gradient-to-r from-primary/10 via-primary/5 to-secondary/10 rounded-2xl p-12 text-center"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <motion.h3
                className="text-3xl font-bold mb-4"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                viewport={{ once: true }}
              >
                Ready to Start Your Financial Journey?
              </motion.h3>
              <motion.p
                className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                viewport={{ once: true }}
              >
                Join thousands of young Indians learning to manage money smartly and build wealth for the future.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                viewport={{ once: true }}
                variants={buttonHover}
                whileHover="hover"
                whileTap="tap"
              >
                <Button size="lg" className="group" asChild>
                  <Link href="/signup">
                    Get Started Now
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
              </motion.div>
            </motion.div>
          </AnimatedWrapper>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card py-12 px-4">
        <div className="container mx-auto">
          <AnimatedWrapper animation="fadeInUp">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <motion.div
                className="flex items-center gap-2"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
                  <Wallet className="h-6 w-6 text-primary" />
                </motion.div>
                <span className="font-semibold">PaisaBuddy</span>
              </motion.div>
              <p className="text-muted-foreground text-center">
                &copy; 2024 PaisaBuddy. Built for financial literacy and empowerment.
              </p>
            </div>
          </AnimatedWrapper>
        </div>
      </footer>
    </div>
  )
}
