"use client"

import React, { useRef, useEffect } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

// Register ScrollTrigger plugin
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

interface ScrollRevealProps {
  children: React.ReactNode
  direction?: "up" | "down" | "left" | "right" | "scale"
  distance?: number
  duration?: number
  delay?: number
  className?: string
  trigger?: string
}

export function ScrollReveal({
  children,
  direction = "up",
  distance = 50,
  duration = 0.8,
  delay = 0,
  className = "",
  trigger = "top 80%",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const animations = {
      up: { y: distance, opacity: 0 },
      down: { y: -distance, opacity: 0 },
      left: { x: distance, opacity: 0 },
      right: { x: -distance, opacity: 0 },
      scale: { scale: 0.8, opacity: 0 },
    }

    const fromAnimation = animations[direction]

    gsap.set(element, fromAnimation)

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start: trigger,
        toggleActions: "play none none none",
      },
    })

    tl.to(element, {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      duration,
      delay,
      ease: "power2.out",
    })

    return () => {
      tl.kill()
    }
  }, [direction, distance, duration, delay, trigger])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

interface ParallaxScrollProps {
  children: React.ReactNode
  speed?: number
  className?: string
}

export function ParallaxScroll({ children, speed = 0.5, className = "" }: ParallaxScrollProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    gsap.to(element, {
      yPercent: -50 * speed,
      ease: "none",
      scrollTrigger: {
        trigger: element,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    })

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger === element) {
          trigger.kill()
        }
      })
    }
  }, [speed])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

interface CounterProps {
  end: number
  start?: number
  duration?: number
  className?: string
  prefix?: string
  suffix?: string
}

export function ScrollCounter({
  end,
  start = 0,
  duration = 2,
  className = "",
  prefix = "",
  suffix = "",
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const counter = { value: start }

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    })

    tl.to(counter, {
      value: end,
      duration,
      ease: "power2.out",
      onUpdate: () => {
        element.textContent = `${prefix}${Math.round(counter.value).toLocaleString()}${suffix}`
      },
    })

    return () => {
      tl.kill()
    }
  }, [start, end, duration, prefix, suffix])

  return (
    <span ref={ref} className={className}>
      {prefix}{start.toLocaleString()}{suffix}
    </span>
  )
}

interface ProgressBarProps {
  width?: string
  height?: string
  duration?: number
  delay?: number
  className?: string
  color?: string
}

export function ScrollProgressBar({
  width = "100%",
  height = "4px",
  duration = 1.5,
  delay = 0,
  className = "",
  color = "#10b981",
}: ProgressBarProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const progress = progressRef.current
    if (!container || !progress) return

    gsap.set(progress, { scaleX: 0, transformOrigin: "left center" })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    })

    tl.to(progress, {
      scaleX: 1,
      duration,
      delay,
      ease: "power2.out",
    })

    return () => {
      tl.kill()
    }
  }, [duration, delay])

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-full ${className}`}
      style={{ width, height, backgroundColor: "#e5e7eb" }}
    >
      <div
        ref={progressRef}
        className="absolute inset-0 rounded-full"
        style={{ backgroundColor: color }}
      />
    </div>
  )
}

interface StaggeredRevealProps {
  children: React.ReactNode
  stagger?: number
  delay?: number
  className?: string
}

export function StaggeredReveal({
  children,
  stagger = 0.1,
  delay = 0,
  className = "",
}: StaggeredRevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const childElements = element.children

    gsap.set(childElements, { opacity: 0, y: 30 })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    })

    tl.to(childElements, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      stagger,
      delay,
      ease: "power2.out",
    })

    return () => {
      tl.kill()
    }
  }, [stagger, delay])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

interface DrawOnScrollProps {
  children: React.ReactNode
  duration?: number
  delay?: number
  className?: string
}

export function DrawOnScroll({
  children,
  duration = 2,
  delay = 0,
  className = "",
}: DrawOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const paths = element.querySelectorAll("path")

    paths.forEach((path) => {
      const length = path.getTotalLength()
      gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
      })

      gsap.to(path, {
        strokeDashoffset: 0,
        duration,
        delay,
        ease: "power2.out",
        scrollTrigger: {
          trigger: element,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      })
    })

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger === element) {
          trigger.kill()
        }
      })
    }
  }, [duration, delay])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
