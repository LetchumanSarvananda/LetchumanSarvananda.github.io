import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { SiteProvider } from './context/SiteContext'
import { Navbar, PublicRoute } from './components/Navbar'
import { HomeOverview } from './components/HomeOverview'
import { PublicationsSection } from './components/PublicationsSection'
import { TeamPartnersSection } from './components/TeamPartnersSection'
import { NewsFeedSection } from './components/NewsFeedSection'
import { BackgroundSection } from './components/BackgroundSection'
import { ContactPage, SiteFooter } from './components/ContactFooter'
import { ClassPopupModal } from './components/ClassPopupModal'
import { AdminPortal } from './components/admin/AdminPortal'

const PAGE_META: Record<PublicRoute, { title: string; description: string }> = {
  home: {
    title: 'Sarvananda Letchuman — Natural Products, Drug Discovery & NanoBiotechnology',
    description:
      'Official research portfolio of Sarvananda Letchuman (ORCID 0000-0001-8904-9123). Independent researcher specializing in natural products, phytocompounds, drug discovery, nanobiotechnology, and seaweed bioactives.',
  },
  publications: {
    title: 'Publications (Year-Wise) — Sarvananda Letchuman',
    description:
      'Peer-reviewed publications, reviews, DOIs, and graphical abstracts by Sarvananda Letchuman across natural products, alkaloids, seaweed bioactives, and drug discovery.',
  },
  team: {
    title: 'Team, Collaborators & Partner Labs — Sarvananda Letchuman',
    description:
      'Multidisciplinary research team, co-authors, universities, and biotech organizations collaborating with Sarvananda Letchuman.',
  },
  activity: {
    title: 'News Feed & Research Activity — Sarvananda Letchuman',
    description:
      'Latest publications, talks, workshops, milestones, and newsletter subscription for Sarvananda Letchuman’s research collective.',
  },
  cv: {
    title: 'Curriculum Vitae — Sarvananda Letchuman',
    description:
      'Education, academic experience, and references of independent biotechnology researcher Sarvananda Letchuman.',
  },
  contact: {
    title: 'Contact for Collaboration — Sarvananda Letchuman',
    description:
      'Connect with Sarvananda Letchuman for research collaborations, co-authorship, classes, workshops, and biotech advisory.',
  },
}

type RouteState = PublicRoute | 'admin'

function parseHashRoute(): RouteState {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase().trim()
  const path = window.location.pathname.toLowerCase()
  if (raw === 'admin' || path === '/admin') return 'admin'
  if (raw === 'publications' || raw === 'papers') return 'publications'
  if (raw === 'team' || raw === 'partners') return 'team'
  if (raw === 'activity' || raw === 'news') return 'activity'
  if (raw === 'cv' || raw === 'background') return 'cv'
  if (raw === 'contact') return 'contact'
  return 'home'
}

const KineticApp: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(parseHashRoute)
  const [selectedField, setSelectedField] = useState('all')

  useEffect(() => {
    const sync = () => setRoute(parseHashRoute())
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  // Dynamic per-tab SEO title & meta description updates
  useEffect(() => {
    if (route === 'admin') {
      document.title = 'Owner CMS'
      return
    }
    const meta = PAGE_META[route]
    document.title = meta.title
    const desc = document.querySelector('meta[name="description"]')
    if (desc) desc.setAttribute('content', meta.description)
  }, [route])

  // Hidden keyboard shortcut: Ctrl+Shift+A / Cmd+Shift+A
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault()
        openAdmin()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const navigate = (next: PublicRoute, fieldId?: string) => {
    if (fieldId) setSelectedField(fieldId)
    else if (next !== 'publications') setSelectedField('all')
    window.location.hash = next === 'home' ? '#/' : `#/${next}`
    setRoute(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openAdmin = () => {
    window.location.hash = '#/admin'
    setRoute('admin')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const closeAdmin = () => {
    window.location.hash = '#/'
    if (window.location.pathname.toLowerCase() === '/admin') {
      window.history.pushState({}, '', '/')
    }
    setRoute('home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (route === 'admin') return <AdminPortal onExit={closeAdmin} />

  return (
    <div className="flex min-h-screen flex-col bg-ice-50 text-navy-900">
      <Navbar activeRoute={route} onNavigate={(r) => navigate(r)} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {route === 'home' && <HomeOverview onNavigate={navigate} />}
            {route === 'publications' && (
              <PublicationsSection
                selectedField={selectedField}
                onChangeField={setSelectedField}
              />
            )}
            {route === 'team' && <TeamPartnersSection />}
            {route === 'activity' && <NewsFeedSection />}
            {route === 'cv' && <BackgroundSection onContact={() => navigate('contact')} />}
            {route === 'contact' && <ContactPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <SiteFooter onNavigate={(r) => navigate(r)} onOpenAdmin={openAdmin} />
      <ClassPopupModal onNavigateContact={() => navigate('contact')} />
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SiteProvider>
        <KineticApp />
      </SiteProvider>
    </MotionConfig>
  )
}
