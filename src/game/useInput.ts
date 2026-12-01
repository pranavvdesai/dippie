import { useEffect, useRef } from 'react'

export type InputCommand =
  | 'left'
  | 'right'
  | 'jump'
  | 'slide'
  | 'pause'
  | 'restart'

type Handlers = {
  onCommand: (cmd: InputCommand) => void
  enabled: boolean
}

export function useInput({ onCommand, enabled }: Handlers) {
  const handlerRef = useRef(onCommand)
  handlerRef.current = onCommand

  useEffect(() => {
    if (!enabled) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return
      const key = e.key.toLowerCase()
      let cmd: InputCommand | null = null
      if (key === 'arrowleft' || key === 'a') cmd = 'left'
      else if (key === 'arrowright' || key === 'd') cmd = 'right'
      else if (key === 'arrowup' || key === 'w' || key === ' ') cmd = 'jump'
      else if (key === 'arrowdown' || key === 's') cmd = 'slide'
      else if (key === 'escape' || key === 'p') cmd = 'pause'
      else if (key === 'r') cmd = 'restart'

      if (cmd) {
        e.preventDefault()
        handlerRef.current(cmd)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled])

  useEffect(() => {
    if (!enabled) return

    let startX = 0
    let startY = 0
    let tracking = false

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      tracking = true
      startX = e.touches[0].clientX
      startY = e.touches[0].clientY
    }

    const onTouchEnd = (e: TouchEvent) => {
      if (!tracking) return
      tracking = false
      const touch = e.changedTouches[0]
      if (!touch) return
      const dx = touch.clientX - startX
      const dy = touch.clientY - startY
      const absX = Math.abs(dx)
      const absY = Math.abs(dy)
      if (Math.max(absX, absY) < 28) return
      if (absX > absY) {
        handlerRef.current(dx > 0 ? 'right' : 'left')
      } else {
        handlerRef.current(dy > 0 ? 'slide' : 'jump')
      }
    }

    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [enabled])
}
