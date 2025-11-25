"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { pageTransition } from "@/lib/animations/variants"

interface PageTransitionProps {
  children: React.ReactNode
  className?: string
}

export function PageTransition({ children, className = "" }: PageTransitionProps) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageTransition}
      className={className}
    >
      {children}
    </motion.div>
  )
}

interface PageWrapperProps {
  children: React.ReactNode
  key?: string
  className?: string
}

export function PageWrapper({ children, key, className = "" }: PageWrapperProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={key}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={pageTransition}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
