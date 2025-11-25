"use client"

import { useState, useEffect, useCallback } from 'react'
import { chatApi, type ChatMessage, type ChatSession } from '@/lib/api'
import { toast } from 'sonner'

export interface Message {
  id: string
  content: string
  isUser: boolean
  timestamp: Date
}

interface UseChatSessionReturn {
  messages: Message[]
  sessionId: string | null
  isLoading: boolean
  isTyping: boolean
  sendMessage: (message: string, category?: string) => Promise<void>
  loadChatHistory: (sessionId: string) => Promise<void>
  createNewSession: () => void
  clearSession: () => void
  error: string | null
}

const CHAT_SESSION_KEY = 'paisabuddy_chat_session'

export function useChatSession(): UseChatSessionReturn {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      content: "Hi! I'm your PaisaBuddy AI assistant. How can I help you with your finances today?",
      isUser: false,
      timestamp: new Date(),
    },
  ])
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load session from localStorage on mount
  useEffect(() => {
    const savedSessionId = localStorage.getItem(CHAT_SESSION_KEY)
    if (savedSessionId) {
      setSessionId(savedSessionId)
      // Load history directly here to avoid circular dependency
      ;(async () => {
        try {
          setIsLoading(true)
          setError(null)
          
          const response = await chatApi.getChatHistory(savedSessionId)
          if (response.success && response.session) {
            const backendMessages = response.session.messages || []
            const transformedMessages = backendMessages.map((msg: ChatMessage) => ({
              id: msg._id,
              content: msg.content,
              isUser: msg.role === 'user',
              timestamp: new Date(msg.timestamp),
            }))
            
            if (transformedMessages.length === 0) {
              setMessages([
                {
                  id: "welcome",
                  content: "Hi! I'm your PaisaBuddy AI assistant. How can I help you with your finances today?",
                  isUser: false,
                  timestamp: new Date(),
                },
              ])
            } else {
              setMessages(transformedMessages)
            }
          }
        } catch (err: any) {
          console.error('Failed to load chat history:', err)
          if (err.response?.status === 404) {
            // Session not found, start fresh
            setSessionId(null)
            localStorage.removeItem(CHAT_SESSION_KEY)
          }
        } finally {
          setIsLoading(false)
        }
      })()
    }
  }, [])

  // Save session ID to localStorage whenever it changes
  useEffect(() => {
    if (sessionId) {
      localStorage.setItem(CHAT_SESSION_KEY, sessionId)
    } else {
      localStorage.removeItem(CHAT_SESSION_KEY)
    }
  }, [sessionId])

  // Transform backend message to frontend format
  const transformMessage = useCallback((msg: ChatMessage): Message => ({
    id: msg._id,
    content: msg.content,
    isUser: msg.role === 'user',
    timestamp: new Date(msg.timestamp),
  }), [])

  // Load chat history from backend
  const loadChatHistory = useCallback(async (sessionId: string) => {
    try {
      setIsLoading(true)
      setError(null)
      
      const response = await chatApi.getChatHistory(sessionId)
      if (response.success && response.session) {
        const backendMessages = response.session.messages || []
        const transformedMessages = backendMessages.map(transformMessage)
        
        // Add welcome message if no messages exist
        if (transformedMessages.length === 0) {
          setMessages([
            {
              id: "welcome",
              content: "Hi! I'm your PaisaBuddy AI assistant. How can I help you with your finances today?",
              isUser: false,
              timestamp: new Date(),
            },
          ])
        } else {
          setMessages(transformedMessages)
        }
      }
    } catch (err: any) {
      console.error('Failed to load chat history:', err)
      setError('Failed to load chat history')
      
      // If session not found, reset session
      if (err.response?.status === 404) {
        setSessionId(null)
        setMessages([
          {
            id: "welcome",
            content: "Hi! I'm your PaisaBuddy AI assistant. How can I help you with your finances today?",
            isUser: false,
            timestamp: new Date(),
          },
        ])
        localStorage.removeItem(CHAT_SESSION_KEY)
      }
    } finally {
      setIsLoading(false)
    }
  }, [transformMessage])

  // Send message to backend
  const sendMessage = useCallback(async (message: string, category: string = 'general') => {
    if (!message.trim()) return

    try {
      setError(null)
      
      // Add user message immediately to UI
      const userMessage: Message = {
        id: `user_${Date.now()}`,
        content: message,
        isUser: true,
        timestamp: new Date(),
      }
      
      setMessages(prev => [...prev, userMessage])
      setIsTyping(true)

      // Send to backend
      const response = await chatApi.sendMessage({
        message,
        sessionId: sessionId || undefined,
        category: category as any
      })

      if (response.success) {
        // Update session ID if this is the first message
        if (!sessionId && response.sessionId) {
          setSessionId(response.sessionId)
        }

        // Clean and format the AI response
        let aiContent = response.response || '';
        
        // Additional client-side cleaning if needed
        aiContent = aiContent.toString().trim();
        
        // Remove any JSON artifacts that might have slipped through
        if (aiContent.startsWith('{') || aiContent.startsWith('[')) {
          try {
            const parsed = JSON.parse(aiContent);
            // If it's a JSON object, try to extract meaningful text
            if (parsed.text) aiContent = parsed.text;
            else if (parsed.content) aiContent = parsed.content;
            else if (parsed.message) aiContent = parsed.message;
            else aiContent = 'Sorry, I had trouble formatting my response. Please try again.';
          } catch {
            // If JSON parsing fails, use the original content
            aiContent = aiContent.replace(/^[{\[].*?[}\]]\s*/, '');
          }
        }

        // Add AI response
        const aiMessage: Message = {
          id: `ai_${Date.now()}`,
          content: aiContent,
          isUser: false,
          timestamp: new Date(),
        }

        setMessages(prev => [...prev, aiMessage])
      } else {
        throw new Error(response.error || 'Failed to send message')
      }
    } catch (err: any) {
      console.error('Failed to send message:', err)
      setError(err.response?.data?.message || 'Failed to send message')
      toast.error('Failed to send message. Please try again.')
      
      // Remove the user message that failed to send
      setMessages(prev => prev.filter(msg => msg.id !== `user_${Date.now()}`))
    } finally {
      setIsTyping(false)
    }
  }, [sessionId])

  // Create new session
  const createNewSession = useCallback(() => {
    setSessionId(null)
    setMessages([
      {
        id: "welcome",
        content: "Hi! I'm your PaisaBuddy AI assistant. How can I help you with your finances today?",
        isUser: false,
        timestamp: new Date(),
      },
    ])
    setError(null)
    localStorage.removeItem(CHAT_SESSION_KEY)
  }, [])

  // Clear current session
  const clearSession = useCallback(() => {
    createNewSession()
  }, [createNewSession])

  return {
    messages,
    sessionId,
    isLoading,
    isTyping,
    sendMessage,
    loadChatHistory,
    createNewSession,
    clearSession,
    error
  }
}
