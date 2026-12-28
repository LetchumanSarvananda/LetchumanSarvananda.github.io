import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  Download,
  FlaskConical,
  Leaf,
  Linkedin,
  Microscope,
  Sparkles,
  Users,
  Waves,
} from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { ResearchField } from '../types/portfolio'
import { AnimatedCounter } from './AnimatedCounter'
import { PublicRoute } from './Navbar'
import { safeHref, safeImageSrc } from '../utils/security'

const ICONS: Record<ResearchField['icon'], React.FC<{ className?: string }>> = {
  leaf: Leaf,
  flask: FlaskConical,
  microscope: Microscope,
  atom: Atom,
  waves: Waves,
}

interface Props {
  onNavigate: (route: PublicRoute, fieldId?: string) => void
}

export const HomeOverview: React.FC<Props> = ({ onNavigate }) => {
  const { data } = useSite()
  const { profile, publications, team, partners } = data

  const stats = useMemo(() => {
    const counts = new Map<number, number>()
    publications.forEach((p) => counts.set(p.year, (counts.get(p.year) || 0) + 1))
    let topYear = new Date().getFullYear()
    let maxCount = 0
    counts.forEach((c, yr) => {
      if (c > maxCount || (c === maxCount && yr > topYear)) {
        maxCount = c
        topYear = yr
      }
    })
    return {
      pubs: publications.length,
      topYear,
      topYearCount: maxCount,
      team: team.length,
      partners: partners.length,
    }
  }, [publications, team, partners])

  const featuredPubs = useMemo(
    () =>
      [...publications]
        .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.year - a.year)
        .slice(0, 3),
    [publications]
  )

  const marqueeItems = [
    ...profile.fields.map((f) => f.name.toUpperCase()),
    'INDEPENDENT RESEARCH',
    'OPEN COLLABORATION',
  ]

  const portraitSrc = safeImageSrc(profile.portraitUrl)

  return (
    <div>
      {/* 1. Deep Navy Kinetic Hero */}
      <section className="relative overflow-hidden bg-navy-900 pb-16 pt-10 text-white sm:pb-24 sm:pt-14">
        <div className="pointer-events-none absolute inset-0 bg-navy-grid opacity-80 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_80%)]" />
        <div className="pointer-events-none absolute left-1/2 top-16 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-tealbio-600/20 blur-[120px]" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-indigoacc-600/20 blur-[110px]" />

        {/* Subtle kinetic backdrop display word */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9 }}
          className="pointer-events-none mx-auto max-w-[1440px] select-none overflow-hidden px-4 text-center font-display text-[clamp(3.6rem,13vw,11.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.05em] text-white/[0.06]"
        >
          {profile.heroBackdropWord || 'RESEARCHER'}
        </motion.div>

        <div className="relative z-10 mx-auto -mt-8 max-w-7xl px-5 sm:-mt-20 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-7"
            >
              <span className="kicker-dark">
                <span className="h-2 w-2 rounded-full bg-tealbio-400" />
                {profile.researcherType}
              </span>

              <h1 className="mt-5 font-display text-4xl font-bold leading-[1.04] text-white sm:text-6xl">
                {profile.firstName}{' '}
                <span className="text-tealbio-400">{profile.lastName}</span>
              </h1>
              <p className="mt-3 text-base font-medium text-indigoacc-400 sm:text-lg">
                {profile.title}
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                {profile.tagline}
              </p>

              {/* Sparingly used Warm Amber CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button onClick={() => onNavigate('contact')} className="btn-amber">
                  Contact for Collaboration
                  <ArrowRight className="h-4 w-4" />
                </button>

                {profile.cvUrl ? (
                  <a
                    href={safeHref(profile.cvUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-teal"
                  >
                    <Download className="h-4 w-4" />
                    Download CV
                  </a>
                ) : (
                  <button onClick={() => onNavigate('cv')} className="btn-teal">
                    <Download className="h-4 w-4" />
                    View / Download CV
                  </button>
                )}

                <button onClick={() => onNavigate('publications')} className="btn-outline-navy">
                  Browse Papers
                </button>
              </div>

              {/* Academic identity links */}
              <div className="mt-7 flex flex-wrap items-center gap-2">
                {profile.links.linkedin && (
                  <a
                    href={safeHref(profile.links.linkedin)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/90 transition hover:border-tealbio-400/60 hover:bg-tealbio-600/20"
                  >
                    <Linkedin className="h-3.5 w-3.5 text-tealbio-400" />
                    LinkedIn
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {profile.links.orcid && (
                  <a
                    href={safeHref(profile.links.orcid)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] text-white/90 transition hover:border-tealbio-400/60"
                  >
                    ORCID · {profile.orcidId}
                    <ArrowUpRight className="h-3 w-3 opacity-60" />
                  </a>
                )}
                {profile.links.googleScholar && (
                  <a
                    href={safeHref(profile.links.googleScholar)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/90 transition hover:border-tealbio-400/60"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-tealbio-400" />
                    Google Scholar
                  </a>
                )}
                {profile.links.researchGate && (
                  <a
                    href={safeHref(profile.links.researchGate)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/90 transition hover:border-tealbio-400/60"
                  >
                    <FlaskConical className="h-3.5 w-3.5 text-tealbio-400" />
                    ResearchGate
                  </a>
                )}
              </div>
            </motion.div>

            {/* Right Portrait Card (Uploadable framed or transparent cutout PNG) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-[360px]"
            >
              {profile.portraitMode === 'cutout' && portraitSrc ? (
                <div className="relative flex aspect-[3/4] items-end justify-center overflow-hidden rounded-[2rem] border border-tealbio-400/25 bg-gradient-to-b from-indigoacc-600/15 via-navy-800/40 to-navy-900">
                  <div className="absolute inset-x-10 top-12 h-56 rounded-full bg-tealbio-500/25 blur-3xl" />
                  <img
                    src={portraitSrc}
                    alt={profile.name}
                    className="relative z-10 h-full w-full object-contain object-bottom"
                  />
                </div>
              ) : (
                <div className="relative rounded-[2rem] bg-gradient-to-br from-tealbio-400/50 via-indigoacc-500/35 to-ambercta-500/40 p-[1.5px] shadow-navyGlow">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[1.9rem] bg-navy-950">
                    {portraitSrc ? (
                      <img
                        src={portraitSrc}
                        alt={profile.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-6xl font-bold text-tealbio-400">
                        {profile.monogram}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/10 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-ambercta-600/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                        <Sparkles className="h-3 w-3" />
                        Top Year {stats.topYear} · {stats.topYearCount} papers
                      </div>
                      <div className="mt-2 text-xs text-white/80">
                        {profile.location}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Biotech Teal / Navy Marquee Strip */}
      <div className="overflow-hidden border-y border-navy-800 bg-navy-950 py-3.5">
        <div className="animate-marquee flex items-center gap-10 pr-10">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="flex items-center gap-10 font-mono text-[11px] font-medium tracking-[0.2em] text-white/75"
            >
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-tealbio-400" />
            </span>
          ))}
        </div>
      </div>

      {/* 2. Soft Ice White Main Canvas (60% of site!) */}
      <section className="relative bg-ice-50 py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-ice-grid opacity-60" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          {/* Compact KPI Strip */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Publications', value: stats.pubs, suffix: '+', color: 'text-navy-900', route: 'publications' as PublicRoute },
              { label: `Top Year (${stats.topYear})`, value: stats.topYearCount, suffix: ' papers', color: 'text-ambercta-600', route: 'publications' as PublicRoute },
              { label: 'Team & Authors', value: stats.team, suffix: '', color: 'text-tealbio-600', route: 'team' as PublicRoute },
              { label: 'Partner Orgs', value: stats.partners, suffix: '', color: 'text-indigoacc-600', route: 'team' as PublicRoute },
            ].map((s) => (
              <button
                key={s.label}
                onClick={() => onNavigate(s.route)}
                className="ice-card p-5 text-left"
              >
                <div className={`font-display text-3xl font-bold sm:text-4xl ${s.color}`}>
                  <AnimatedCounter value={s.value} suffix={s.suffix} />
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-navy-500">
                  {s.label}
                </div>
              </button>
            ))}
          </div>

          {/* Research Domains Preview */}
          <div className="mt-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="kicker-teal">Research Domains</span>
                <h2 className="mt-3 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
                  Core Scientific Focus
                </h2>
              </div>
              <p className="max-w-sm text-sm text-navy-600">
                Select any pillar to open the Publications tab filtered directly to that field.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {profile.fields.map((field) => {
                const Icon = ICONS[field.icon] || Leaf
                const count = publications.filter((p) => p.fieldId === field.id).length
                return (
                  <button
                    key={field.id}
                    onClick={() => onNavigate('publications', field.id)}
                    className="group ice-card flex flex-col justify-between p-5 text-left"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-tealbio-50 text-tealbio-600 ring-1 ring-tealbio-600/20 transition group-hover:bg-indigoacc-600 group-hover:text-white group-hover:ring-indigoacc-600">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-[11px] font-semibold text-navy-400">
                          {field.index}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-navy-900">
                        {field.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-navy-600">
                        {field.description}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-ice-200 pt-3 text-xs font-semibold text-indigoacc-600">
                      <span className="font-mono text-[11px] text-navy-500">{count} papers</span>
                      <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Featured Publications Preview (3 clean cards linking to full Publications tab) */}
          <div className="mt-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="kicker-teal">Highlights</span>
                <h2 className="mt-3 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
                  Featured Publications
                </h2>
              </div>
              <button
                onClick={() => onNavigate('publications')}
                className="btn-navy !text-xs"
              >
                View All {publications.length} Papers
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {featuredPubs.map((pub) => {
                const img = safeImageSrc(pub.coverImage)
                return (
                  <article
                    key={pub.id}
                    className="ice-card flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      {img && (
                        <div className="h-40 w-full overflow-hidden bg-navy-900">
                          <img src={img} alt={pub.title} className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-navy-900 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                            {pub.year}
                          </span>
                          {pub.featured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-ambercta-100 px-2.5 py-0.5 text-[10px] font-bold text-ambercta-700">
                              <Sparkles className="h-3 w-3" /> Breakthrough
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3 font-display text-base font-bold leading-snug text-navy-900">
                          {pub.title}
                        </h3>
                        <p className="mt-2 text-xs italic text-tealbio-700">{pub.journal}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-ice-200 px-5 py-3">
                      <span className="font-mono text-[10px] text-navy-400">{pub.type}</span>
                      <a
                        href={safeHref(pub.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigoacc-600 hover:underline"
                      >
                        Read Paper <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>

          {/* Clean Team & Activity Navigation Banner */}
          <div className="mt-20 grid gap-5 md:grid-cols-2">
            <button
              onClick={() => onNavigate('team')}
              className="group flex flex-col justify-between rounded-3xl bg-navy-900 p-8 text-left text-white shadow-card transition hover:-translate-y-0.5 hover:shadow-cardHover"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tealbio-600/20 text-tealbio-400 ring-1 ring-tealbio-400/30">
                <Users className="h-6 w-6" />
              </div>
              <div className="mt-6">
                <div className="font-mono text-[11px] uppercase tracking-widest text-tealbio-400">
                  {team.length} Collaborators · {partners.length} Organizations
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold">
                  Explore Team &amp; Partner Companies
                </h3>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigoacc-400 group-hover:text-white">
                Open Team Tab <ArrowRight className="h-4 w-4" />
              </span>
            </button>

            <button
              onClick={() => onNavigate('activity')}
              className="group flex flex-col justify-between rounded-3xl border border-ice-200 bg-white p-8 text-left shadow-card transition hover:-translate-y-0.5 hover:border-indigoacc-600/40 hover:shadow-cardHover"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigoacc-50 text-indigoacc-600 ring-1 ring-indigoacc-600/20">
                <Sparkles className="h-6 w-6" />
              </div>
              <div className="mt-6">
                <div className="font-mono text-[11px] uppercase tracking-widest text-tealbio-700">
                  {data.activities.length} Updates · Subscribe to Digest
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-navy-900">
                  Read Latest News &amp; Activity Feed
                </h3>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigoacc-600">
                Open Activity Tab <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
