"use client"

import React from "react"
import { motion } from "framer-motion"
import { Button as BaseButton } from "@/components/ui/button"
import { Card as BaseCard } from "@/components/ui/card"
import { Badge as BaseBadge } from "@/components/ui/badge"
import { buttonHover, cardHover, scaleIn } from "@/lib/animations/variants"

// Animated Button Component
interface AnimatedButtonProps extends React.ComponentProps<typeof BaseButton> {
  children: React.ReactNode
  animated?: boolean
}

export const AnimatedButton = React.forwardRef<
  HTMLButtonElement,
  AnimatedButtonProps
>(({ children, animated = true, className, ...props }, ref) => {
  if (!animated) {
    return (
      <BaseButton ref={ref} className={className} {...props}>
        {children}
      </BaseButton>
    )
  }

  return (
    <motion.div
      variants={buttonHover}
      initial="rest"
      whileHover="hover"
      whileTap="tap"
      className="inline-block"
    >
      <BaseButton ref={ref} className={className} {...props}>
        {children}
      </BaseButton>
    </motion.div>
  )
})

AnimatedButton.displayName = "AnimatedButton"

// Animated Card Component
interface AnimatedCardProps extends React.ComponentProps<typeof BaseCard> {
  children: React.ReactNode
  animated?: boolean
  hoverEffect?: boolean
}

export const AnimatedCard = React.forwardRef<
  HTMLDivElement,
  AnimatedCardProps
>(({ children, animated = true, hoverEffect = true, className, ...props }, ref) => {
  if (!animated) {
    return (
      <BaseCard ref={ref} className={className} {...props}>
        {children}
      </BaseCard>
    )
  }

  const motionProps = hoverEffect
    ? {
        variants: cardHover,
        initial: "rest",
        whileHover: "hover",
      }
    : {
        whileHover: { scale: 1.02 },
        transition: { duration: 0.2 },
      }

  return (
    <motion.div {...motionProps}>
      <BaseCard ref={ref} className={className} {...props}>
        {children}
      </BaseCard>
    </motion.div>
  )
})

AnimatedCard.displayName = "AnimatedCard"

// Animated Badge Component
interface AnimatedBadgeProps extends React.ComponentProps<typeof BaseBadge> {
  children: React.ReactNode
  animated?: boolean
  pulse?: boolean
}

export const AnimatedBadge = React.forwardRef<
  HTMLDivElement,
  AnimatedBadgeProps
>(({ children, animated = true, pulse = false, className, ...props }, ref) => {
  if (!animated) {
    return (
      <BaseBadge ref={ref} className={className} {...props}>
        {children}
      </BaseBadge>
    )
  }

  const motionProps = pulse
    ? {
        animate: { scale: [1, 1.05, 1] },
        transition: { duration: 2, repeat: Infinity },
      }
    : {
        variants: scaleIn,
        initial: "hidden",
        animate: "visible",
        whileHover: { scale: 1.1 },
      }

  return (
    <motion.div {...motionProps}>
      <BaseBadge ref={ref} className={className} {...props}>
        {children}
      </BaseBadge>
    </motion.div>
  )
})

AnimatedBadge.displayName = "AnimatedBadge"

// Floating Action Component
interface FloatingElementProps {
  children: React.ReactNode
  amplitude?: number
  duration?: number
  delay?: number
  className?: string
}

export function FloatingElement({
  children,
  amplitude = 10,
  duration = 3,
  delay = 0,
  className = "",
}: FloatingElementProps) {
  return (
    <motion.div
      className={className}
      animate={{
        y: [0, -amplitude, 0],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    >
      {children}
    </motion.div>
  )
}

// Parallax Component
interface ParallaxProps {
  children: React.ReactNode
  speed?: number
  className?: string
}

export function Parallax({ children, speed = 0.5, className = "" }: ParallaxProps) {
  return (
    <motion.div
      className={className}
      style={{ y: 0 }}
      animate={{ y: -speed * 100 }}
      transition={{
        duration: 10,
        repeat: Infinity,
        ease: "linear",
      }}
    >
      {children}
    </motion.div>
  )
}

// Magnetic Component - follows cursor
interface MagneticProps {
  children: React.ReactNode
  strength?: number
  className?: string
}

export function Magnetic({ children, strength = 0.3, className = "" }: MagneticProps) {
  return (
    <motion.div
      className={className}
      whileHover={{ scale: 1.05 }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = e.clientX - rect.left - rect.width / 2
        const y = e.clientY - rect.top - rect.height / 2
        
        e.currentTarget.style.transform = `translate(${x * strength}px, ${y * strength}px) scale(1.05)`
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translate(0px, 0px) scale(1)"
      }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  )
}

// Reveal on Scroll Component
interface RevealOnScrollProps {
  children: React.ReactNode
  direction?: "up" | "down" | "left" | "right"
  distance?: number
  delay?: number
  className?: string
}

export function RevealOnScroll({
  children,
  direction = "up",
  distance = 50,
  delay = 0,
  className = "",
}: RevealOnScrollProps) {
  const directions = {
    up: { y: distance },
    down: { y: -distance },
    left: { x: distance },
    right: { x: -distance },
  }

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        ...directions[direction],
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
      }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: 0.6,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  )
}
