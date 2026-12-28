import React, { useRef, useState } from 'react'
import {
  ArrowUpRight,
  CheckCircle2,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { PublicRoute } from './Navbar'
import { safeHref } from '../utils/security'

export const ContactPage: React.FC = () => {
  const { data, addMessage } = useSite()
  const { profile } = data
  const [form, setForm] = useState({ name: '', email: '', organization: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return
    addMessage({
      name: form.name.trim(),
      email: form.email.trim(),
      organization: form.organization.trim() || undefined,
      subject: form.subject.trim() || 'Research Collaboration',
      message: form.message.trim(),
    })
    setSent(true)
    setForm({ name: '', email: '', organization: '', subject: '', message: '' })
  }

  return (
    <section className="relative min-h-[75vh] bg-ice-50 py-14 sm:py-20">
      <div className="pointer-events-none absolute inset-0 bg-ice-grid opacity-55" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="kicker-teal">Get In Touch</span>
            <h1 className="mt-3 font-display text-4xl font-bold text-navy-900 sm:text-5xl">
              Contact for Collaboration
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-navy-600">
              Open to co-authoring manuscripts, natural products &amp; seaweed R&amp;D partnerships, nanobiotechnology projects, invited reviews, and biotech advisory.
            </p>

            <div className="mt-8 space-y-3">
              <a
                href={`mailto:${profile.email}`}
                className="ice-card flex items-center gap-3.5 p-4"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-tealbio-400">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-navy-400">Email</div>
                  <div className="truncate text-sm font-bold text-navy-900">{profile.email}</div>
                </div>
              </a>

              <div className="ice-card flex items-center gap-3.5 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-tealbio-50 text-tealbio-600">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-navy-400">Phone</div>
                  <div className="text-sm font-bold text-navy-900">{profile.phone}</div>
                </div>
              </div>

              <div className="ice-card flex items-center gap-3.5 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigoacc-50 text-indigoacc-600">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-navy-400">Location</div>
                  <div className="text-sm font-bold text-navy-900">{profile.location}</div>
                </div>
              </div>
            </div>

            {profile.links.linkedin && (
              <a
                href={safeHref(profile.links.linkedin)}
                target="_blank"
                rel="noreferrer"
                className="btn-outline-ice mt-5 !text-xs"
              >
                <Linkedin className="h-4 w-4 text-tealbio-600" />
                Connect on LinkedIn
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-3xl border border-ice-200 bg-white p-7 shadow-card sm:p-9"
            >
              <h2 className="font-display text-2xl font-bold text-navy-900">
                Send a message
              </h2>
              <p className="text-xs text-navy-500">
                Delivered directly into the private owner Inbox inside the hidden Admin CMS.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  required
                  className="input-ice"
                  placeholder="Your Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <input
                  type="email"
                  required
                  className="input-ice"
                  placeholder="Email Address *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <input
                  className="input-ice"
                  placeholder="Institution / Company"
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                />
                <input
                  className="input-ice"
                  placeholder="Subject"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>
              <textarea
                rows={5}
                required
                className="input-ice resize-none"
                placeholder="Share details about your research proposal, paper idea, or collaboration timeline *"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="submit" className="btn-amber !px-6 !py-3">
                  <Send className="h-4 w-4" /> Send Collaboration Inquiry
                </button>
                {sent && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-tealbio-700">
                    <CheckCircle2 className="h-4 w-4" /> Message received in Admin Inbox!
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

interface FooterProps {
  onNavigate: (route: PublicRoute) => void
  onOpenAdmin: () => void
}

export const SiteFooter: React.FC<FooterProps> = ({ onNavigate, onOpenAdmin }) => {
  const { data } = useSite()
  const { profile } = data
  const tapCount = useRef(0)
  const tapTimer = useRef<number | null>(null)

  const secretTap = () => {
    tapCount.current += 1
    if (tapTimer.current) window.clearTimeout(tapTimer.current)
    if (tapCount.current >= 3) {
      tapCount.current = 0
      onOpenAdmin()
      return
    }
    tapTimer.current = window.setTimeout(() => {
      tapCount.current = 0
    }, 900)
  }

  return (
    <footer className="bg-navy-900 pb-20 pt-10 text-white/70 md:pb-10 no-print">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 border-b border-white/10 pb-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-tealbio-600 font-display text-sm font-bold text-white">
              {profile.monogram}
            </div>
            <div>
              <div className="font-display text-sm font-bold text-white">{profile.name}</div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-tealbio-400">
                ORCID {profile.orcidId}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-medium">
            {(['home', 'publications', 'team', 'activity', 'cv', 'contact'] as PublicRoute[]).map(
              (r) => (
                <button
                  key={r}
                  onClick={() => onNavigate(r)}
                  className="capitalize transition hover:text-tealbio-400"
                >
                  {r === 'home' ? 'Overview' : r === 'cv' ? 'CV' : r}
                </button>
              )
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-3 text-[11px] text-white/55 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span onClick={secretTap} className="select-none cursor-default">
              © {new Date().getFullYear()} {profile.name}. All rights reserved.
            </span>
            <span className="text-white/25">·</span>
            <span>
              Developed by{' '}
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-tealbio-400 underline-offset-2 transition hover:text-white hover:underline"
              >
                Kavitharan Jeganathan
              </a>
            </span>
          </div>
          <button
            onClick={onOpenAdmin}
            aria-label="Owner Access"
            title="Owner Access"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/15 transition hover:bg-white/10 hover:text-tealbio-400"
          >
            <Lock className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  )
}
