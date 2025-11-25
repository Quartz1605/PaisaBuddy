"use client"

import React from "react"
import { motion, Variants } from "framer-motion"
import { fadeInUp, fadeInDown, fadeInLeft, fadeInRight, scaleIn, staggerContainer, staggerItem } from "@/lib/animations/variants"

interface AnimatedWrapperProps {
  children: React.ReactNode
  animation?: "fadeInUp" | "fadeInDown" | "fadeInLeft" | "fadeInRight" | "scaleIn"
  delay?: number
  duration?: number
  className?: string
}

const animationVariants: Record<string, Variants> = {
  fadeInUp,
  fadeInDown,
  fadeInLeft,
  fadeInRight,
  scaleIn,
}

export function AnimatedWrapper({
  children,
  animation = "fadeInUp",
  delay = 0,
  duration,
  className = "",
}: AnimatedWrapperProps) {
  const variant = animationVariants[animation]
  
  // Create modified variant with custom delay/duration if provided
  const customVariant = duration || delay ? {
    ...variant,
    visible: {
      ...variant.visible,
      transition: {
        ...(typeof variant.visible === 'object' && 'transition' in variant.visible ? variant.visible.transition as any : {}),
        ...(delay && { delay }),
        ...(duration && { duration }),
      },
    },
  } : variant

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3, margin: "0px 0px -100px 0px" }}
      variants={customVariant}
      className={className}
    >
      {children}
    </motion.div>
  )
}

interface StaggeredContainerProps {
  children: React.ReactNode
  className?: string
  staggerDelay?: number
  childDelay?: number
}

export function StaggeredContainer({
  children,
  className = "",
  staggerDelay = 0.1,
  childDelay = 0.2,
}: StaggeredContainerProps) {
  const customStaggerContainer = {
    ...staggerContainer,
    visible: {
      ...staggerContainer.visible,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: childDelay,
      },
    },
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={customStaggerContainer}
      className={className}
    >
      {children}
    </motion.div>
  )
}

interface StaggeredItemProps {
  children: React.ReactNode
  className?: string
}

export function StaggeredItem({ children, className = "" }: StaggeredItemProps) {
  return (
    <motion.div variants={staggerItem} className={className}>
      {children}
    </motion.div>
  )
}
