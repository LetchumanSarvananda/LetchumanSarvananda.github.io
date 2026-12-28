import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useSite } from '../context/SiteContext'

export type PublicRoute = 'home' | 'publications' | 'team' | 'activity' | 'cv' | 'contact'

interface Props {
  activeRoute: PublicRoute
  onNavigate: (route: PublicRoute) => void
}

const TABS: Array<{ id: PublicRoute; label: string }> = [
  { id: 'home', label: 'Overview' },
  { id: 'publications', label: 'Publications' },
  { id: 'team', label: 'Team & Partners' },
  { id: 'activity', label: 'Activity' },
  { id: 'cv', label: 'CV' },
]

export const Navbar: React.FC<Props> = ({ activeRoute, onNavigate }) => {
  const { data } = useSite()
  const [mobileOpen, setMobileOpen] = useState(false)

  const go = (route: PublicRoute) => {
    setMobileOpen(false)
    onNavigate(route)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-900/95 backdrop-blur-xl no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8">
        <button onClick={() => go('home')} className="group flex items-center gap-3 text-left">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-tealbio-600 font-display text-sm font-bold text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            {data.profile.monogram}
          </div>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold text-white sm:text-[15px]">
              {data.profile.name}
            </div>
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-tealbio-400">
              Research Portfolio
            </div>
          </div>
        </button>

        {/* Clean Dedicated Route Tabs */}
        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-navy-800/80 p-1 md:flex">
          {TABS.map((tab) => {
            const active = activeRoute === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => go(tab.id)}
                className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active ? 'text-white' : 'text-navy-400 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="navActiveTab"
                    className="absolute inset-0 rounded-full bg-indigoacc-600 shadow-sm"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => go('contact')}
            className="btn-amber hidden !px-4 !py-2 !text-xs sm:inline-flex"
          >
            Contact
          </button>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-navy-800 text-white md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/10 bg-navy-900 px-5 pb-4 pt-2 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => go(tab.id)}
                  className={`rounded-xl px-4 py-2.5 text-left text-sm font-medium transition ${
                    activeRoute === tab.id
                      ? 'bg-indigoacc-600 text-white'
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <button onClick={() => go('contact')} className="btn-amber mt-2 w-full">
                Contact for Collaboration
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
