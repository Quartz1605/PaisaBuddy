"use client"

import { useState, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import {
  BookOpen,
  PiggyBank,
  LogOut,
  TrendingUp,
  Wallet,
  GraduationCap,
  AlertTriangle,
  Brain,
  Newspaper,
  MessageSquare,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { buttonHover } from "@/lib/animations/variants"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getUser, logout } from "@/lib/auth"

const data = {
  navMain: [
    {
      title: "Portfolio",
      url: "/portfolio",
      icon: TrendingUp,
    },
    {
      title: "Budget Tracker",
      url: "/budget",
      icon: Wallet,
    },
    {
      title: "AI Insights",
      url: "/ai-insights",
      icon: Brain,
    },
    {
      title: "Daily Finance News",
      url: "/news",
      icon: Newspaper,
    },
    {
      title: "Community Forum",
      url: "/forum",
      icon: MessageSquare,
    },
  ],
  navLearning: [
    {
      title: "Learning Center",
      url: "/learn",
      icon: GraduationCap,
    },
    {
      title: "Take Quiz",
      url: "/quiz",
      icon: BookOpen,
    },
    {
      title: "Fraud Detection",
      url: "/fraud-quiz",
      icon: AlertTriangle,
    },
  ],
}

export function AppSidebar() {
  const [user, setUser] = useState<any>(null)
  const router = useRouter()
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    const currentUser = getUser()
    setUser(currentUser)
  }, [])

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <motion.div
      initial={{ x: -300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <motion.div
                  className="flex items-center"
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    whileHover={{ rotate: 360, scale: 1.1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <PiggyBank className="h-4 w-4" />
                  </motion.div>
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        className="text-lg font-bold"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                      >
                        PaisaBuddy
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <SidebarGroup>
              <AnimatePresence>
                {!collapsed && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <SidebarGroupLabel>Main</SidebarGroupLabel>
                  </motion.div>
                )}
              </AnimatePresence>
              <SidebarGroupContent>
                <SidebarMenu>
                  {data.navMain.map((item, index) => (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.3 + index * 0.1 }}
                    >
                      <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === item.url} className="w-full">
                          <motion.a
                            href={item.url}
                            whileHover={{
                              x: 4,
                              backgroundColor: "var(--sidebar-accent)",
                              color: "var(--sidebar-text-hover)" // <-- Ensure text contrasts
                            }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-center gap-3 px-3 py-2 rounded-md transition-colors"
                          >
                            <motion.div
                              whileHover={{ scale: 1.1, rotate: 5 }}
                              transition={{ duration: 0.2 }}
                            >
                              <item.icon className="h-4 w-4" />
                            </motion.div>
                            <AnimatePresence>
                              {!collapsed && (
                                <motion.span
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -10 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  {item.title}
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </motion.a>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </motion.div>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            <SidebarGroup>
              <AnimatePresence>
                {!collapsed && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <SidebarGroupLabel>Learning</SidebarGroupLabel>
                  </motion.div>
                )}
              </AnimatePresence>
              <SidebarGroupContent>
                <SidebarMenu>
                  {data.navLearning.map((item, index) => (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.6 + index * 0.1 }}
                    >
                      <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={pathname === item.url} className="w-full">
                          <motion.a
                            href={item.url}
                            whileHover={{ x: 4, backgroundColor: "var(--sidebar-accent)", color: "var(--sidebar-text-hover)" }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-center gap-3 px-3 py-2 rounded-md transition-colors"
                          >
                            <motion.div
                              whileHover={{ scale: 1.1, rotate: 5 }}
                              transition={{ duration: 0.2 }}
                            >
                              <item.icon className="h-4 w-4" />
                            </motion.div>
                            <AnimatePresence>
                              {!collapsed && (
                                <motion.span
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -10 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  {item.title}
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </motion.a>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </motion.div>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </motion.div>
        </SidebarContent>

        <SidebarFooter>
          <AnimatePresence>
            {user && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3, delay: 0.8 }}
              >
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <motion.div
                        className="flex items-center cursor-default h-12 gap-3"
                        whileHover={{ scale: 1.02 }}
                        transition={{ duration: 0.2 }}
                      >
                        <motion.div
                          className="flex items-center justify-center w-4 h-4"
                          whileHover={{ scale: 1.1 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Avatar className="">
                            <AvatarImage src={user.avatar || "/placeholder.svg"} />
                            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-[12px] font-medium">
                              {user.name?.charAt(0) || user.email?.charAt(0) || "U"}
                            </AvatarFallback>
                          </Avatar>
                        </motion.div>
                        <AnimatePresence>
                          {!collapsed && (
                            <motion.div
                              className="flex-1 min-w-0"
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -10 }}
                              transition={{ duration: 0.2 }}
                            >
                              <p className="text-sm font-medium truncate">{user.name || "User"}</p>
                              <p className="text-xs text-sidebar-foreground/70 truncate">{user.email}</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={handleLogout}
                      className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
                      asChild
                    >
                      <motion.div
                        className="flex items-center gap-3 px-3 py-2 w-full"
                        whileHover={{ x: 4, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                      >
                        <motion.div
                          whileHover={{ rotate: 15 }}
                          transition={{ duration: 0.2 }}
                        >
                          <LogOut className="h-4 w-4" />
                        </motion.div>
                        <AnimatePresence>
                          {!collapsed && (
                            <motion.span
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -10 }}
                              transition={{ duration: 0.2 }}
                            >
                              Logout
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </motion.div>
            )}
          </AnimatePresence>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    </motion.div>
  )
}
