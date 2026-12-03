import { motion, useReducedMotion } from 'framer-motion'
import { BriefcaseBusiness } from 'lucide-react'
import type { ContentRecord } from '../admin/firebaseAdmin'

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function monthYear(value: unknown) {
  const raw = text(value)
  if (!raw) return ''

  const date = new Date(`${raw.slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return raw

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function range(record: ContentRecord) {
  const start = monthYear(record.startDate)
  const end = record.currentlyWorking ? 'Present' : monthYear(record.endDate)

  if (start && end) return `${start} — ${end}`
  return start || end || 'Dates not specified'
}

export function ExperienceTimeline({
  entries,
}: {
  entries: ContentRecord[]
}) {
  const reduced = useReducedMotion()

  const ordered = [...entries].sort((a, b) => {
    const currentDifference =
      Number(Boolean(b.currentlyWorking)) - Number(Boolean(a.currentlyWorking))

    if (currentDifference) return currentDifference
    return String(b.startDate ?? '').localeCompare(String(a.startDate ?? ''))
  })

  return (
    <div className="experience-content">
      {ordered.length ? (
        <div className="story-timeline experience-timeline">
          {ordered.map((entry, index) => {
            const title = text(entry.title) || 'Role'
            const company = text(entry.company)
            const image = text(entry.imageUrl)

            return (
              <motion.article
                className="timeline-entry experience-entry"
                key={entry.id}
                initial={reduced ? false : { opacity: 0, y: 24 }}
                whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: reduced ? 0 : 0.55,
                  delay: reduced ? 0 : index * 0.04,
                }}
              >
                <span className="timeline-dot" />
                <span className="timeline-date mono">{range(entry)}</span>
                <div className="timeline-copy">
                  <h3>{title}</h3>
                  <p className="experience-company">
                    {company}
                    {text(entry.location) ? ` · ${text(entry.location)}` : ''}
                  </p>
                  {text(entry.employmentType) && (
                    <span className="experience-type mono">
                      {text(entry.employmentType)}
                    </span>
                  )}
                  {text(entry.description) && <p>{text(entry.description)}</p>}
                  {image && (
                    <img
                      className="experience-image"
                      src={image}
                      alt={`${title} at ${company}`}
                      loading="lazy"
                    />
                  )}
                  {Boolean(entry.currentlyWorking) && (
                    <span className="experience-current mono">
                      <i /> CURRENTLY WORKING HERE
                    </span>
                  )}
                </div>
                <span className="timeline-index mono">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </motion.article>
            )
          })}
        </div>
      ) : (
        <div className="experience-empty">
          <BriefcaseBusiness aria-hidden="true" />
          <p>Internships and work experience will appear here when published.</p>
        </div>
      )}
    </div>
  )
}
