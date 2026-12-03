import { motion, useReducedMotion } from 'framer-motion'

type Props = { index: string; title: string; emphasis: string; description: string }

export function SectionHeading({ index, title, emphasis, description }: Props) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className="section-head"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduced ? 0.2 : 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <div>
        <p className="eyebrow">{index}</p>
        <h2>{title} <em>{emphasis}</em></h2>
      </div>
      <p className="section-intro">{description}</p>
    </motion.div>
  )
}
