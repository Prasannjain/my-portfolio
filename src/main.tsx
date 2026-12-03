import React, { useEffect, useState } from 'react'
import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Code2,
  Mail,
  Menu,
  Phone,
  X,
  Sparkles,
  Smartphone,
  BrainCircuit,
  Radio,
  MapPinned,
} from 'lucide-react'
import './style.css'
import { SectionHeading } from './components/SectionHeading'

import { doorways, groups, links, projects, type Project } from './data/portfolio'
import type { Certificate } from './data/certificates'
import { LampControl } from './components/LampControl'
import './redesign.css'
import { StoryTimeline } from './components/StoryTimeline'
import { ProjectRoom } from './components/ProjectRoom'
import { CertificateGallery } from './components/CertificateGallery'
import { certificates } from './data/certificates'
import { eventAlbum, type AlbumItem } from './data/album'
import { EventAlbum } from './components/EventAlbum'
import { ExperienceTimeline } from './components/ExperienceTimeline'
import type { ContentRecord } from './admin/firebaseAdmin'

const hasFirebasePublicContent = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID &&
    import.meta.env.VITE_FIREBASE_APP_ID &&
    import.meta.env.VITE_FIREBASE_ADMIN_UID,
)

function App() {
  const [loaded, setLoaded] = useState(false)
  const [selected, setSelected] = useState<Project | null>(null)
  const [selectedDoor, setSelectedDoor] = useState<string | null>(null)
  const [liveProjects, setLiveProjects] = useState<Project[]>([])
  const [liveCertificates, setLiveCertificates] = useState<Certificate[]>([])
  const [liveAlbum, setLiveAlbum] = useState<AlbumItem[]>([])
  const [experience, setExperience] = useState<ContentRecord[]>([])
  const [profile, setProfile] = useState({
    name: 'Prasann',
    role: 'Full Stack & AI Developer',
    intro: 'Building intelligent digital experiences through AI, web, mobile, and IoT.',
    image: '/images/prasann-profile.png',
  })
  const [certificatesOpen, setCertificatesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [clock, setClock] = useState('')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('pbj-room-theme') === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })

  const reduce = useReducedMotion()

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 900)
    const onScroll = () =>
      setProgress(
        (window.scrollY /
          (document.documentElement.scrollHeight - window.innerHeight || 1)) *
          100,
      )

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    const timer = setInterval(
      () =>
        setClock(
          new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }).format(new Date()),
        ),
      1000,
    )

    return () => {
      clearTimeout(t)
      clearInterval(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!hasFirebasePublicContent) return

    void import('./admin/firebaseAdmin')
      .then(({ firebaseConfigured, listPublishedProjects }) =>
        firebaseConfigured ? listPublishedProjects() : [],
      )
      .then((records) => {
        const dynamic = records.map((record, index) => {
          const category = String(record.category ?? '').toLowerCase()
          const door = doorways.find(
            (item) =>
              item.id === category || item.title.toLowerCase() === category,
          )

          return {
            id: record.id,
            number: String(index + 8).padStart(2, '0'),
            name: String(record.title ?? record.name ?? 'Project'),
            type: door?.title.toUpperCase() ?? 'PROJECT',
            description: String(record.description ?? ''),
            stack: Array.isArray(record.technologies)
              ? record.technologies.map(String)
              : [],
            icon: <Sparkles />,
            accent: door?.accent ?? '#c2d697',
            details: Array.isArray(record.features)
              ? record.features.map(String)
              : [],
            image: String(record.thumbnailUrl ?? record.imageUrl ?? ''),
            githubUrl: String(record.githubUrl ?? ''),
            liveUrl: String(record.liveUrl ?? ''),
            category: door?.id ?? category,
          } as Project & { category: string }
        })

        setLiveProjects(dynamic)
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!hasFirebasePublicContent) return

    void import('./admin/firebaseAdmin')
      .then(({ firebaseConfigured, listPublishedExperience }) =>
        firebaseConfigured ? listPublishedExperience() : [],
      )
      .then(setExperience)
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!hasFirebasePublicContent) return

    void import('./admin/firebaseAdmin')
      .then(({ firebaseConfigured, listPublishedCertificates }) =>
        firebaseConfigured ? listPublishedCertificates() : [],
      )
      .then((records) =>
        setLiveCertificates(
          records
            .filter((record) => record.fileUrl)
            .map((record) => ({
              id: record.id,
              event: String(record.title ?? 'Certificate'),
              result: String(record.organization ?? 'Certificate'),
              details: String(record.description ?? ''),
              category: (
                ['AWARD', 'RUNNER-UP', 'PARTICIPATION', 'APPRECIATION'].includes(
                  String(record.category ?? '').toUpperCase(),
                )
                  ? String(record.category).toUpperCase()
                  : 'APPRECIATION'
              ) as Certificate['category'],
              image: String(record.fileUrl),
            })),
        ),
      )
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!hasFirebasePublicContent) return

    void import('./admin/firebaseAdmin')
      .then(({ firebaseConfigured, listPublishedProfile }) =>
        firebaseConfigured ? listPublishedProfile() : [],
      )
      .then((records) => {
        const record = records[0]
        if (record) {
          setProfile({
            name: String(record.title ?? 'Prasann'),
            role: String(record.role ?? 'Full Stack & AI Developer'),
            intro: String(record.description ?? ''),
            image: String(record.imageUrl ?? '/images/prasann-profile.png'),
          })
        }
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!hasFirebasePublicContent) return

    void import('./admin/firebaseAdmin')
      .then(({ firebaseConfigured, listPublishedAlbum }) =>
        firebaseConfigured ? listPublishedAlbum() : [],
      )
      .then((records) =>
        setLiveAlbum(
          records
            .filter((record) => record.imageUrl)
            .map((record) => ({
              id: record.id,
              title: String(record.title ?? 'Event photo'),
              organization: String(record.organization ?? ''),
              date: String(record.date ?? ''),
              description: String(record.description ?? ''),
              image: String(record.imageUrl),
            })),
        ),
      )
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!selected) return

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null)
    }

    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [selected])

  const reveal = {
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: {
      duration: reduce ? 0.2 : 0.65,
      ease: [0.22, 1, 0, 1] as const,
    },
  }

  const selectedDoorway =
    doorways.find((door) => door.id === selectedDoor) ?? null

  const projectIndex = [...projects]
  for (const item of liveProjects) {
    const existing = projectIndex.findIndex(
      (project) => project.name.toLowerCase() === item.name.toLowerCase(),
    )
    if (existing >= 0) projectIndex[existing] = item
    else projectIndex.push(item)
  }

  const roomProjects = selectedDoorway
    ? Array.from(
        new Map(
          [
            ...selectedDoorway.projectIds
              .map((id) => projects.find((project) => project.id === id))
              .filter((project): project is Project => Boolean(project)),
            ...liveProjects.filter(
              (project) =>
                (project as Project & { category: string }).category ===
                selectedDoorway.id,
            ),
          ].map((project) => [project.id, project]),
        ).values(),
      )
    : []

  const go = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    setMobileOpen(false)
  }

  const openDoor = (id: string) => {
    setSelectedDoor(id)
    go('work')
  }

  const toggleTheme = () =>
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('pbj-room-theme', theme)
    } catch {
      // Ignore storage errors when browser storage is unavailable.
    }
  }, [theme])

  useEffect(() => {
    if (!mobileOpen) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  return (
    <>
      <AnimatePresence>
        {!loaded && (
          <motion.div
            className="loader"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="loader-mark">
              PBJ<span>.</span>
            </div>
            <div className="loader-track">
              <motion.i
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, ease: 'easeInOut' }}
              />
            </div>
            <span className="mono loader-label">
              INITIALIZING EXPERIENCE
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="progress"
        style={{ transform: `scaleX(${progress / 100})` }}
      />

      <header className="nav">
        <a
          className="wordmark"
          href="#home"
          onClick={(event: { preventDefault: () => void }) => {
            event.preventDefault()
            go('home')
          }}
        >
          PBJ<span>®</span>
        </a>
        <span className="nav-signature mono">
          PRASANN B JAIN · DEVELOPER & BUILDER
        </span>
        <button
          className="menu-toggle"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <span>{mobileOpen ? 'CLOSE' : 'MENU'}</span>
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            className="nav-overlay"
            aria-label="Main navigation"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{
              duration: reduce ? 0 : 0.48,
              ease: [0.76, 0, 0.24, 1],
            }}
          >
            <div className="overlay-top mono">
              <span>PBJ® / NAVIGATION</span>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
              >
                <X size={20} />
              </button>
            </div>
            <div className="overlay-links">
              {[
                ['Home', 'home'],
                ['Web Development', 'door:web'],
                ['App Development', 'door:app'],
                ['AI & Machine Learning', 'door:ai'],
                ['IoT & Embedded Systems', 'door:iot'],
                ['Geospatial Technology', 'door:geo'],
                ['My Story', 'journey'],
                ['Experience', 'experience'],
                ['Achievements', 'recognition'],
                ['Contact', 'contact'],
              ].map(([label, target], index) => (
                <motion.button
                  key={target}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: reduce ? 0 : 0.13 + index * 0.045,
                    duration: reduce ? 0 : 0.42,
                  }}
                  onClick={() =>
                    target.startsWith('door:')
                      ? openDoor(target.slice(5))
                      : go(target)
                  }
                >
                  <span className="mono">0{index + 1}</span>
                  <strong>{label}</strong>
                  <ArrowUpRight size={18} />
                </motion.button>
              ))}
            </div>
            <div className="overlay-bottom">
              <span className="mono">BELAGAVI, KARNATAKA · INDIA</span>
              <button className="theme-menu-control" onClick={toggleTheme}>
                <span className="mono">ACCESSIBLE THEME SWITCH</span>
                <span>
                  {theme === 'light' ? 'Switch to night' : 'Switch to day'}{' '}
                  <span aria-hidden="true">↗</span>
                </span>
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <LampControl theme={theme} onToggle={toggleTheme} />

      <main>
        <section className="hero" id="home">
          <div className="hero-top mono">
            <span>
              <i className="status-dot" /> AVAILABLE FOR OPPORTUNITIES
            </span>
            <span>BELAGAVI · {clock || '—'} IST</span>
          </div>

          <div className="hero-layout">
            <motion.div
              className="hero-copy"
              initial={{ opacity: 0, y: 26 }}
              animate={loaded ? { opacity: 1, y: 0 } : undefined}
              transition={{
                duration: 0.75,
                delay: 0.16,
                ease: [0.22, 1, 0, 1],
              }}
            >
              <p className="eyebrow">HI, I’M </p>
              <h1 aria-label={profile.name}>
                <span className="hero-name-line" aria-hidden="true">
                  {Array.from(profile.name).map((letter, index) => (
                    <motion.span
                      className="hero-letter"
                      key={`${letter}-${index}`}
                      initial={{ y: '110%' }}
                      animate={loaded ? { y: 0 } : undefined}
                      transition={{
                        duration: 0.68,
                        delay: 0.24 + index * 0.045,
                        ease: [0.22, 1, 0, 1],
                      }}
                    >
                      {letter}
                    </motion.span>
                  ))}
                  <motion.span
                    className="period hero-letter"
                    initial={{ y: '110%' }}
                    animate={loaded ? { y: 0 } : undefined}
                    transition={{
                      duration: 0.68,
                      delay: 0.57,
                      ease: [0.22, 1, 0, 1],
                    }}
                  >
                    .
                  </motion.span>
                </span>
              </h1>
              <p className="hero-role">{profile.role}</p>
              <p className="hero-description">{profile.intro}</p>
              <div className="hero-ctas">
                <button className="cta-primary" onClick={() => go('contact')}>
                  Hire me <ArrowUpRight size={16} />
                </button>
                <button className="cta-secondary" onClick={() => go('work')}>
                  See my work <ArrowDown size={15} />
                </button>
              </div>
            </motion.div>

            <motion.figure
              className="hero-photo"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={loaded ? { opacity: 1, scale: 1 } : undefined}
              transition={{ duration: 0.9, delay: 0.25 }}
            >
              <div className="hero-photo-frame">
                <img src={profile.image} alt={`${profile.name} portrait`} />
                <span className="photo-glint" />
              </div>
              <figcaption className="mono">
                <span>COMPUTER SCIENCE ENGINEER</span>
                <span>BELAGAVI · KARNATAKA</span>
              </figcaption>
              <span className="hero-photo-stamp">
                PBJ<span>®</span>
              </span>
            </motion.figure>
          </div>

          <div className="hero-footer mono">
            <span>FULL STACK&nbsp; / &nbsp;AI&nbsp; / &nbsp;MOBILE&nbsp; / &nbsp;IOT</span>
            <span>
              SCROLL TO EXPLORE <ArrowDown size={12} />
            </span>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div>
            {Array.from({ length: 4 }, (_, index) => (
              <span key={index}>
                Ideas into impact <b>✳</b> Code into craft <b>✳</b> Intelligence
                into action <b>✳</b> Vision into Victory <b>✳</b> Challenges into Opportunities<b>✳</b> Passion into Purpose <b>✳</b>
              </span>
            ))}
          </div>
        </div>

        <section
          className="work section laptop-work"
          id="work"
          onMouseMove={(event: {
            currentTarget: HTMLElement
            clientX: number
            clientY: number
          }) => {
            const rect = event.currentTarget.getBoundingClientRect()
            event.currentTarget.style.setProperty(
              '--pointer-x',
              `${event.clientX - rect.left}px`,
            )
            event.currentTarget.style.setProperty(
              '--pointer-y',
              `${event.clientY - rect.top}px`,
            )
          }}
        >
          <div className="door-heading laptop-heading">
            <div>
              <p className="eyebrow">01 / THE WORK</p>
              <h2>
                Explore the Projects
                <br />
                <em>Inside Every Laptop.</em>
              </h2>
            </div>
            <p className="section-intro">
              Five disciplines. One creative studio.
              <br />
              Choose a laptop to explore the work.
            </p>
          </div>

          <div className="door-featureline">
            <span className="mono">THE STUDIO HALL</span>
            <span className="mono">
              {selectedDoorway?.title ?? 'CHOOSE A LAPTOP'}{' '}
              <i />
              {selectedDoorway?.label ?? 'SELECT A SPECIALIZATION'}
            </span>
            <span className="door-pips" aria-label="Five specializations">
              {doorways.map((door, index) => (
                <i
                  key={door.id}
                  className={selectedDoor === door.id ? 'active' : ''}
                  aria-label={`${index + 1} ${door.title}`}
                />
              ))}
            </span>
          </div>

          <div
            className="laptop-wall"
            aria-label="Five project specialization laptops"
          >
            {doorways.map((door, index) => {
              const isOpen = selectedDoor === door.id
              const Icon = [
                Code2,
                Smartphone,
                BrainCircuit,
                Radio,
                MapPinned,
              ][index]

              return (
                <article
                  className={`laptop-unit laptop-${door.id} ${
                    isOpen ? 'is-open' : ''
                  }`}
                  key={door.id}
                  style={{ '--laptop-accent': door.accent } as any}
                >
                  <button
                    className="laptop-open"
                    aria-expanded={isOpen}
                    aria-label={`Open projects for ${door.title}`}
                    onClick={() => {
                      if (isOpen) setSelectedDoor(null)
                      else setSelectedDoor(door.id)
                    }}
                  >
                    <span className="laptop-screen">
                      <span className="laptop-camera" />
                      <span className="laptop-screen-nav">
                        <b>PBJ® / STUDIO</b>
                        <span>☰</span>
                      </span>
                      <span className="laptop-screen-content">
                        <span className="laptop-category">
                          0{index + 1} / SPECIALIZATION
                        </span>
                        <strong>{door.title}</strong>
                        <span className="laptop-icon-orbit">
                          <Icon className="laptop-icon" strokeWidth={1.35} />
                        </span>
                        <span className="laptop-cta">
                          OPEN PROJECT <ArrowRight size={12} />
                        </span>
                      </span>
                      <span className="laptop-screen-glow" />
                    </span>
                    <span className="laptop-base">
                      <span className="laptop-brand">MacBook Pro</span>
                      <span className="laptop-keyboard" />
                      <span className="laptop-trackpad" />
                    </span>
                    <span className="laptop-shadow" />
                  </button>
                </article>
              )
            })}
          </div>

          <p className="door-mobile-hint mono">
            SWIPE TO CHOOSE · TAP A LAPTOP TO EXPLORE
          </p>
          <div className="door-bottom mono">
            <span>7 BUILDS · 5 SPECIALIZATIONS</span>
            <span>
              PROJECT DETAILS OPEN INSIDE <ArrowRight size={13} />
            </span>
          </div>
          <div className="laptop-magic" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <span />
          </div>
        </section>

        <section className="manifesto" id="about">
          <div className="manifesto-aside mono">
            02 / THE APPROACH
            <br />
            <span>THOUGHTFUL BY DESIGN</span>
          </div>
          <motion.div className="manifesto-copy" {...reveal}>
            <p className="eyebrow">A LITTLE ABOUT ME</p>
            <h2>
              I build at the intersection of <em>intelligence,</em> interface,
              and impact.
            </h2>
            <p className="manifesto-body">
              I’m a Computer Science Engineer drawn to the moment an ambitious
              idea becomes something useful. From full-stack products and
              mobile apps to machine learning, connected hardware, and
              geospatial tools — I like moving between disciplines to solve
              grounded problems.
            </p>
            <p className="manifesto-body">
              That curiosity has taken me from hackathon sprints to founding
              CropCare AI, and into work on satellite-powered crop
              intelligence. The through line is simple: build with care, learn
              quickly, and make technology matter beyond the screen.
            </p>
            <div className="manifesto-tags">
              {[
                'PRODUCT THINKING',
                'RAPID PROTOTYPING',
                'REAL-WORLD SYSTEMS',
              ].map((item) => (
                <span className="mono" key={item}>
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
          <div className="manifesto-stamp">
            <div>
              MAKE
              <br />
              IT
              <br />
              <em>MATTER.</em>
            </div>
            <span className="mono">ALWAYS IN PROGRESS</span>
          </div>
        </section>

        <section className="skills section" id="skills">
          <SectionHeading
            index="03 / TOOLKIT"
            title="Curious by"
            emphasis="nature."
            description="A growing toolkit shaped by building across the stack. Grouped by practice, never by made-up scores."
          />
          <div className="skills-layout">
            <div className="skill-visual">
              <div className="skill-rings">
                <div className="ring ring-a" />
                <div className="ring ring-b" />
                <div className="ring ring-c" />
                <span className="ring-center">
                  <Code2 size={32} />
                </span>
                <span className="ring-node node-a">AI</span>
                <span className="ring-node node-b">GEO</span>
                <span className="ring-node node-c">IOT</span>
              </div>
              <p className="mono">
                CONNECTED DISCIPLINES <span>↗</span>
              </p>
            </div>
            <div className="skill-groups">
              {groups.map((group, index) => (
                <details
                  className="skill-group"
                  key={group[0]}
                  open={index === 0}
                >
                  <summary>
                    <span className="mono">0{index + 1}</span>
                    <strong>{group[0]}</strong>
                    <span className="skill-count mono">
                      {group[1].length} SKILLS
                    </span>
                    <span className="plus">+</span>
                  </summary>
                  <div className="skill-chips">
                    {group[1].map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="journey section" id="journey">
          <SectionHeading
            index="03 / MY STORY"
            title="Built along"
            emphasis="the way."
            description="A timeline of learning, making, and contributing. Dates appear only where the resume provides them."
          />
          <StoryTimeline />
        </section>

        <section className="journey section experience-section" id="experience">
          <SectionHeading
            index="04 / EXPERIENCE"
            title="Where I"
            emphasis="contribute."
            description="Internships, current roles, and the teams I work with."
          />
          <ExperienceTimeline entries={experience} />
        </section>

        <section className="recognition" id="recognition">
          <div className="recognition-label mono">05 / ACHIEVEMENTS</div>
          <div className="recognition-main">
            <motion.div {...reveal}>
              <span className="laurel">✳</span>
              <p className="eyebrow">NATIONAL-LEVEL HACKATHON WINNER</p>
              <h2>
                Ideas under pressure.
                <br />
                <em>Built to make a difference.</em>
              </h2>
              <p>
                Runner-up at Hack4Hire 2026, organized by Trizen Ventures at
                Maharaja Institute of Technology, Mysuru. Participated in 15+
                national-level hackathons.
              </p>
            </motion.div>

            <div className="recognition-stats">
              <div>
                <strong>
                  15<span>+</span>
                </strong>
                <span className="mono">NATIONAL HACKATHONS</span>
              </div>
              <div>
                <strong>
                  10<span>+</span>
                </strong>
                <span className="mono">MULTI-DOMAIN SOLUTIONS</span>
              </div>
              <div>
                <strong>01</strong>
                <span className="mono">FOUNDER CROPCARE AI</span>
              </div>
            </div>

            <button
              className="certificate-launch"
              onClick={() => setCertificatesOpen(true)}
            >
              <span className="certificate-launch-icon">
                <Award size={21} />
              </span>
              <span className="certificate-launch-copy">
                <span className="mono">DOCUMENT ARCHIVE</span>
                <strong>
                  Browse {certificates.length + liveCertificates.length}{' '}
                  certificates
                </strong>
                <small>
                  1st place · Runner-up · Appreciation · Participation
                </small>
              </span>
              <ArrowUpRight size={20} />
            </button>
          </div>
        </section>

        <EventAlbum items={[...eventAlbum, ...liveAlbum]} />

        <section className="contact section" id="contact">
          <div className="contact-grid" />
          <div className="contact-top mono">
            <span>08 / START A CONVERSATION</span>
            <span>BELAGAVI, KARNATAKA · INDIA</span>
          </div>
          <motion.div className="contact-content" {...reveal}>
            <p className="eyebrow">HAVE AN IDEA?</p>
            <h2>
              Need something
              <br />
              <em>intelligent built?</em>
            </h2>
            <p className="contact-subline">
              Have an idea? Let’s turn it into something real.
            </p>
            <a className="email-link" href={links.email}>
              Let’s make it happen <ArrowUpRight size={19} />
            </a>
            <a className="phone-number-link" href="tel:+919741815839">
              <Phone size={15} /> +91 97418 15839
            </a>
            <a
              className="whatsapp-number-link"
              href="https://wa.me/919741815839"
              target="_blank"
              rel="noreferrer"
            >
              Chat on WhatsApp <ArrowUpRight size={12} />
            </a>
          </motion.div>
          <a className="contact-orb" href={links.email} aria-label="Email Prasann">
            <span>
              <Mail size={25} />
            </span>
          </a>
          <div className="contact-bottom">
            <span className="mono">
              OPEN TO OPPORTUNITIES &amp; COLLABORATIONS
            </span>
            <div className="social-links">
              <a
                href={links.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <text
                    x="3.2"
                    y="18.4"
                    fontFamily="Arial,sans-serif"
                    fontSize="18"
                    fontWeight="700"
                  >
                    in
                  </text>
                </svg>
              </a>
              <a
                href={links.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 .297a12 12 0 0 0-3.79 23.4c.6.113.82-.258.82-.577v-2.234c-3.338.726-4.043-1.416-4.043-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.84 1.237 1.84 1.237 1.07 1.835 2.807 1.305 3.492.998.108-.775.418-1.305.762-1.605-2.665-.304-5.467-1.333-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.523.117-3.176 0 0 1.008-.322 3.3 1.23a11.5 11.5 0 0 1 6.004 0c2.292-1.552 3.297-1.23 3.297-1.23.655 1.653.243 2.873.12 3.176.77.84 1.233 1.91 1.233 3.221 0 4.61-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .322.216.694.825.576A12.001 12.001 0 0 0 12 .297" />
                </svg>
              </a>
              <a href={links.email} aria-label="Email">
                <Mail />
              </a>
              <a
                href="tel:+919741815839"
                aria-label="Call 9741815839"
                title="Call 9741815839"
              >
                <Phone />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a
          className="wordmark"
          href="#home"
          onClick={(event: { preventDefault: () => void }) => {
            event.preventDefault()
            go('home')
          }}
        >
          PBJ<span>®</span>
        </a>
        <span className="mono">A ROOM FOR IDEAS · BUILT WITH CURIOSITY</span>
        <button className="to-top mono" onClick={() => go('home')}>
          BACK TO TOP ↑
        </button>
        <span className="mono copyright">© 2026 PRASANN B JAIN</span>
      </footer>

      <ProjectRoom
        door={selectedDoorway}
        projects={roomProjects}
        onClose={() => setSelectedDoor(null)}
        onProject={setSelected}
      />

      <AnimatePresence>
        {certificatesOpen && (
          <CertificateGallery
            onClose={() => setCertificatesOpen(false)}
            additions={liveCertificates}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selected && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.article
              role="dialog"
              aria-modal="true"
              aria-label={`${selected.name} project details`}
              className="project-modal"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={(event: { stopPropagation: () => void }) =>
                event.stopPropagation()
              }
            >
              <div className="modal-top mono">
                <span>{selected.number} / CASE STUDY</span>
                <button onClick={() => setSelected(null)} aria-label="Close details">
                  <X />
                </button>
              </div>
              <div className="modal-icon" style={{ color: selected.accent }}>
                {selected.icon}
              </div>
              <p className="eyebrow">{selected.type}</p>
              <h2>{selected.name}</h2>
              {selected.status && (
                <span className="modal-status">
                  <i />
                  {selected.status}
                </span>
              )}
              <p className="modal-description">{selected.description}</p>
              {selected.image && (
                <img
                  className="modal-project-image"
                  src={selected.image}
                  alt={`${selected.name} project screenshot`}
                />
              )}
              <h3>FOCUS AREAS</h3>
              <ul>
                {selected.details.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <h3>TECHNOLOGIES</h3>
              <div className="modal-stack">
                {selected.stack.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
              <div className="modal-project-links">
                {selected.githubUrl && (
                  <a href={selected.githubUrl} target="_blank" rel="noreferrer">
                    GitHub <ArrowUpRight size={14} />
                  </a>
                )}
                {selected.liveUrl && (
                  <a href={selected.liveUrl} target="_blank" rel="noreferrer">
                    Live project <ArrowUpRight size={14} />
                  </a>
                )}
              </div>
              <button className="modal-close" onClick={() => setSelected(null)}>
                BACK TO SELECTED WORK <ArrowLeft size={15} />
              </button>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

const AdminApp = lazy(() =>
  import('./admin/AdminApp').then((module) => ({
    default: module.AdminApp,
  })),
)

const isAdminRoute =
  window.location.pathname === '/editor' ||
  window.location.pathname.startsWith('/editor/') ||
  window.location.pathname === '/admin' ||
  window.location.pathname.startsWith('/admin/')

const page = isAdminRoute ? (
  <Suspense fallback={<div className="admin-login-screen">Loading Admin Portal…</div>}>
    <AdminApp />
  </Suspense>
) : (
  <App />
)

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{page}</React.StrictMode>,
)
