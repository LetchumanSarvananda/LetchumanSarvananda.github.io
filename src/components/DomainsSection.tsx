import React from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Atom, FlaskConical, Leaf, Microscope, Waves } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { ResearchField } from '../types/portfolio'
import { SpotlightCard } from './SpotlightCard'

const ICONS: Record<ResearchField['icon'], React.FC<{ className?: string }>> = {
  leaf: Leaf,
  flask: FlaskConical,
  microscope: Microscope,
  atom: Atom,
  waves: Waves,
}

interface Props {
  onSelectField: (fieldId: string) => void
}

export const DomainsSection: React.FC<Props> = ({ onSelectField }) => {
  const { data } = useSite()

  return (
    <section id="domains" className="relative bg-obsidian-900 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6 }}
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div>
            <span className="kicker-dark">Research Architecture</span>
            <h2 className="mt-4 font-display text-4xl font-bold uppercase leading-[0.98] text-ivory-50 sm:text-6xl">
              Core <span className="text-stroke-teal">Domains</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ivory-50/60">
            Five interconnected scientific tracks — scroll through the stacked pillars or click any card to jump directly to its filtered publications below.
          </p>
        </motion.div>

        {/* Sticky stacked numbered cards inspired by Video 3 */}
        <div className="mt-14 space-y-5">
          {data.profile.fields.map((field, idx) => {
            const Icon = ICONS[field.icon] || Leaf
            const pubCount = data.publications.filter((p) => p.fieldId === field.id).length
            return (
              <motion.div
                key={field.id}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.55, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                style={{ top: `${96 + idx * 14}px` }}
                className="lg:sticky"
              >
                <SpotlightCard className="rounded-[2rem] border border-white/10 bg-obsidian-800/95 shadow-2xl shadow-black/40 backdrop-blur-md transition-colors hover:border-tealbio-400/40">
                  <button
                    onClick={() => onSelectField(field.id)}
                    className="group grid w-full items-center gap-6 p-6 text-left sm:p-8 lg:grid-cols-12"
                  >
                    <div className="flex items-center gap-5 lg:col-span-5">
                      <span className="font-mono text-4xl font-semibold text-tealbio-400/70 sm:text-5xl">
                        {field.index || `0${idx + 1}`}
                      </span>
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-tealbio-400/25 bg-tealbio-500/10 text-tealbio-300 transition-transform duration-300 group-hover:scale-110 group-hover:bg-tealbio-500 group-hover:text-obsidian-950">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="font-display text-2xl font-bold leading-tight text-ivory-50 sm:text-3xl">
                        {field.name}
                      </h3>
                    </div>

                    <div className="lg:col-span-5">
                      <p className="text-sm leading-relaxed text-ivory-50/70">
                        {field.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {field.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-tealbio-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between lg:col-span-2 lg:flex-col lg:items-end lg:justify-center lg:gap-2">
                      <span className="font-mono text-xs text-ivory-50/50">
                        {pubCount} {pubCount === 1 ? 'PAPER' : 'PAPERS'}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-ivory-50 transition group-hover:bg-tealbio-500 group-hover:text-obsidian-950">
                        Explore
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                </SpotlightCard>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
