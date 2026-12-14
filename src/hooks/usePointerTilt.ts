import { useEffect, useRef } from 'react'

export default function usePointerTilt<T extends HTMLElement>(maxTilt = 8) {
  const elementRef = useRef<T>(null)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const resetTilt = () => {
      element.style.removeProperty('--pointer-tilt-x')
      element.style.removeProperty('--pointer-tilt-y')
    }
    const handlePointerMove = (event: PointerEvent) => {
      if (motionPreference.matches || event.pointerType !== 'mouse') return
      const bounds = element.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      const x = (event.clientX - bounds.left) / bounds.width - 0.5
      const y = (event.clientY - bounds.top) / bounds.height - 0.5
      element.style.setProperty('--pointer-tilt-x', `${(-y * maxTilt).toFixed(2)}deg`)
      element.style.setProperty('--pointer-tilt-y', `${(x * maxTilt).toFixed(2)}deg`)
    }

    const handleMotionChange = () => {
      if (motionPreference.matches) resetTilt()
    }

    element.addEventListener('pointermove', handlePointerMove)
    element.addEventListener('pointerleave', resetTilt)
    element.addEventListener('pointercancel', resetTilt)
    motionPreference.addEventListener('change', handleMotionChange)

    return () => {
      element.removeEventListener('pointermove', handlePointerMove)
      element.removeEventListener('pointerleave', resetTilt)
      element.removeEventListener('pointercancel', resetTilt)
      motionPreference.removeEventListener('change', handleMotionChange)
      resetTilt()
    }
  }, [maxTilt])

  return elementRef
}
