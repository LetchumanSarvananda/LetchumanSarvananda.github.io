import React, { useState } from 'react'
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { uid, useSite } from '../../context/SiteContext'
import { EducationItem, ExperienceItem, ReferenceItem } from '../../types/portfolio'

export const EducationEditor: React.FC = () => {
  const { data, upsertEducation, deleteEducation } = useSite()
  const [editing, setEditing] = useState<EducationItem | null>(null)
  const blank = (): EducationItem => ({ id: uid('edu'), degree: '', institution: '', location: '', period: '', details: '' })
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.degree.trim()) return
    upsertEducation(editing)
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-navy-900">Education ({data.education.length})</h2>
        <button onClick={() => setEditing(blank())} className="btn-amber !text-xs"><Plus className="h-4 w-4" /> Add Degree</button>
      </div>
      {editing && (
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-indigoacc-600/30 bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <input required className="input-ice" placeholder="Degree *" value={editing.degree} onChange={(e) => setEditing({ ...editing, degree: e.target.value })} />
            <input required className="input-ice" placeholder="Institution *" value={editing.institution} onChange={(e) => setEditing({ ...editing, institution: e.target.value })} />
            <input className="input-ice" placeholder="Location" value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
            <input className="input-ice" placeholder="Years / Period" value={editing.period} onChange={(e) => setEditing({ ...editing, period: e.target.value })} />
          </div>
          <textarea rows={2} className="input-ice" placeholder="Details" value={editing.details} onChange={(e) => setEditing({ ...editing, details: e.target.value })} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-outline-ice !text-xs">Cancel</button>
            <button type="submit" className="btn-navy !text-xs">Save</button>
          </div>
        </form>
      )}
      <div className="space-y-2.5">
        {data.education.map((edu) => (
          <div key={edu.id} className="flex items-start justify-between rounded-2xl border border-ice-200 bg-white p-4">
            <div>
              <span className="font-mono text-[11px] text-navy-400">{edu.period}</span>
              <div className="font-display text-sm font-bold text-navy-900">{edu.degree}</div>
              <div className="text-xs text-tealbio-700">{edu.institution} · {edu.location}</div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => setEditing({ ...edu })} className="rounded-lg border border-ice-300 p-2 text-navy-700 hover:text-indigoacc-600"><Pencil className="h-3.5 w-3.5" /></button>
              <button onClick={() => deleteEducation(edu.id)} className="rounded-lg border border-ice-300 p-2 text-navy-500 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export const ExperienceEditor: React.FC = () => {
  const { data, upsertExperience, deleteExperience } = useSite()
  const [editing, setEditing] = useState<ExperienceItem | null>(null)
  const [highlightsText, setHighlightsText] = useState('')
  const open = (item: ExperienceItem) => {
    setEditing({ ...item })
    setHighlightsText(item.highlights.join('\n'))
  }
  const blank = () => open({ id: uid('exp'), role: '', organization: '', location: '', period: '', current: false, summary: '', highlights: [] })
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.role.trim()) return
    upsertExperience({ ...editing, highlights: highlightsText.split('\n').map((s) => s.trim()).filter(Boolean) })
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-navy-900">Experience ({data.experience.length})</h2>
        <button onClick={blank} className="btn-amber !text-xs"><Plus className="h-4 w-4" /> Add Role</button>
      </div>
      {editing && (
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-indigoacc-600/30 bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <input required className="input-ice" placeholder="Role *" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} />
            <input required className="input-ice" placeholder="Organization *" value={editing.organization} onChange={(e) => setEditing({ ...editing, organization: e.target.value })} />
            <input className="input-ice" placeholder="Location" value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
            <input className="input-ice" placeholder="Period" value={editing.period} onChange={(e) => setEditing({ ...editing, period: e.target.value })} />
          </div>
          <textarea rows={2} className="input-ice" placeholder="Summary" value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} />
          <textarea rows={3} className="input-ice" placeholder="Highlights (one per line)" value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
          <div className="flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-navy-900">
              <input type="checkbox" checked={Boolean(editing.current)} onChange={(e) => setEditing({ ...editing, current: e.target.checked })} className="h-4 w-4 accent-ambercta-600" /> Current Position
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline-ice !text-xs">Cancel</button>
              <button type="submit" className="btn-navy !text-xs">Save</button>
            </div>
          </div>
        </form>
      )}
      <div className="space-y-2.5">
        {data.experience.map((exp) => (
          <div key={exp.id} className="flex items-start justify-between rounded-2xl border border-ice-200 bg-white p-4">
            <div>
              <span className="font-mono text-[11px] text-navy-400">{exp.period}</span>
              <div className="font-display text-sm font-bold text-navy-900">{exp.role}</div>
              <div className="text-xs text-tealbio-700">{exp.organization}</div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => open(exp)} className="rounded-lg border border-ice-300 p-2 text-navy-700 hover:text-indigoacc-600"><Pencil className="h-3.5 w-3.5" /></button>
              <button onClick={() => deleteExperience(exp.id)} className="rounded-lg border border-ice-300 p-2 text-navy-500 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export const ReferencesEditor: React.FC = () => {
  const { data, updateProfile, upsertReference, deleteReference } = useSite()
  const [editing, setEditing] = useState<ReferenceItem | null>(null)
  const blank = (): ReferenceItem => ({ id: uid('ref'), name: '', title: '', affiliation: '', relationship: 'Academic Referee', email: '', phone: '', profileUrl: '' })
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing || !editing.name.trim()) return
    upsertReference(editing)
    setEditing(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-navy-900">References ({data.references.length})</h2>
        <div className="flex gap-2">
          <button
            onClick={() => updateProfile({ ...data.profile, showReferencesPublicly: !data.profile.showReferencesPublicly })}
            className="btn-outline-ice !text-xs"
          >
            {data.profile.showReferencesPublicly ? <><Eye className="h-4 w-4 text-tealbio-600" /> Public</> : <><EyeOff className="h-4 w-4 text-ambercta-600" /> Hidden</>}
          </button>
          <button onClick={() => setEditing(blank())} className="btn-amber !text-xs"><Plus className="h-4 w-4" /> Add Reference</button>
        </div>
      </div>
      {editing && (
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-indigoacc-600/30 bg-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <input required className="input-ice" placeholder="Full Name *" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <input className="input-ice" placeholder="Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            <input className="input-ice" placeholder="Affiliation" value={editing.affiliation} onChange={(e) => setEditing({ ...editing, affiliation: e.target.value })} />
            <input className="input-ice" placeholder="Relationship" value={editing.relationship} onChange={(e) => setEditing({ ...editing, relationship: e.target.value })} />
            <input required type="email" className="input-ice" placeholder="Email *" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
            <input className="input-ice" placeholder="Phone" value={editing.phone || ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-outline-ice !text-xs">Cancel</button>
            <button type="submit" className="btn-navy !text-xs">Save</button>
          </div>
        </form>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {data.references.map((r) => (
          <div key={r.id} className="flex items-start justify-between rounded-2xl border border-ice-200 bg-white p-4">
            <div>
              <div className="font-mono text-[10px] uppercase text-indigoacc-600">{r.relationship}</div>
              <div className="font-display text-sm font-bold text-navy-900">{r.name}</div>
              <div className="text-xs text-navy-500">{r.email}</div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => setEditing({ ...r })} className="rounded-lg border border-ice-300 p-2 text-navy-700 hover:text-indigoacc-600"><Pencil className="h-3.5 w-3.5" /></button>
              <button onClick={() => deleteReference(r.id)} className="rounded-lg border border-ice-300 p-2 text-navy-500 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
