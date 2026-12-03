import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

type Item = { date: string; title: string; body: string; kind: 'dated' | 'ongoing' | 'undated' }

const items: Item[] = [
  { date: '2024', title: 'Started the CSE journey', body: 'Began a Bachelor of Engineering in Computer Science & Engineering at AMBIT, Belagavi.', kind: 'dated' },
  { date: '2024 — PRESENT', title: 'Learning by building', body: 'Software development, cybersecurity, DSA, technical projects, and innovation.', kind: 'dated' },
  { date: 'ONGOING', title: 'CropCare AI', body: 'Founded an AI agriculture startup. Product development is in progress.', kind: 'ongoing' },
  { date: 'CURRENT ROLE · DATE NOT SPECIFIED', title: 'Web / App Developer · CaneIQ', body: 'KrishiQ Innovations LLP — contributing to AI and data integration, satellite imagery, geospatial analytics, and crop insights.', kind: 'undated' },
  { date: 'DATE NOT SPECIFIED', title: 'Building across disciplines', body: 'Projects in web, mobile, AI, healthcare, education, agriculture, and IoT, alongside participation in national hackathons.', kind: 'undated' },
  { date: 'STUDENT LEADERSHIP · DATES NOT SPECIFIED', title: 'ACM · E-Cell · IEEE', body: 'ACM Media Coordinator, E-Cell Event Coordinator, and IEEE Secretary (2026).', kind: 'undated' },
  { date: '2026', title: 'Community volunteering', body: 'India Energy Week 2026 and SPIC MACAY at IIT Dharwad.', kind: 'dated' },
]

export function StoryTimeline() {
  const reduced = useReducedMotion()
  return <div className="story-timeline">{items.map((item, index) => <motion.article className="timeline-entry" key={item.title} initial={reduced ? false : { opacity: 0, y: 24 }} whileInView={reduced ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : index * 0.04 }}><span className="timeline-dot"/><span className="timeline-date mono">{item.date}</span><div className="timeline-copy"><h3>{item.title}</h3><p>{item.body}</p></div><span className="timeline-index mono">0{index + 1}</span></motion.article>)}</div>
}
