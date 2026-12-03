import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Download, X } from 'lucide-react'
import {
  certificates as staticCertificates,
  type Certificate,
} from '../data/certificates'

type CertificateGalleryProps = {
  onClose: () => void
  additions?: Certificate[]
}

export function CertificateGallery({
  onClose,
  additions = [],
}: CertificateGalleryProps) {
  const certificates = [...staticCertificates, ...additions]
  const [active, setActive] = useState(0)
  const touchStart = useRef<number | null>(null)
  const certificatesRef = useRef(certificates)
  certificatesRef.current = certificates
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const item = certificates[active]

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current()

      if (event.key === 'ArrowLeft') {
        setActive(
          (index) =>
            (index + certificatesRef.current.length - 1) %
            certificatesRef.current.length,
        )
      }

      if (event.key === 'ArrowRight') {
        setActive(
          (index) => (index + 1) % certificatesRef.current.length,
        )
      }
    }

    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const move = (direction: number) =>
    setActive(
      (index) => (index + direction + certificates.length) % certificates.length,
    )

  const stop = (event: { stopPropagation: () => void }) =>
    event.stopPropagation()

  return (
    <motion.div
      className="certificate-backdrop"
      role="presentation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.section
        className="certificate-gallery"
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-title"
        initial={{ y: 26, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 18, opacity: 0 }}
        transition={{ duration: 0.32 }}
        onClick={stop}
      >
        <style>{`
          .certificate-gallery {
            min-height: 0;
            overflow-x: hidden;
            overflow-y: auto;
            overscroll-behavior: contain;
          }

          .certificate-viewer {
            min-height: 0;
            align-items: center;
          }

          .certificate-sheet {
            display: grid;
            place-items: center;
            width: 100%;
            height: auto;
            min-width: 0;
            min-height: 0;
            overflow: visible;
            box-sizing: border-box;
          }

          .certificate-sheet img {
            display: block;
            width: auto;
            height: auto;
            max-width: 100%;
            object-fit: contain;
            object-position: center;
          }

          .certificate-sheet iframe {
            display: block;
            width: 100%;
            border: 0;
          }

          .certificate-caption {
            position: static;
            inset: auto;
            transform: none;
            flex: 0 0 auto;
            z-index: auto;
          }

          @media (min-width: 901px) {
            .certificate-gallery {
              display: flex;
              flex-direction: column;
              align-items: stretch;
              max-height: calc(100vh - 20px);
              max-height: calc(100dvh - 20px);
              overflow-y: auto;
            }

            .certificate-viewer {
              flex: 0 0 auto;
            }

            .certificate-sheet {
              max-height: max(120px, calc(100vh - 285px));
              max-height: max(120px, calc(100dvh - 285px));
            }

            .certificate-sheet img {
              max-height: max(120px, calc(100vh - 305px));
              max-height: max(120px, calc(100dvh - 305px));
            }

            .certificate-sheet iframe {
              height: max(120px, calc(100vh - 305px));
              height: max(120px, calc(100dvh - 305px));
            }
          }

          @media (min-width: 651px) and (max-width: 900px) {
            .certificate-sheet {
              max-height: 40vh;
            }

            .certificate-sheet img {
              max-height: 40vh;
            }

            .certificate-sheet iframe {
              height: 40vh;
            }
          }

          @media (max-width: 650px) {
            .certificate-sheet {
              min-height: 185px;
              max-height: 34svh;
            }

            .certificate-sheet img {
              max-height: 34svh;
            }

            .certificate-sheet iframe {
              height: 34svh;
            }
          }
        `}</style>

        <header className="certificate-top">
          <div>
            <span className="mono">PRASANN B JAIN / DOCUMENT ARCHIVE</span>
            <p>{certificates.length} published certificates</p>
          </div>
          <button
            className="certificate-close"
            onClick={onClose}
            aria-label="Close certificates"
          >
            <X size={20} />
          </button>
        </header>

        <div
          className="certificate-viewer"
          onTouchStart={(event: { touches: TouchList }) => {
            touchStart.current = event.touches[0]?.clientX ?? null
          }}
          onTouchEnd={(event: { changedTouches: TouchList }) => {
            const end = event.changedTouches[0]?.clientX

            if (
              touchStart.current !== null &&
              end !== undefined &&
              Math.abs(end - touchStart.current) > 48
            ) {
              move(end < touchStart.current ? 1 : -1)
            }

            touchStart.current = null
          }}
        >
          <button
            className="certificate-arrow"
            onClick={() => move(-1)}
            aria-label="Previous certificate"
          >
            <ArrowLeft />
          </button>

          <div className="certificate-sheet">
            {item.image.toLowerCase().includes('.pdf') ? (
              <iframe
                title={`${item.event} certificate`}
                src={item.image}
              />
            ) : (
              <img
                src={item.image}
                alt={`${item.event} — ${item.result}`}
              />
            )}
          </div>

          <button
            className="certificate-arrow"
            onClick={() => move(1)}
            aria-label="Next certificate"
          >
            <ArrowRight />
          </button>
        </div>

        <div className="certificate-caption">
          <div>
            <span
              className={`certificate-category category-${item.category.toLowerCase()}`}
            >
              {item.category}
            </span>
            <span className="mono certificate-count">
              {String(active + 1).padStart(2, '0')} / {certificates.length}
            </span>
            <h2 id="certificate-title">{item.event}</h2>
            <strong>{item.result}</strong>
            <p>{item.details}</p>
          </div>

          <a
            className="certificate-download"
            href={item.image}
            download
            aria-label={`Download ${item.event} certificate`}
          >
            <Download size={15} />
            <span>DOWNLOAD</span>
          </a>
        </div>

        <nav className="certificate-index" aria-label="Choose a certificate">
          {certificates.map((certificate, index) => (
            <button
              key={certificate.id}
              className={index === active ? 'active' : ''}
              aria-label={`${index + 1}: ${certificate.event}`}
              aria-current={index === active ? 'true' : undefined}
              onClick={() => setActive(index)}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
            </button>
          ))}
        </nav>
      </motion.section>
    </motion.div>
  )
}