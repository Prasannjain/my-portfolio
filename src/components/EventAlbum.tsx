import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import type { AlbumItem } from '../data/album'

export function EventAlbum({ items }: { items:AlbumItem[] }) {
  const [active,setActive]=useState<number|null>(null)
  const startX=useRef<number|null>(null)
  const count=items.length
  const close=()=>setActive(null)
  const move=(direction:number)=>setActive(index=>index===null||!count?index:(index+direction+count)%count)
  useEffect(()=>{
    if(active===null)return
    const previous=document.body.style.overflow
    document.body.style.overflow='hidden'
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')close();if(event.key==='ArrowLeft')move(-1);if(event.key==='ArrowRight')move(1)}
    window.addEventListener('keydown',onKey)
    return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',onKey)}
  },[active,count])

  return <section className="event-album section" id="album" aria-labelledby="album-title">
    <div className="album-heading"><div><p className="eyebrow">07 / FIELD NOTES</p><h2 id="album-title">The moments<br/><em>behind the work.</em></h2></div><p className="section-intro">A few snapshots from the teams, events, and long build days that stay with me.</p></div>
    <div className="album-toolbar"><span className="mono">EVENT ALBUM · {String(count).padStart(2,'0')} PHOTOS</span><span className="mono">TAP A PHOTO · SWIPE TO BROWSE</span></div>
    <div className="album-grid">{items.map((item,index)=><button className="album-card" key={item.id} onClick={()=>setActive(index)} aria-label={`View photo: ${item.title}`}><span className="album-photo"><img src={item.image} alt={item.description||item.title} loading="lazy"/><span className="album-photo-index mono">0{index+1}</span><span className="album-expand" aria-hidden="true">↗</span></span><span className="album-card-copy"><span className="mono">{item.organization}{item.date?` · ${item.date}`:''}</span><strong>{item.title}</strong></span></button>)}</div>
    <AnimatePresence>{active!==null&&items[active]&&<motion.div className="album-lightbox" role="presentation" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={close}><motion.section className="album-viewer" role="dialog" aria-modal="true" aria-label={`${items[active].title} event photo`} initial={{opacity:0,y:20,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12,scale:.99}} onClick={(event:{stopPropagation:()=>void})=>event.stopPropagation()} onTouchStart={(event:{touches:TouchList})=>{startX.current=event.touches[0]?.clientX??null}} onTouchEnd={(event:{changedTouches:TouchList})=>{const end=event.changedTouches[0]?.clientX;if(startX.current!==null&&end!==undefined&&Math.abs(end-startX.current)>48)move(end<startX.current?1:-1);startX.current=null}}>
      <div className="album-viewer-top"><span className="mono">EVENT ALBUM · {String(active+1).padStart(2,'0')} / {String(count).padStart(2,'0')}</span><button className="album-close" onClick={close} aria-label="Close album"><X/></button></div>
      <div className="album-large-photo"><button className="album-arrow" onClick={()=>move(-1)} aria-label="Previous photo"><ArrowLeft/></button><img src={items[active].image} alt={items[active].description||items[active].title}/><button className="album-arrow" onClick={()=>move(1)} aria-label="Next photo"><ArrowRight/></button></div>
      <div className="album-caption"><div><span className="mono">{items[active].organization}{items[active].date?` · ${items[active].date}`:''}</span><h3>{items[active].title}</h3>{items[active].description&&<p>{items[active].description}</p>}</div><div className="album-dots" aria-label="Choose a photo">{items.map((item,index)=><button key={item.id} className={index===active?'active':''} onClick={()=>setActive(index)} aria-label={`Photo ${index+1}`} aria-current={index===active?'true':undefined}/>)}</div></div>
    </motion.section></motion.div>}</AnimatePresence>
  </section>
}
