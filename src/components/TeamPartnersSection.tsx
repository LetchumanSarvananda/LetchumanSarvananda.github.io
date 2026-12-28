import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  FlaskConical,
  Globe,
  Linkedin,
  MapPin,
  Users,
} from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { safeHref, safeImageSrc } from '../utils/security'

export const TeamPartnersSection: React.FC = () => {
  const { data } = useSite()
  const [tab, setTab] = useState<'team' | 'partners'>('team')

  return (
    <section className="relative min-h-[75vh] bg-ice-50 py-14 sm:py-20">
      <div className="pointer-events-none absolute inset-0 bg-ice-grid opacity-55" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="kicker-teal">Research Network</span>
            <h1 className="mt-3 font-display text-4xl font-bold text-navy-900 sm:text-5xl">
              Team, Collaborators &amp; Companies
            </h1>
            <p className="mt-2 max-w-xl text-sm text-navy-600">
              Meet the co-authors, scientific partners, universities, and biotech organizations collaborating across our research portfolio.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-ice-300 bg-white p-1.5 shadow-card">
            <button
              onClick={() => setTab('team')}
              className={`relative inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition sm:text-sm ${
                tab === 'team' ? 'text-white' : 'text-navy-700 hover:text-indigoacc-600'
              }`}
            >
              {tab === 'team' && (
                <motion.span
                  layoutId="teamSubTab"
                  className="absolute inset-0 rounded-full bg-indigoacc-600"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <Users className="relative z-10 h-4 w-4" />
              <span className="relative z-10">Team &amp; Collaborators ({data.team.length})</span>
            </button>

            <button
              onClick={() => setTab('partners')}
              className={`relative inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition sm:text-sm ${
                tab === 'partners' ? 'text-white' : 'text-navy-700 hover:text-indigoacc-600'
              }`}
            >
              {tab === 'partners' && (
                <motion.span
                  layoutId="teamSubTab"
                  className="absolute inset-0 rounded-full bg-indigoacc-600"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <Building2 className="relative z-10 h-4 w-4" />
              <span className="relative z-10">Companies &amp; Labs ({data.partners.length})</span>
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {tab === 'team' ? (
            <motion.div
              key="team"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {data.team.map((m) => {
                const photo = safeImageSrc(m.photoUrl)
                const links = [
                  { label: 'LinkedIn', href: m.links.linkedin, icon: Linkedin },
                  { label: 'Scholar', href: m.links.googleScholar, icon: BookOpen },
                  { label: 'ResearchGate', href: m.links.researchGate, icon: FlaskConical },
                  { label: 'ORCID', href: m.links.orcid, icon: Globe },
                  { label: 'Web', href: m.links.website, icon: Globe },
                ].filter((l) => Boolean(l.href))

                return (
                  <article key={m.id} className="ice-card flex h-full flex-col justify-between p-6">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          {photo ? (
                            <img
                              src={photo}
                              alt={m.name}
                              className="h-16 w-16 rounded-2xl object-cover ring-2 ring-tealbio-600/25"
                            />
                          ) : (
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy-900 font-display text-xl font-bold text-tealbio-400">
                              {m.initials}
                            </div>
                          )}
                          <div>
                            <h3 className="font-display text-lg font-bold leading-snug text-navy-900">
                              {m.name}
                            </h3>
                            <p className="text-xs font-semibold text-tealbio-700">{m.role}</p>
                          </div>
                        </div>
                        {m.isCore && (
                          <span className="rounded-full bg-ambercta-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ambercta-700">
                            Core
                          </span>
                        )}
                      </div>

                      <div className="mt-4 inline-block rounded-full bg-indigoacc-50 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigoacc-700">
                        {m.focusArea}
                      </div>
                      <p className="mt-2.5 text-xs font-semibold text-navy-800">{m.affiliation}</p>
                      <p className="mt-2 text-xs leading-relaxed text-navy-600">{m.bio}</p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-ice-200 pt-4">
                      {links.map((link) => {
                        const Icon = link.icon
                        return (
                          <a
                            key={link.label}
                            href={safeHref(link.href)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-ice-300 bg-ice-50 px-3 py-1 text-xs font-medium text-navy-800 transition hover:border-indigoacc-600/45 hover:bg-indigoacc-50 hover:text-indigoacc-700"
                          >
                            <Icon className="h-3.5 w-3.5 text-tealbio-600" />
                            {link.label}
                            <ArrowUpRight className="h-3 w-3 opacity-60" />
                          </a>
                        )
                      })}
                    </div>
                  </article>
                )
              })}
            </motion.div>
          ) : (
            <motion.div
              key="partners"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-10 grid gap-5 sm:grid-cols-2"
            >
              {data.partners.map((p) => {
                const logo = safeImageSrc(p.logoUrl)
                return (
                  <article key={p.id} className="ice-card flex h-full flex-col justify-between p-7">
                    <div>
                      <div className="flex items-center gap-4">
                        {logo ? (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-ice-200 bg-white p-1.5">
                            <img src={logo} alt={p.name} className="h-full w-full object-contain" />
                          </div>
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-tealbio-50 font-display text-xl font-bold text-tealbio-700 ring-1 ring-tealbio-600/20">
                            {p.initials}
                          </div>
                        )}
                        <div>
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-indigoacc-600">
                            {p.type}
                          </span>
                          <h3 className="font-display text-2xl font-bold text-navy-900">{p.name}</h3>
                        </div>
                      </div>
                      <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-navy-500">
                        <MapPin className="h-3.5 w-3.5 text-tealbio-600" />
                        {p.location} {p.since && `· ${p.since}`}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-navy-700">{p.focus}</p>
                    </div>
                    <div className="mt-5 border-t border-ice-200 pt-4 text-right">
                      <a
                        href={safeHref(p.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-indigoacc-600 hover:text-navy-900"
                      >
                        Visit Organization <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  </article>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
