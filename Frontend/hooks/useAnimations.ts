"use client"

import { useEffect, useRef } from "react"
import { useInView } from "framer-motion"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

// Hook for scroll-triggered animations with Framer Motion
export function useScrollAnimation() {
  const ref = useRef(null)
  const isInView = useInView(ref, { 
    once: true, 
    amount: 0.3,
    margin: "0px 0px -100px 0px" 
  })

  return { ref, isInView }
}

// Hook for GSAP scroll-triggered animations
export function useGSAPScrollTrigger(animation: (element: HTMLElement) => void, dependencies: any[] = []) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const ctx = gsap.context(() => {
      animation(element)
    }, element)

    return () => {
      ctx.revert()
    }
  }, dependencies)

  return ref
}

// Hook for entrance animations with GSAP
export function useEntranceAnimation(
  direction: "up" | "down" | "left" | "right" | "scale" = "up",
  delay = 0
) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const animations = {
      up: { y: 50, opacity: 0 },
      down: { y: -50, opacity: 0 },
      left: { x: -50, opacity: 0 },
      right: { x: 50, opacity: 0 },
      scale: { scale: 0.8, opacity: 0 },
    }

    const fromAnimation = animations[direction]

    gsap.set(element, fromAnimation)

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    })

    tl.to(element, {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      duration: 0.8,
      delay,
      ease: "power2.out",
    })

    return () => {
      tl.kill()
    }
  }, [direction, delay])

  return ref
}

// Hook for hover animations
export function useHoverAnimation(config: {
  scale?: number
  y?: number
  duration?: number
}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const { scale = 1.05, y = -5, duration = 0.3 } = config

    const handleMouseEnter = () => {
      gsap.to(element, {
        scale,
        y,
        duration,
        ease: "power2.out",
      })
    }

    const handleMouseLeave = () => {
      gsap.to(element, {
        scale: 1,
        y: 0,
        duration,
        ease: "power2.out",
      })
    }

    element.addEventListener("mouseenter", handleMouseEnter)
    element.addEventListener("mouseleave", handleMouseLeave)

    return () => {
      element.removeEventListener("mouseenter", handleMouseEnter)
      element.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [config])

  return ref
}

// Hook for staggered animations
export function useStaggeredAnimation(delay = 0.1) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const children = element.children

    gsap.set(children, { opacity: 0, y: 30 })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    })

    tl.to(children, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      stagger: delay,
      ease: "power2.out",
    })

    return () => {
      tl.kill()
    }
  }, [delay])

  return ref
}

// Hook for text reveal animations
export function useTextReveal(splitBy: "words" | "chars" = "words") {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const text = element.textContent || ""
    const splitText = splitBy === "words" ? text.split(" ") : text.split("")
    
    element.innerHTML = splitText
      .map((item, index) => `<span style="display: inline-block; opacity: 0;">${item}${splitBy === "words" ? "&nbsp;" : ""}</span>`)
      .join("")

    const spans = element.querySelectorAll("span")

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    })

    tl.to(spans, {
      opacity: 1,
      duration: 0.05,
      stagger: 0.03,
      ease: "none",
    })

    return () => {
      tl.kill()
      element.textContent = text // Restore original text
    }
  }, [splitBy])

  return ref
}

// Hook for floating animation
export function useFloatingAnimation(config: {
  amplitude?: number
  duration?: number
  delay?: number
} = {}) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const { amplitude = 10, duration = 2, delay = 0 } = config

    const tl = gsap.timeline({ repeat: -1, yoyo: true, delay })

    tl.to(element, {
      y: amplitude,
      duration,
      ease: "sine.inOut",
    })

    return () => {
      tl.kill()
    }
  }, [config])

  return ref
}
