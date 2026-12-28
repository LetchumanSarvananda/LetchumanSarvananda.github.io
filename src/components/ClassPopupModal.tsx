import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Calendar, MapPin, Megaphone, Ticket, X } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { safeHref, safeImageSrc } from '../utils/security'

const DISMISS_KEY = 'sarvananda_class_popup_dismissed'

interface Props {
  onNavigateContact: () => void
}

export const ClassPopupModal: React.FC<Props> = ({ onNavigateContact }) => {
  const { data } = useSite()
  const popup = data.classAnnouncement
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!popup.enabled) {
      setOpen(false)
      return
    }
    if (popup.showOncePerSession && sessionStorage.getItem(DISMISS_KEY) === popup.title) {
      return
    }
    const timer = window.setTimeout(() => setOpen(true), 1200)
    return () => window.clearTimeout(timer)
  }, [popup.enabled, popup.showOncePerSession, popup.title])

  const close = (remember = true) => {
    if (remember && popup.showOncePerSession) {
      sessionStorage.setItem(DISMISS_KEY, popup.title)
    }
    setOpen(false)
  }

  const handleCta = () => {
    const href = safeHref(popup.ctaUrl)
    close(true)
    if (href === '#/contact' || href === '#contact') {
      onNavigateContact()
      return
    }
    if (href !== '#') {
      window.open(href, '_blank', 'noopener,noreferrer')
    }
  }

  if (!popup.enabled) return null

  const poster = safeImageSrc(popup.posterImage)

  return (
    <>
      {/* Subtle floating re-open chip after closing, so visitors can still check the class */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-ambercta-600/35 bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white shadow-cardHover transition hover:-translate-y-0.5 hover:bg-ambercta-600 no-print"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ambercta-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-ambercta-500" />
          </span>
          <Megaphone className="h-3.5 w-3.5 text-ambercta-500" />
          <span>Upcoming Class</span>
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => close(true)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-md no-print"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-ice-200 bg-white text-navy-900 shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label={popup.title}
            >
              <button
                onClick={() => close(true)}
                aria-label="Close announcement"
                className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-navy-950/70 text-white backdrop-blur-sm transition hover:bg-ambercta-600"
              >
                <X className="h-4 w-4" />
              </button>

              {poster && (
                <div className="relative h-44 w-full overflow-hidden bg-navy-900 sm:h-48">
                  <img
                    src={poster}
                    alt={popup.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/20 to-transparent" />
                  <span className="absolute bottom-4 left-5 inline-flex items-center gap-1.5 rounded-full bg-ambercta-600 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                    <Megaphone className="h-3 w-3" />
                    {popup.badge}
                  </span>
                </div>
              )}

              <div className="p-6 sm:p-7">
                {!poster && (
                  <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-ambercta-100 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-ambercta-700">
                    <Megaphone className="h-3 w-3" />
                    {popup.badge}
                  </span>
                )}

                <h2 className="font-display text-2xl font-bold leading-snug text-navy-900">
                  {popup.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-navy-600">
                  {popup.description}
                </p>

                <div className="mt-5 space-y-2 rounded-2xl border border-ice-200 bg-ice-50 p-4 text-xs text-navy-700">
                  {popup.dateTime && (
                    <div className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 shrink-0 text-tealbio-600" />
                      <span className="font-semibold">{popup.dateTime}</span>
                    </div>
                  )}
                  {popup.venue && (
                    <div className="flex items-center gap-2.5">
                      <MapPin className="h-4 w-4 shrink-0 text-indigoacc-600" />
                      <span>{popup.venue}</span>
                    </div>
                  )}
                  {popup.seatsOrFee && (
                    <div className="flex items-center gap-2.5">
                      <Ticket className="h-4 w-4 shrink-0 text-ambercta-600" />
                      <span className="font-medium text-ambercta-700">{popup.seatsOrFee}</span>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button onClick={handleCta} className="btn-amber flex-1 !py-3">
                    {popup.ctaLabel || 'Register Now'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => close(true)}
                    className="btn-outline-ice !py-3 !text-xs"
                  >
                    Maybe Later
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
