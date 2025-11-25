"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import {
  MessageCircle,
  X,
  Send,
  Lightbulb,
  TrendingUp,
  GraduationCap,
  Target,
  Bot,
  User,
  RefreshCw,
} from "lucide-react"
import { useChatSession } from "@/hooks/use-chat-session"
import { useAuth } from "@/lib/auth-context"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"
import { buttonHover, staggerContainer, staggerItem } from "@/lib/animations/variants"
import { useRouter } from "next/navigation"

const starterQuestions = [
  {
    icon: TrendingUp,
    text: "What are some good investment strategies for beginners?",
    description: "Get personalized financial analysis",
    category: "investment",
  },
  {
    icon: Target,
    text: "How can I create a monthly budget?",
    description: "Learn about budgeting strategies",
    category: "budget",
  },
  {
    icon: GraduationCap,
    text: "What financial goals should I set?",
    description: "Discover goal-setting strategies",
    category: "goals",
  },
  {
    icon: Lightbulb,
    text: "How can I save money effectively?",
    description: "Get saving tips and recommendations",
    category: "savings",
  },
]

// Function to format message content with proper styling
const formatMessageContent = (content: string) => {
  if (!content) return content

  // Split content into lines
  const lines = content.split("\n")
  const formattedElements: React.ReactNode[] = []

  lines.forEach((line, index) => {
    const trimmedLine = line.trim()

    if (!trimmedLine) {
      // Empty line - add spacing
      formattedElements.push(<br key={`br-${index}`} />)
      return
    }

    // Check for numbered list items (1., 2., etc.) with flexible spacing
    const numberedMatch = trimmedLine.match(/^(\d+\.)\s+(.*)$/)
    if (numberedMatch) {
      const [, number, text] = numberedMatch
      formattedElements.push(
        <div key={index} className="flex gap-2 mb-2">
          <span className="font-semibold min-w-[1.5rem]">{number}</span>
          <span>{formatInlineText(text)}</span>
        </div>,
      )
      return
    }

    // Check for bullet points (-, *, •) with flexible spacing
    const bulletMatch = trimmedLine.match(/^[-*•]\s+(.*)$/)
    if (bulletMatch) {
      const [, text] = bulletMatch
      formattedElements.push(
        <div key={index} className="flex gap-2 mb-2">
          <span className="text-accent-foreground min-w-[1rem]">•</span>
          <span>{formatInlineText(text)}</span>
        </div>,
      )
      return
    }

    // Regular text
    formattedElements.push(
      <div key={index} className="mb-1">
        {formatInlineText(trimmedLine)}
      </div>,
    )
  })

  return <>{formattedElements}</>
}

// Function to format inline text (bold, etc.)
const formatInlineText = (text: string) => {
  if (!text) return text

  // Handle **bold** formatting
  const parts = text.split(/\*\*(.*?)\*\*/g)
  const formatted: React.ReactNode[] = []

  parts.forEach((part, index) => {
    if (index % 2 === 0) {
      // Regular text
      formatted.push(part)
    } else {
      // Bold text
      formatted.push(
        <strong key={index} className="font-semibold">
          {part}
        </strong>,
      )
    }
  })

  return <>{formatted}</>
}

export function FloatingChatbot() {
  const { user } = useAuth()
  const { messages, sessionId, isLoading, isTyping, sendMessage, createNewSession, error } = useChatSession()
  const router = useRouter()

  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus()
  }, [isOpen])

  // Show error toast when error occurs
  useEffect(() => {
    if (error) {
      toast.error(error)
    }
  }, [error])

  const handleSuggestionClick = async (question: { text: string; category: string }) => {
    if (!question.text.trim()) return

    if (!user) {
      toast.error("Please login to use the chatbot")
      return
    }

    setInputValue("")
    await sendMessage(question.text, question.category)
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    if (!user) {
      toast.error("Please login to use the chatbot")
      return
    }

    const message = inputValue
    setInputValue("")
    await sendMessage(message, "general")
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const hasUserSentMessage = messages.some((msg) => msg.isUser)

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="chat-fab"
            className="fixed bottom-6 right-6 z-50"
            initial={{ scale: 0, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 10 }}
            transition={{ duration: 0.25 }}
            variants={buttonHover}
            whileHover="hover"
            whileTap="tap"
          >
            <button
              onClick={() => setIsOpen(true)}
              className="h-14 w-28 px-5 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 bg-primary text-primary-foreground border border-border group"
            >
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Chat</span>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chatbot Modal - Fixed centering and positioning */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-modal"
            className="fixed inset-0 flex items-center justify-center p-4 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <motion.div
              className="w-full max-w-4xl h-[85vh] max-h-[600px] shadow-2xl flex flex-col bg-card text-card-foreground rounded-xl border border-border backdrop-blur-xl overflow-hidden"
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.98, y: 10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-border bg-muted/50">
                <div className="flex items-center gap-3">
                  <motion.div
                    className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-md"
                    whileHover={{ rotate: 10 }}
                  >
                    <Bot className="h-5 w-5 text-primary-foreground" />
                  </motion.div>
                  <div>
                    <h3 className="font-bold text-lg">PaisaBuddy AI</h3>
                    <p className="text-xs text-muted-foreground">
                      {sessionId ? `Session: ${sessionId.substring(0, 8)}...` : "Your Financial Assistant"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {sessionId && (
                    <motion.button
                      onClick={createNewSession}
                      className="h-8 w-8 flex items-center justify-center hover:bg-muted rounded-full transition-colors text-muted-foreground"
                      title="Start new conversation"
                      whileHover={{ rotate: 90 }}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </motion.button>
                  )}
                  <motion.button
                    onClick={() => setIsOpen(false)}
                    className="h-8 w-8 flex items-center justify-center hover:bg-muted rounded-full transition-colors text-muted-foreground"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <X className="h-4 w-4" />
                  </motion.button>
                </div>
              </div>

              {/* Starter Questions - Only if user hasn't sent a message */}
              {!hasUserSentMessage && (
                <div className="p-4 border-b border-border bg-muted/30">
                  <motion.div
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                  >
                    {starterQuestions.map((q, index) => (
                      <motion.button
                        key={index}
                        onClick={() => handleSuggestionClick(q)}
                        disabled={!user || isTyping || isLoading}
                        className="p-3 flex flex-col items-start gap-2 rounded-xl border border-accent/50 hover:border-accent/100 hover:shadow-[0_0_12px_var(--color-accent)] transition-all duration-200 text-left disabled:opacity-50 disabled:cursor-not-allowed"
                        variants={staggerItem}
                        whileHover={{ y: -2, scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="flex items-center gap-2 w-full">
                          <motion.div
                            className="p-1.5 rounded-lg bg-accent/20 transition-colors"
                            whileHover={{ rotate: 8, scale: 1.05 }}
                          >
                            <q.icon className="h-4 w-4 text-accent" />
                          </motion.div>
                          <span className="text-sm font-medium line-clamp-2">{q.text}</span>
                        </div>
                        <span className="text-xs text-muted-foreground line-clamp-1">{q.description}</span>
                      </motion.button>
                    ))}
                  </motion.div>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-hidden">
                <motion.div
                  className="h-full overflow-y-auto p-4 space-y-4"
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                >
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      className={`flex ${message.isUser ? "justify-end" : "justify-start"} gap-2`}
                      variants={staggerItem}
                    >
                      {!message.isUser && (
                        <motion.div
                          className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-1"
                          whileHover={{ scale: 1.1 }}
                        >
                          <Bot className="h-4 w-4 text-primary-foreground" />
                        </motion.div>
                      )}

                      <motion.div
                        className={`max-w-[85%] min-w-[10%] rounded-lg px-4 py-3 shadow-sm ${
                          message.isUser
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground border border-border"
                        }`}
                        whileHover={{ scale: 1.01 }}
                      >
                        <div className="text-sm leading-relaxed">{formatMessageContent(message.content)}</div>
                        <p className={`text-xs mt-1.5 ${message.isUser ? "opacity-80" : "text-muted-foreground"}`}>
                          {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </motion.div>

                      {message.isUser && (
                        <motion.div
                          className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-1"
                          whileHover={{ scale: 1.1 }}
                        >
                          <User className="h-4 w-4 text-muted-foreground" />
                        </motion.div>
                      )}
                    </motion.div>
                  ))}

                  {/* Typing Indicator */}
                  {isTyping && (
                    <motion.div className="flex justify-start gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <Bot className="h-4 w-4 text-primary-foreground" />
                      </div>
                      <div className="bg-muted rounded-lg px-4 py-2.5 border border-border">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                          <div
                            className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                            style={{ animationDelay: "0.1s" }}
                          ></div>
                          <div
                            className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                            style={{ animationDelay: "0.2s" }}
                          ></div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div ref={messagesEndRef} />
                </motion.div>
              </div>

              {/* Input */}
              <div className="p-4 border-t border-border bg-muted/30">
                {!user ? (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground mb-2">Please login to use the chatbot</p>
                    <motion.a
                      href="/login"
                      className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:opacity-90 transition-all"
                      variants={buttonHover}
                      initial="rest"
                      whileHover="hover"
                      whileTap="tap"
                    >
                      Login
                    </motion.a>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      ref={inputRef}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder={isLoading ? "Loading..." : "Ask me about finances..."}
                      disabled={isLoading || isTyping}
                      className="flex-1 rounded-lg bg-input border border-border focus:ring-2 focus:ring-ring px-4 py-2.5 text-sm placeholder-muted-foreground text-foreground outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <motion.button
                      onClick={handleSendMessage}
                      disabled={!inputValue.trim() || isTyping || isLoading}
                      className="h-10 w-10 rounded-lg bg-primary text-primary-foreground shadow-lg hover:opacity-90 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                      variants={buttonHover}
                      initial="rest"
                      whileHover="hover"
                      whileTap="tap"
                    >
                      <Send className="h-4 w-4" />
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
