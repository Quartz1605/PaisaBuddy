"use client"

import type React from "react"
import { useState, useEffect } from "react"

import { useAuth } from "@/lib/auth-context"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Navbar } from "@/components/navbar"
import { PageWrapper } from "@/components/animations/PageTransition"
import { LoadingScreen } from "@/components/animations/LoadingSpinner"

interface ConditionalLayoutProps {
  children: React.ReactNode
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const { user, isLoading } = useAuth()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Prevent hydration mismatch by showing loading state on server and initial client render
  if (!isMounted || isLoading) {
    return <LoadingScreen message="Loading PaisaBuddy..." />
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <main className="w-full">
          <PageWrapper className="h-full">{children}</PageWrapper>
        </main>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-background flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col w-full">
          <Navbar />
          <main className="flex-1 w-full overflow-hidden">
            <PageWrapper className="h-full">{children}</PageWrapper>
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}
