import React, { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Expand,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { Publication } from '../types/portfolio'
import { safeHref, safeImageSrc } from '../utils/security'

interface Props {
  selectedField: string
  onChangeField: (fieldId: string) => void
}

export const PublicationsSection: React.FC<Props> = ({ selectedField, onChangeField }) => {
  const { data } = useSite()
  const [selectedYear, setSelectedYear] = useState<'all' | 'top' | number>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grouped' | 'grid'>('grouped')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string } | null>(null)

  const yearStats = useMemo(() => {
    const counts = new Map<number, number>()
    data.publications.forEach((p) => counts.set(p.year, (counts.get(p.year) || 0) + 1))
    const entries = Array.from(counts.entries())
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => b.year - a.year)

    let topYear = entries[0]?.year ?? new Date().getFullYear()
    let maxCount = 0
    entries.forEach((e) => {
      if (e.count > maxCount || (e.count === maxCount && e.year > topYear)) {
        maxCount = e.count
        topYear = e.year
      }
    })
    return { entries, topYear, maxCount }
  }, [data.publications])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return data.publications
      .filter((p) => {
        if (selectedYear === 'top' && p.year !== yearStats.topYear) return false
        if (typeof selectedYear === 'number' && p.year !== selectedYear) return false
        if (selectedField !== 'all' && p.fieldId !== selectedField) return false
        if (q) {
          const hay = `${p.title} ${p.authors} ${p.journal} ${p.doi || ''} ${p.year}`.toLowerCase()
          return hay.includes(q)
        }
        return true
      })
      .sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year
        return Number(Boolean(b.coverImage)) - Number(Boolean(a.coverImage))
      })
  }, [data.publications, selectedYear, selectedField, searchQuery, yearStats.topYear])

  const grouped = useMemo(() => {
    const map = new Map<number, Publication[]>()
    filtered.forEach((p) => {
      const list = map.get(p.year) || []
      list.push(p)
      map.set(p.year, list)
    })
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0])
  }, [filtered])

  const getFieldLabel = (id: string) =>
    data.profile.fields.find((f) => f.id === id)?.shortLabel || 'Research'

  const copyCitation = (pub: Publication) => {
    const text = `${pub.authors} (${pub.year}). ${pub.title}. ${pub.journal}${
      pub.volume ? `, ${pub.volume}` : ''
    }.${pub.doi ? ` https://doi.org/${pub.doi}` : ''}`
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedId(pub.id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const resetFilters = () => {
    setSelectedYear('all')
    onChangeField('all')
    setSearchQuery('')
  }

  const renderCard = (pub: Publication) => {
    const img = safeImageSrc(pub.coverImage)
    return (
      <motion.article
        layout
        key={pub.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.28 }}
        className="group ice-card flex h-full flex-col justify-between overflow-hidden"
      >
        <div>
          {img && (
            <button
              type="button"
              onClick={() => setLightboxImg({ src: img, title: pub.title })}
              className="relative block aspect-[16/9] w-full overflow-hidden bg-navy-900 text-left"
            >
              <img
                src={img}
                alt={pub.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute bottom-3 left-3 rounded-full bg-navy-900/80 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-tealbio-400 backdrop-blur-sm">
                Graphical Abstract
              </span>
              <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-navy-900/75 text-white opacity-0 transition group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" />
              </span>
            </button>
          )}

          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-navy-900 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                  {pub.year}
                </span>
                <span className="rounded-full border border-indigoacc-600/20 bg-indigoacc-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigoacc-700">
                  {getFieldLabel(pub.fieldId)}
                </span>
                <span className="rounded-full bg-ice-100 px-2.5 py-0.5 text-[11px] text-navy-500">
                  {pub.type}
                </span>
              </div>
              {pub.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-ambercta-100 px-2.5 py-0.5 text-[11px] font-bold text-ambercta-700">
                  <Sparkles className="h-3 w-3" /> Featured
                </span>
              )}
            </div>

            <h3 className="mt-4 font-display text-lg font-bold leading-snug text-navy-900 transition group-hover:text-indigoacc-600 sm:text-xl">
              {pub.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-navy-700">{pub.authors}</p>
            <p className="mt-1.5 text-xs text-navy-500">
              <span className="font-semibold italic text-tealbio-700">{pub.journal}</span>
              {pub.volume && ` · ${pub.volume}`}
              {typeof pub.citations === 'number' && pub.citations > 0 && ` · ${pub.citations} citations`}
            </p>
            {pub.abstract && (
              <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-navy-600">
                {pub.abstract}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ice-200 px-6 py-4">
          <span className="truncate font-mono text-[11px] text-navy-400">
            {pub.doi ? `DOI: ${pub.doi}` : 'Direct Archive Link'}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => copyCitation(pub)}
              className="btn-outline-ice !px-3 !py-1.5 !text-xs"
            >
              {copiedId === pub.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-tealbio-600" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Cite
                </>
              )}
            </button>
            <a
              href={safeHref(pub.url)}
              target="_blank"
              rel="noreferrer"
              className="btn-teal !px-3.5 !py-1.5 !text-xs"
            >
              Read Paper
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </motion.article>
    )
  }

  return (
    <section className="relative min-h-[75vh] bg-ice-50 py-14 sm:py-20">
      <div className="pointer-events-none absolute inset-0 bg-ice-grid opacity-55" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="kicker-teal">Publications Archive</span>
            <h1 className="mt-3 font-display text-4xl font-bold text-navy-900 sm:text-5xl">
              Year-Wise Research Papers
            </h1>
            <p className="mt-3 max-w-xl text-sm text-navy-600">
              Filter by publication year, jump directly to the <strong className="text-ambercta-700">Top Output Year ({yearStats.topYear})</strong>, search authors/DOIs, or click any graphical abstract to zoom.
            </p>
          </div>

          {/* Interactive Bio-Indigo Chart */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-ice-200 bg-white p-5 shadow-card">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-navy-500">
                  Interactive Output Chart
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-ambercta-700">
                  <Award className="h-3.5 w-3.5" /> Top: {yearStats.topYear} ({yearStats.maxCount})
                </span>
              </div>
              <div className="mt-4 flex h-24 items-end gap-3">
                {[...yearStats.entries].reverse().map(({ year, count }) => {
                  const pct = Math.max(18, Math.round((count / Math.max(1, yearStats.maxCount)) * 100))
                  const isTop = year === yearStats.topYear
                  const active = selectedYear === year || (selectedYear === 'top' && isTop)
                  return (
                    <button
                      key={year}
                      onClick={() => setSelectedYear((prev) => (prev === year ? 'all' : year))}
                      className="group flex flex-1 flex-col items-center gap-1.5"
                    >
                      <span className="font-mono text-[10px] font-semibold text-navy-600">
                        {count}
                      </span>
                      <div className="flex h-14 w-full items-end overflow-hidden rounded-lg bg-ice-100">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${pct}%` }}
                          transition={{ duration: 0.5 }}
                          className={`w-full rounded-t-lg transition-colors ${
                            active
                              ? 'bg-indigoacc-600'
                              : isTop
                              ? 'bg-ambercta-600 group-hover:bg-indigoacc-600'
                              : 'bg-tealbio-600/65 group-hover:bg-indigoacc-600'
                          }`}
                        />
                      </div>
                      <span
                        className={`font-mono text-[11px] ${
                          active ? 'font-bold text-indigoacc-600' : 'text-navy-500'
                        }`}
                      >
                        {year}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-10 space-y-4 rounded-2xl border border-ice-200 bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedYear('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedYear === 'all'
                  ? 'bg-navy-900 text-white'
                  : 'border border-ice-300 bg-ice-50 text-navy-700 hover:border-indigoacc-600/40'
              }`}
            >
              All Years ({data.publications.length})
            </button>
            <button
              onClick={() => setSelectedYear('top')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedYear === 'top'
                  ? 'bg-ambercta-600 text-white'
                  : 'border border-ambercta-600/35 bg-ambercta-50 text-ambercta-700 hover:bg-ambercta-100'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              Top Year: {yearStats.topYear} ({yearStats.maxCount})
            </button>
            {yearStats.entries.map(({ year, count }) => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                  selectedYear === year
                    ? 'bg-indigoacc-600 text-white'
                    : 'border border-ice-300 bg-white text-navy-700 hover:border-indigoacc-600/45'
                }`}
              >
                {year} ({count})
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row">
              <div className="relative max-w-md flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search paper, author, journal, DOI..."
                  className="input-ice !pl-10"
                />
              </div>
              <select
                value={selectedField}
                onChange={(e) => onChangeField(e.target.value)}
                className="input-ice sm:w-56"
              >
                <option value="all">All Research Domains</option>
                {data.profile.fields.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
              {(selectedYear !== 'all' || selectedField !== 'all' || searchQuery) && (
                <button onClick={resetFilters} className="btn-outline-ice !text-xs">
                  <X className="h-3.5 w-3.5" /> Reset
                </button>
              )}
            </div>

            <div className="inline-flex rounded-xl border border-ice-300 bg-ice-50 p-1">
              <button
                onClick={() => setViewMode('grouped')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  viewMode === 'grouped' ? 'bg-indigoacc-600 text-white' : 'text-navy-500'
                }`}
              >
                <List className="h-3.5 w-3.5" /> Year View
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  viewMode === 'grid' ? 'bg-indigoacc-600 text-white' : 'text-navy-500'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Grid
              </button>
            </div>
          </div>
        </div>

        {/* Archive */}
        <div className="mt-10">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ice-300 bg-white p-12 text-center">
              <p className="font-display text-xl font-bold text-navy-900">
                No papers match your filters.
              </p>
              <button onClick={resetFilters} className="btn-navy mt-4">
                Show All Papers
              </button>
            </div>
          ) : viewMode === 'grouped' ? (
            <div className="space-y-12">
              {grouped.map(([year, pubs]) => (
                <div key={year}>
                  <div className="mb-5 flex flex-wrap items-center gap-3 border-b border-ice-200 pb-3">
                    <span className="font-display text-3xl font-bold text-navy-900">{year}</span>
                    <span className="rounded-full bg-ice-200 px-3 py-0.5 font-mono text-[11px] font-medium text-navy-700">
                      {pubs.length} {pubs.length === 1 ? 'Paper' : 'Papers'}
                    </span>
                    {year === yearStats.topYear && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ambercta-100 px-3 py-0.5 text-xs font-bold text-ambercta-700">
                        <Award className="h-3.5 w-3.5" /> Top Output Year
                      </span>
                    )}
                  </div>
                  <div className="grid gap-5 md:grid-cols-2">
                    <AnimatePresence mode="popLayout">{pubs.map(renderCard)}</AnimatePresence>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              <AnimatePresence mode="popLayout">{filtered.map(renderCard)}</AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/90 p-5 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl rounded-3xl bg-navy-900 p-3 shadow-2xl"
            >
              <button
                onClick={() => setLightboxImg(null)}
                className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy-950/80 text-white hover:bg-ambercta-600"
              >
                <X className="h-5 w-5" />
              </button>
              <img
                src={lightboxImg.src}
                alt={lightboxImg.title}
                className="max-h-[75vh] w-full rounded-2xl object-contain"
              />
              <p className="px-4 pb-2 pt-3 text-center text-sm text-white/90">
                {lightboxImg.title}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
