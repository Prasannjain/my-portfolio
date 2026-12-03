import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, X } from 'lucide-react'
import type { Doorway, Project } from '../data/portfolio'

type ProjectRoomProps = { door: Doorway | null; projects: Project[]; onClose: () => void; onProject: (project: Project) => void }
type ClickLike = { stopPropagation: () => void }

export function ProjectRoom({ door, projects, onClose, onProject }: ProjectRoomProps) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!door) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') closeRef.current() }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', onKey) }
  }, [door])

  return <AnimatePresence>{door&&<motion.div className="project-room-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: .28, delay: .38 } }} onClick={onClose}>
    <motion.section className="project-room" role="dialog" aria-modal="true" aria-labelledby="project-room-title" initial={{ opacity: 0, y: 18, scale: .985 }} animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: .48, duration: .42 } }} exit={{ opacity: 0, y: 10, scale: .99, transition: { duration: .24 } }} onClick={(event: ClickLike)=>event.stopPropagation()}>
      <header className="room-top"><div><span className="mono">THE STUDIO / ROOM {String(['web','app','ai','iot','geo'].indexOf(door.id)+1).padStart(2,'0')}</span><p>{door.label} · {projects.length} PROJECT{projects.length===1?'':'S'}</p></div><button className="room-close" onClick={onClose} aria-label="Close room and shut the door"><X size={19}/><span>SHUT THE DOOR</span></button></header>
      <div className="room-heading"><h2 id="project-room-title">{door.title}</h2><p>Projects and work from behind this door.</p></div>
      <div className="room-project-grid">{projects.map((project,index)=><article className="room-project-card" key={project.id}>
        <div className={`room-art art-${project.id}`} aria-hidden="true">{project.image&&<img className="room-project-image" src={project.image} alt=""/>}<span className="room-art-index mono">CASE {project.number}</span><span className="room-art-icon" style={{color:project.accent}}>{project.icon}</span><span className="room-art-lines"/><span className="room-art-caption mono">{project.type.split(' · ')[0]}</span></div>
        <div className="room-project-copy"><div className="room-project-kicker"><span className="mono">{project.type}</span>{project.status&&<span className="room-status"><i/>{project.status}</span>}</div><h3>{project.name}</h3><p>{project.description}</p><div className="room-stack">{project.stack.map(item=><span key={item}>{item}</span>)}</div><div className="room-project-actions"><button className="room-details" onClick={()=>onProject(project)}>OPEN CASE STUDY <ArrowUpRight size={14}/></button>{project.githubUrl&&<a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={`${project.name} GitHub`}><ArrowUpRight size={14}/> GitHub</a>}{project.liveUrl&&<a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`${project.name} live project`}>Live <ArrowUpRight size={14}/></a>}</div></div>
      </article>)}</div>
      <footer className="room-bottom"><span className="mono">ROOM {String(['web','app','ai','iot','geo'].indexOf(door.id)+1).padStart(2,'0')} / {projects.length} PROJECTS</span><button onClick={onClose}>BACK TO THE DOORS <ArrowRight size={14}/></button></footer>
    </motion.section>
  </motion.div>}</AnimatePresence>
}
