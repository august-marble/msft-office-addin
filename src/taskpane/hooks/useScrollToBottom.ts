// useScrollToBottom hook - scroll control for messages list
// Mirrors assistant-frontend useScrollToBottom pattern
import { useCallback, useEffect, useRef, useState } from 'react'

interface UseScrollToBottomOptions {
  threshold?: number
}

export function useScrollToBottom(options: UseScrollToBottomOptions = {}) {
  const { threshold = 100 } = options
  const scrollRef = useRef<HTMLDivElement>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)

  // Check if scrolled to bottom
  const checkIfAtBottom = useCallback(() => {
    const element = scrollRef.current
    if (!element) return true

    const { scrollTop, scrollHeight, clientHeight } = element
    return scrollHeight - scrollTop - clientHeight <= threshold
  }, [threshold])

  // Scroll to bottom
  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = 'smooth') => {
      const element = scrollRef.current
      if (!element) return

      element.scrollTo({
        top: element.scrollHeight,
        behavior,
      })
    },
    []
  )

  // Handle scroll event
  useEffect(() => {
    const element = scrollRef.current
    if (!element) return

    const handleScroll = () => {
      setIsAtBottom(checkIfAtBottom())
    }

    element.addEventListener('scroll', handleScroll, { passive: true })
    return () => element.removeEventListener('scroll', handleScroll)
  }, [checkIfAtBottom])

  // Auto-scroll during streaming (using requestAnimationFrame for smooth scrolling)
  const autoScrollDuringStreaming = useCallback(() => {
    if (isAtBottom) {
      requestAnimationFrame(() => {
        scrollToBottom('auto')
      })
    }
  }, [isAtBottom, scrollToBottom])

  return {
    scrollRef,
    isAtBottom,
    scrollToBottom,
    autoScrollDuringStreaming,
    checkIfAtBottom,
  }
}
