import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

type LampProps = { theme: 'light' | 'dark'; onToggle: () => void }
type PointerLike = { clientX: number; clientY: number; pointerId: number; currentTarget: { setPointerCapture: (id: number) => void } }

export function LampControl({ theme, onToggle }: LampProps) {
  const [pull, setPull] = useState(0)
  const [swing, setSwing] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const pulled = useRef(0)
  const dragged = useRef(false)
  const reduce = useReducedMotion()

  const pointerDown = (event: PointerLike) => {
    start.current = { x: event.clientX, y: event.clientY }
    pulled.current = 0
    dragged.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const pointerMove = (event: PointerLike) => {
    if (!start.current) return
    const distance = Math.max(0, Math.min(92, event.clientY - start.current.y))
    pulled.current = distance
    dragged.current ||= distance > 8
    setPull(distance)
    setSwing(Math.max(-8, Math.min(8, (event.clientX - start.current.x) * .11)))
  }
  const pointerUp = (event: PointerLike) => {
    if (!start.current) return
    const distance = Math.max(pulled.current, Math.max(0, event.clientY - start.current.y))
    dragged.current ||= distance > 8
    if (distance >= 44) onToggle()
    start.current = null
    pulled.current = 0
    setPull(0)
    setSwing(0)
  }
  const pointerCancel = () => { start.current = null; pulled.current = 0; setPull(0); setSwing(0) }
  const click = () => {
    if (dragged.current) { dragged.current = false; return }
    onToggle()
  }

  return (
    <motion.div className="lamp-rig" animate={{ rotate: swing }} transition={reduce ? { duration: .1 } : { type: 'spring', stiffness: 150, damping: 13 }} style={{ '--pull-distance': `${pull}px` } as any}>
      <span className="lamp-thread" aria-hidden="true" />
      <button className="lamp-handle" type="button" role="switch" aria-checked={theme === 'dark'} aria-label={`Pull the hanging cord to switch to ${theme === 'light' ? 'dark' : 'light'} mode`} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerCancel} onClick={click}>
        <span className="lamp-handle-core" aria-hidden="true" />
      </button>
    </motion.div>
  )
}
