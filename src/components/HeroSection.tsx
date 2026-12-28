import React, { useMemo, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FlaskConical,
  Linkedin,
  Sparkles,
} from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { AnimatedCounter } from './AnimatedCounter'

export const HeroSection: React.FC = () => {
  const { data } = useSite()
  const { profile, publications, team, partners } = data
  const sectionRef = useRef<HTMLElement | null>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const wordX = useTransform(scrollYProgress, [0, 1], ['0%', '-14%'])
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 48])

  const stats = useMemo(() => {
    const yearMap = new Map<number, number>()
    publications.forEach((p) => yearMap.set(p.year, (yearMap.get(p.year) || 0) + 1))
    let topYear = new Date().getFullYear()
    let maxCount = 0
    yearMap.forEach((count, yr) => {
      if (count > maxCount || (count === maxCount && yr > topYear)) {
        maxCount = count
        topYear = yr
      }
    })
    return {
      pubs: publications.length,
      topYear,
      topYearCount: maxCount,
      teamCount: team.length,
      partnerCount: partners.length,
    }
  }, [publications, team, partners])

  const marqueeItems = [
    ...profile.fields.map((f) => f.name.toUpperCase()),
    'INDEPENDENT RESEARCH',
    'GLOBAL COLLABORATORS',
  ]

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden bg-obsidian-900 pt-24 sm:pt-28"
    >
      {/* Architectural grid + ambient bioluminescent radial glows */}
      <div className="pointer-events-none absolute inset-0 bg-arch-grid opacity-90 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />
      <div className="animate-aura pointer-events-none absolute left-1/2 top-24 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-tealbio-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 bottom-24 h-80 w-80 rounded-full bg-biogold-500/10 blur-[100px]" />

      {/* Giant kinetic backdrop word layered behind portrait */}
      <div className="pointer-events-none relative mx-auto max-w-[1440px] select-none overflow-hidden px-4">
        <motion.div
          style={{ x: wordX }}
          className="text-center font-display text-[clamp(4.2rem,15.5vw,13.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.05em] text-ivory-50/[0.08]"
        >
          {profile.heroBackdropWord || 'RESEARCHER'}
        </motion.div>
      </div>

      {/* Main layered Hero Stage */}
      <div className="relative z-10 mx-auto -mt-10 max-w-7xl px-5 pb-16 sm:-mt-24 sm:px-8 lg:-mt-32">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Intro */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 lg:pt-12"
          >
            <span className="kicker-dark">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-tealbio-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-tealbio-400" />
              </span>
              {profile.researcherType}
            </span>

            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.02] text-ivory-50 sm:text-5xl">
              {profile.firstName}
              <span className="block text-tealbio-300">{profile.lastName}</span>
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-ivory-50/70 sm:text-[15px]">
              {profile.tagline}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href="#publications" className="btn-bio">
                Explore Papers
                <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#team" className="btn-glass">
                Team &amp; Labs
              </a>
            </div>
          </motion.div>

          {/* Center Glowing Portrait Card (Uploadable framed photo or transparent cutout PNG!) */}
          <motion.div
            style={{ y: portraitY }}
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-sm lg:col-span-4"
          >
            {/* Outer floating badge left */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -left-4 top-10 z-20 hidden rounded-2xl border border-tealbio-400/30 bg-obsidian-800/90 px-3.5 py-2.5 shadow-glowSoft backdrop-blur-md sm:block"
            >
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-tealbio-300">
                Top Year
              </div>
              <div className="font-display text-xl font-bold text-ivory-50">
                {stats.topYear}
                <span className="ml-1.5 font-mono text-[10px] font-medium text-biogold-400">
                  {stats.topYearCount} papers
                </span>
              </div>
            </motion.div>

            {/* Outer floating badge right */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-4 bottom-14 z-20 hidden rounded-2xl border border-biogold-500/30 bg-obsidian-800/90 px-3.5 py-2.5 shadow-xl backdrop-blur-md sm:block"
            >
              <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-biogold-400">
                <Sparkles className="h-3 w-3" />
                ORCID Verified
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-ivory-50/90">
                {profile.orcidId}
              </div>
            </motion.div>

            {profile.portraitMode === 'cutout' ? (
              <div className="relative flex aspect-[3/4] items-end justify-center overflow-hidden rounded-[2rem] border border-tealbio-400/20 bg-gradient-to-b from-tealbio-500/10 via-obsidian-800/40 to-obsidian-900">
                <div className="absolute inset-x-8 top-10 h-60 rounded-full bg-tealbio-500/25 blur-3xl" />
                <img
                  src={profile.portraitUrl}
                  alt={profile.name}
                  className="relative z-10 h-full w-full object-contain object-bottom drop-shadow-[0_18px_38px_rgba(20,184,166,0.3)]"
                />
              </div>
            ) : (
              <div className="group relative rounded-[2.2rem] bg-gradient-to-br from-tealbio-400/50 via-white/10 to-biogold-500/40 p-[1.5px] shadow-glow">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[2.1rem] bg-obsidian-950">
                  <img
                    src={profile.portraitUrl}
                    alt={profile.name}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/15 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-tealbio-300">
                      {profile.availabilityStatus}
                    </div>
                    <div className="mt-1 font-display text-lg font-semibold leading-snug text-ivory-50">
                      {profile.title}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Right Quick Links & Mini Bio */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5 lg:col-span-4 lg:pt-12"
          >
            <p className="text-sm leading-relaxed text-ivory-50/65">
              {profile.bio}
            </p>

            <div className="flex flex-wrap gap-2">
              {profile.links.linkedin && (
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-ivory-50 transition hover:border-tealbio-400/60 hover:bg-tealbio-500/15"
                >
                  <Linkedin className="h-3.5 w-3.5 text-tealbio-300" />
                  LinkedIn
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              )}
              {profile.links.googleScholar && (
                <a
                  href={profile.links.googleScholar}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-ivory-50 transition hover:border-tealbio-400/60 hover:bg-tealbio-500/15"
                >
                  <BookOpen className="h-3.5 w-3.5 text-tealbio-300" />
                  Scholar
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              )}
              {profile.links.researchGate && (
                <a
                  href={profile.links.researchGate}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-ivory-50 transition hover:border-tealbio-400/60 hover:bg-tealbio-500/15"
                >
                  <FlaskConical className="h-3.5 w-3.5 text-tealbio-300" />
                  ResearchGate
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </a>
              )}
            </div>

            {/* Bento mini stat grid */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              {[
                { label: 'Publications', value: stats.pubs, suffix: '+', accent: 'text-tealbio-300' },
                { label: 'Top Year Papers', value: stats.topYearCount, suffix: '', accent: 'text-biogold-400' },
                { label: 'Team & Authors', value: stats.teamCount, suffix: '', accent: 'text-ivory-50' },
                { label: 'Partner Orgs', value: stats.partnerCount, suffix: '', accent: 'text-tealbio-300' },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-white/10 bg-obsidian-800/70 p-4 backdrop-blur-sm"
                >
                  <div className={`font-display text-3xl font-bold ${s.accent}`}>
                    <AnimatedCounter value={s.value} suffix={s.suffix} />
                  </div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory-50/50">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Continuous Kinetic Marquee Ribbon */}
      <div className="relative z-10 border-y border-white/10 bg-obsidian-950/90 py-4 overflow-hidden">
        <div className="animate-marquee flex items-center gap-10 pr-10">
          {[...marqueeItems, ...marqueeItems].map((label, i) => (
            <span
              key={`${label}-${i}`}
              className="flex items-center gap-10 font-mono text-xs font-medium tracking-[0.2em] text-ivory-50/65"
            >
              <span>{label}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-tealbio-400" />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
