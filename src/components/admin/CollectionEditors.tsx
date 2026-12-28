import React, { useState } from 'react'
import { Check, ExternalLink, Image as ImageIcon, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react'
import { uid, useSite } from '../../context/SiteContext'
import {
  ActivityPost,
  NewsCategory,
  PartnerCompany,
  PartnerType,
  Publication,
  PublicationType,
  TeamMember,
} from '../../types/portfolio'
import { ImageUploader } from './ImageUploader'
import { safeHref, safeImageSrc } from '../../utils/security'

const PUB_TYPES: PublicationType[] = ['Journal Article', 'Review', 'Book Chapter', 'Preprint', 'Conference']
const PARTNER_TYPES: PartnerType[] = ['University', 'Research Lab', 'Biotech Company', 'Hospital / Clinical']
const NEWS_CATEGORIES: NewsCategory[] = ['Publication', 'Collaboration', 'Conference', 'Milestone', 'Grant']

export const PublicationsEditor: React.FC = () => {
  const { data, upsertPublication, deletePublication } = useSite()
  const [editing, setEditing] = useState<Publication | null>(null)
  const [savedMsg, setSavedMsg] = useState('')

  const blank = (): Publication => ({
    id: uid('pub'),
    title: '',
    authors: 'Sarvananda L., ',
    journal: '',
    year: new Date().getFullYear(),
    volume: '',
    doi: '',
    url: '',
    fieldId: data.profile.fields[0]?.id || 'natural-products',
    type: 'Journal Article',
    abstract: '',
    coverImage: '',
    featured: false,
    citations: 0,
  })

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.title.trim()) return
    upsertPublication({
      ...editing,
      year: Number(editing.year) || new Date().getFullYear(),
      citations: Number(editing.citations) || 0,
      url:
        editing.url.trim() ||
        (editing.doi?.trim()
          ? `https://doi.org/${editing.doi.trim().replace(/^https?:\/\/doi\.org\//i, '')}`
          : '#'),
    })
    setEditing(null)
    setSavedMsg('Publication saved! Live on the Publications tab.')
    setTimeout(() => setSavedMsg(''), 2500)
  }

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Publications ({data.publications.length})
          </h2>
          <p className="text-xs text-navy-500">
            Upload optional cover images / graphical abstracts, edit any field, or delete papers anytime.
          </p>
        </div>
        <button onClick={() => setEditing(blank())} className="btn-amber shrink-0 whitespace-nowrap !text-xs">
          <Plus className="h-4 w-4" /> Add Publication
        </button>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-tealbio-600/30 bg-tealbio-50 px-4 py-2.5 text-xs font-semibold text-tealbio-700">
          <Check className="h-4 w-4" /> {savedMsg}
        </div>
      )}

      {editing && (
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-indigoacc-600/30 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between border-b border-ice-200 pb-3">
            <h3 className="font-display text-lg font-bold text-navy-900">
              {data.publications.some((p) => p.id === editing.id) ? 'Edit Publication' : 'New Publication'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="p-1 text-navy-400 hover:text-navy-900">
              <X className="h-4 w-4" />
            </button>
          </div>

          <ImageUploader
            label="Paper Cover / Graphical Abstract (Optional)"
            hint="Upload diagram, journal figure, or leave blank for clean text card"
            value={editing.coverImage}
            aspect="landscape"
            maxDim={1280}
            folder="papers"
            onChange={(url) => setEditing({ ...editing, coverImage: url })}
          />

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-bold text-navy-700">Title *</label>
              <input required className="input-ice" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Year *</label>
              <input type="number" required className="input-ice font-mono" value={editing.year} onChange={(e) => setEditing({ ...editing, year: Number(e.target.value) })} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Authors *</label>
              <input required className="input-ice" value={editing.authors} onChange={(e) => setEditing({ ...editing, authors: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Journal / Venue *</label>
              <input required className="input-ice" value={editing.journal} onChange={(e) => setEditing({ ...editing, journal: e.target.value })} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Domain</label>
              <select className="input-ice" value={editing.fieldId} onChange={(e) => setEditing({ ...editing, fieldId: e.target.value })}>
                {data.profile.fields.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Type</label>
              <select className="input-ice" value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value as PublicationType })}>
                {PUB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Volume / Issue</label>
              <input className="input-ice" value={editing.volume || ''} onChange={(e) => setEditing({ ...editing, volume: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Citations</label>
              <input type="number" min={0} className="input-ice font-mono" value={editing.citations ?? 0} onChange={(e) => setEditing({ ...editing, citations: Number(e.target.value) })} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">DOI</label>
              <input className="input-ice font-mono text-xs" value={editing.doi || ''} onChange={(e) => setEditing({ ...editing, doi: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-navy-700">Paper Link (URL)</label>
              <input className="input-ice" value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-navy-700">Short Abstract</label>
            <textarea rows={2} className="input-ice" value={editing.abstract || ''} onChange={(e) => setEditing({ ...editing, abstract: e.target.value })} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-navy-900">
              <input type="checkbox" checked={Boolean(editing.featured)} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} className="h-4 w-4 rounded accent-ambercta-600" />
              Highlight as Breakthrough / Featured
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-ice !text-xs">Cancel</button>
              <button type="submit" className="btn-navy !text-xs">Save Publication</button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {[...data.publications]
          .sort((a, b) => b.year - a.year)
          .map((pub) => {
            const img = safeImageSrc(pub.coverImage)
            return (
              <div key={pub.id} className="flex w-full min-w-0 flex-col justify-between gap-3 rounded-2xl border border-ice-200 bg-white p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3.5 overflow-hidden">
                  {img ? (
                    <img src={img} alt="" className="h-14 w-20 shrink-0 rounded-xl object-cover" />
                  ) : (
                    <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-ice-100 text-navy-400">
                      <ImageIcon className="h-4 w-4" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-navy-900 px-2 py-0.5 font-mono text-[10px] text-white">{pub.year}</span>
                      <span className="text-[11px] font-semibold text-tealbio-700">{pub.journal}</span>
                      {pub.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-ambercta-100 px-2 py-0.5 text-[10px] font-bold text-ambercta-700">
                          <Sparkles className="h-2.5 w-2.5" /> Featured
                        </span>
                      )}
                    </div>
                    <div className="mt-1 truncate font-display text-sm font-bold text-navy-900">{pub.title}</div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <a href={safeHref(pub.url)} target="_blank" rel="noreferrer" className="rounded-lg border border-ice-300 p-2 text-navy-500 hover:text-indigoacc-600" title="Open Link">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button onClick={() => setEditing({ ...pub })} className="rounded-lg border border-ice-300 p-2 text-navy-700 hover:border-indigoacc-600/40 hover:text-indigoacc-600" title="Edit">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete "${pub.title}"?`)) deletePublication(pub.id)
                    }}
                    className="rounded-lg border border-ice-300 p-2 text-navy-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
      </div>
    </div>
  )
}

export const TeamEditor: React.FC = () => {
  const { data, upsertTeamMember, deleteTeamMember } = useSite()
  const [editing, setEditing] = useState<TeamMember | null>(null)

  const blank = (): TeamMember => ({
    id: uid('tm'),
    name: '',
    role: 'Research Collaborator',
    affiliation: '',
    bio: '',
    focusArea: 'Natural Products',
    initials: '',
    photoUrl: '',
    isCore: false,
    links: { linkedin: '', googleScholar: '', researchGate: '', orcid: '' },
  })

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.name.trim()) return
    const autoInit = editing.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('')
    upsertTeamMember({ ...editing, initials: editing.initials.trim().toUpperCase() || autoInit || 'TM' })
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Team &amp; Collaborators ({data.team.length})
          </h2>
          <p className="text-xs text-navy-500">Upload headshots for every team member or collaborator, add bio &amp; profile links, edit or remove anytime.</p>
        </div>
        <button onClick={() => setEditing(blank())} className="btn-amber !text-xs">
          <Plus className="h-4 w-4" /> Add Member
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-indigoacc-600/30 bg-white p-6 shadow-card">
          <ImageUploader
            label="Member / Collaborator Photo (Optional)"
            hint="Square headshot looks best — auto-resized and saved locally"
            value={editing.photoUrl}
            aspect="square"
            maxDim={600}
            folder="team"
            onChange={(url) => setEditing({ ...editing, photoUrl: url })}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <input required className="input-ice" placeholder="Full Name *" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <input required className="input-ice" placeholder="Role / Title *" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} />
            <input maxLength={3} className="input-ice font-mono uppercase" placeholder="Initials (Auto)" value={editing.initials} onChange={(e) => setEditing({ ...editing, initials: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input className="input-ice" placeholder="Affiliation" value={editing.affiliation} onChange={(e) => setEditing({ ...editing, affiliation: e.target.value })} />
            <input className="input-ice" placeholder="Focus Area" value={editing.focusArea} onChange={(e) => setEditing({ ...editing, focusArea: e.target.value })} />
          </div>
          <textarea rows={2} className="input-ice" placeholder="Short bio / collaboration note" value={editing.bio} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <input className="input-ice text-xs" placeholder="LinkedIn URL" value={editing.links.linkedin || ''} onChange={(e) => setEditing({ ...editing, links: { ...editing.links, linkedin: e.target.value } })} />
            <input className="input-ice text-xs" placeholder="Google Scholar URL" value={editing.links.googleScholar || ''} onChange={(e) => setEditing({ ...editing, links: { ...editing.links, googleScholar: e.target.value } })} />
            <input className="input-ice text-xs" placeholder="ResearchGate URL" value={editing.links.researchGate || ''} onChange={(e) => setEditing({ ...editing, links: { ...editing.links, researchGate: e.target.value } })} />
            <input className="input-ice text-xs" placeholder="ORCID URL" value={editing.links.orcid || ''} onChange={(e) => setEditing({ ...editing, links: { ...editing.links, orcid: e.target.value } })} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-navy-900">
              <input type="checkbox" checked={Boolean(editing.isCore)} onChange={(e) => setEditing({ ...editing, isCore: e.target.checked })} className="h-4 w-4 rounded accent-ambercta-600" />
              Core Collaborator Badge
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-ice !text-xs">Cancel</button>
              <button type="submit" className="btn-navy !text-xs">Save Member</button>
            </div>
          </div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {data.team.map((m) => {
          const photo = safeImageSrc(m.photoUrl)
          return (
            <div key={m.id} className="flex items-start justify-between gap-3 rounded-2xl border border-ice-200 bg-white p-4">
              <div className="flex items-center gap-3">
                {photo ? (
                  <img src={photo} alt={m.name} className="h-12 w-12 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 font-display text-sm font-bold text-tealbio-400">
                    {m.initials}
                  </div>
                )}
                <div>
                  <div className="font-display text-sm font-bold text-navy-900">{m.name}</div>
                  <div className="text-xs font-medium text-tealbio-700">{m.role}</div>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setEditing({ ...m, links: { ...m.links } })} className="rounded-lg border border-ice-300 p-1.5 text-navy-700 hover:text-indigoacc-600"><Pencil className="h-3.5 w-3.5" /></button>
                <button
                  onClick={() => {
                    if (window.confirm(`Remove "${m.name}"?`)) deleteTeamMember(m.id)
                  }}
                  className="rounded-lg border border-ice-300 p-1.5 text-navy-500 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export const PartnersEditor: React.FC = () => {
  const { data, upsertPartner, deletePartner } = useSite()
  const [editing, setEditing] = useState<PartnerCompany | null>(null)

  const blank = (): PartnerCompany => ({
    id: uid('pt'),
    name: '',
    type: 'Biotech Company',
    location: '',
    focus: '',
    since: '',
    url: 'https://',
    initials: '',
    logoUrl: '',
  })

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.name.trim()) return
    const autoInit = editing.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('')
    upsertPartner({ ...editing, initials: editing.initials.trim().toUpperCase() || autoInit || 'PL' })
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Companies &amp; Labs ({data.partners.length})
          </h2>
          <p className="text-xs text-navy-500">Upload partner logos (PNG transparency supported), edit details, or remove organizations.</p>
        </div>
        <button onClick={() => setEditing(blank())} className="btn-amber !text-xs">
          <Plus className="h-4 w-4" /> Add Organization
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-indigoacc-600/30 bg-white p-6 shadow-card">
          <ImageUploader
            label="Organization Logo (Optional)"
            hint="Transparent PNG or WebP recommended"
            value={editing.logoUrl}
            aspect="square"
            keepTransparency
            maxDim={400}
            folder="partners"
            onChange={(url) => setEditing({ ...editing, logoUrl: url })}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <input required className="input-ice sm:col-span-2" placeholder="Organization Name *" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <select className="input-ice" value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value as PartnerType })}>
              {PARTNER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input className="input-ice" placeholder="Location" value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
            <input className="input-ice" placeholder="Website URL" value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} />
            <input className="input-ice" placeholder="Since / Label" value={editing.since || ''} onChange={(e) => setEditing({ ...editing, since: e.target.value })} />
          </div>
          <textarea rows={2} className="input-ice" placeholder="Collaboration focus..." value={editing.focus} onChange={(e) => setEditing({ ...editing, focus: e.target.value })} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-outline-ice !text-xs">Cancel</button>
            <button type="submit" className="btn-navy !text-xs">Save Organization</button>
          </div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {data.partners.map((p) => {
          const logo = safeImageSrc(p.logoUrl)
          return (
            <div key={p.id} className="flex items-start justify-between gap-3 rounded-2xl border border-ice-200 bg-white p-4">
              <div className="flex items-center gap-3">
                {logo ? (
                  <img src={logo} alt={p.name} className="h-12 w-12 rounded-xl border border-ice-200 object-contain p-1" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tealbio-50 font-display text-sm font-bold text-tealbio-700">
                    {p.initials}
                  </div>
                )}
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-indigoacc-600">{p.type}</div>
                  <div className="font-display text-sm font-bold text-navy-900">{p.name}</div>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setEditing({ ...p })} className="rounded-lg border border-ice-300 p-1.5 text-navy-700 hover:text-indigoacc-600"><Pencil className="h-3.5 w-3.5" /></button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete "${p.name}"?`)) deletePartner(p.id)
                  }}
                  className="rounded-lg border border-ice-300 p-1.5 text-navy-500 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export const ActivityEditor: React.FC = () => {
  const { data, upsertActivity, deleteActivity } = useSite()
  const [editing, setEditing] = useState<ActivityPost | null>(null)

  const blank = (): ActivityPost => ({
    id: uid('act'),
    title: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Publication',
    summary: '',
    link: '',
    coverImage: '',
    pinned: false,
  })

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.title.trim()) return
    upsertActivity(editing)
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Activity Feed ({data.activities.length})
          </h2>
          <p className="text-xs text-navy-500">Post milestones, talks, or new paper highlights with optional cover photos.</p>
        </div>
        <button onClick={() => setEditing(blank())} className="btn-amber !text-xs">
          <Plus className="h-4 w-4" /> New Dispatch
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-indigoacc-600/30 bg-white p-6 shadow-card">
          <ImageUploader
            label="Post Cover Image (Optional)"
            value={editing.coverImage}
            aspect="landscape"
            maxDim={1280}
            folder="activity"
            onChange={(url) => setEditing({ ...editing, coverImage: url })}
          />
          <div className="grid gap-4 sm:grid-cols-4">
            <input required className="input-ice sm:col-span-2" placeholder="Headline *" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            <input type="date" className="input-ice font-mono text-xs" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} />
            <select className="input-ice" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as NewsCategory })}>
              {NEWS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <textarea required rows={3} className="input-ice" placeholder="Summary *" value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} />
          <input className="input-ice" placeholder="External Link (optional)" value={editing.link || ''} onChange={(e) => setEditing({ ...editing, link: e.target.value })} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-navy-900">
              <input type="checkbox" checked={Boolean(editing.pinned)} onChange={(e) => setEditing({ ...editing, pinned: e.target.checked })} className="h-4 w-4 rounded accent-ambercta-600" />
              Pin as Spotlight
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-ice !text-xs">Cancel</button>
              <button type="submit" className="btn-navy !text-xs">Publish</button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {data.activities.map((a) => {
          const img = safeImageSrc(a.coverImage)
          return (
            <div key={a.id} className="flex w-full min-w-0 flex-col justify-between gap-3 rounded-2xl border border-ice-200 bg-white p-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
                {img && <img src={img} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" />}
                <div className="min-w-0 flex-1">
                  <div className="text-[11px]">
                    <span className="font-semibold text-tealbio-700">{a.category}</span> ·{' '}
                    <span className="font-mono text-navy-400">{a.date}</span>
                  </div>
                  <div className="truncate font-display text-sm font-bold text-navy-900">{a.title}</div>
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button onClick={() => setEditing({ ...a })} className="rounded-lg border border-ice-300 p-2 text-navy-700 hover:text-indigoacc-600"><Pencil className="h-3.5 w-3.5" /></button>
                <button
                  onClick={() => {
                    if (window.confirm(`Delete "${a.title}"?`)) deleteActivity(a.id)
                  }}
                  className="rounded-lg border border-ice-300 p-2 text-navy-500 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
