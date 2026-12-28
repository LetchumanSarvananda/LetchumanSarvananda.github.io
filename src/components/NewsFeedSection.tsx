import React, { useMemo, useState } from 'react'
import { ArrowUpRight, Bell, Calendar, CheckCircle2, Rss } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { NewsCategory } from '../types/portfolio'
import { safeHref, safeImageSrc } from '../utils/security'

const TOPICS = ['Publications', 'Seaweed Bioactives', 'NanoBiotechnology', 'Collaborations', 'Events']

export const NewsFeedSection: React.FC = () => {
  const { data, addSubscriber } = useSite()
  const [category, setCategory] = useState<'All' | NewsCategory>('All')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [topics, setTopics] = useState<string[]>(['Publications', 'Seaweed Bioactives'])
  const [status, setStatus] = useState<'idle' | 'success' | 'duplicate' | 'error'>('idle')

  const posts = useMemo(
    () =>
      [...data.activities]
        .filter((a) => category === 'All' || a.category === category)
        .sort((a, b) => {
          if (Boolean(b.pinned) !== Boolean(a.pinned))
            return Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
          return b.date.localeCompare(a.date)
        }),
    [data.activities, category]
  )

  const toggleTopic = (t: string) =>
    setTopics((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.includes('@')) {
      setStatus('error')
      return
    }
    const res = addSubscriber({ email, name: name.trim() || undefined, topics })
    if (res.ok) {
      setStatus('success')
      setEmail('')
      setName('')
    } else if (res.duplicate) {
      setStatus('duplicate')
    }
  }

  const categories: Array<'All' | NewsCategory> = [
    'All',
    'Publication',
    'Collaboration',
    'Milestone',
    'Conference',
    'Grant',
  ]

  return (
    <section className="relative min-h-[75vh] bg-ice-50 py-14 sm:py-20">
      <div className="pointer-events-none absolute inset-0 bg-ice-grid opacity-55" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="kicker-teal">
              <Rss className="h-3 w-3" /> News &amp; Activity Feed
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold text-navy-900 sm:text-5xl">
              Research Updates
            </h1>

            <div className="mt-6 flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    category === c
                      ? 'bg-indigoacc-600 text-white'
                      : 'border border-ice-300 bg-white text-navy-700 hover:border-indigoacc-600/40'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="mt-7 space-y-5">
              {posts.map((post) => {
                const img = safeImageSrc(post.coverImage)
                return (
                  <article key={post.id} className="ice-card overflow-hidden">
                    {img && (
                      <div className="relative h-52 w-full overflow-hidden bg-navy-900">
                        <img src={img} alt={post.title} className="h-full w-full object-cover" />
                        {post.pinned && (
                          <span className="absolute left-4 top-4 rounded-full bg-ambercta-600 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                            Spotlight
                          </span>
                        )}
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <span className="rounded-full bg-tealbio-50 px-2.5 py-0.5 font-semibold text-tealbio-700 ring-1 ring-tealbio-600/20">
                          {post.category}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-navy-500">
                          <Calendar className="h-3 w-3" /> {post.date}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-xl font-bold leading-snug text-navy-900">
                        {post.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-navy-600">{post.summary}</p>
                      {post.link && (
                        <a
                          href={safeHref(post.link)}
                          target={post.link.startsWith('#') ? undefined : '_blank'}
                          rel={post.link.startsWith('#') ? undefined : 'noreferrer'}
                          className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-indigoacc-600 hover:underline"
                        >
                          Read Update <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl bg-navy-900 p-7 text-white shadow-cardHover sm:p-9">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tealbio-600/20 text-tealbio-400 ring-1 ring-tealbio-400/30">
                <Bell className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold">
                Subscribe to News Feed
              </h2>
              <p className="mt-2 text-sm text-white/70">
                Receive alerts whenever new peer-reviewed papers, seaweed bioactive reviews, or collaboration invitations are posted.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <input
                  className="input-navy"
                  placeholder="Full Name (optional)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <input
                  type="email"
                  required
                  className="input-navy"
                  placeholder="you@institution.edu *"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (status !== 'idle') setStatus('idle')
                  }}
                />
                <div className="flex flex-wrap gap-1.5">
                  {TOPICS.map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => toggleTopic(t)}
                      className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                        topics.includes(t)
                          ? 'bg-indigoacc-600 text-white font-semibold'
                          : 'border border-white/15 bg-white/5 text-white/75 hover:bg-white/10'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <button type="submit" className="btn-amber w-full !py-3">
                  Join Research Feed
                </button>
                {status === 'success' && (
                  <div className="flex items-start gap-2 rounded-xl border border-tealbio-400/35 bg-tealbio-600/20 p-3 text-xs text-tealbio-100">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-tealbio-400" />
                    <span>Subscribed! Visible inside Admin → Subscribers.</span>
                  </div>
                )}
                {status === 'duplicate' && (
                  <div className="rounded-xl border border-ambercta-500/35 bg-ambercta-600/20 p-3 text-xs text-ambercta-100">
                    That email is already subscribed.
                  </div>
                )}
                {status === 'error' && (
                  <div className="rounded-xl border border-red-400/40 bg-red-500/15 p-3 text-xs text-red-100">
                    Please enter a valid email address.
                  </div>
                )}
              </form>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-wider text-white/50">
                <span>{data.subscribers.length} subscribers</span>
                <span className="text-tealbio-400">Zero spam</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
