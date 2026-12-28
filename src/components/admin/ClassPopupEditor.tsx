import React, { useState } from 'react'
import { Check, Eye, EyeOff, Megaphone } from 'lucide-react'
import { useSite } from '../../context/SiteContext'
import { ClassAnnouncement } from '../../types/portfolio'
import { ImageUploader } from './ImageUploader'

export const ClassPopupEditor: React.FC = () => {
  const { data, updateClassAnnouncement } = useSite()
  const [draft, setDraft] = useState<ClassAnnouncement>(data.classAnnouncement)
  const [saved, setSaved] = useState(false)

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    updateClassAnnouncement(draft)
    // Reset dismissal so the owner can immediately preview it on the live site
    sessionStorage.removeItem('sarvananda_class_popup_dismissed')
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <form
      onSubmit={save}
      className="w-full min-w-0 space-y-5 rounded-2xl border border-ice-200 bg-white p-6 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ice-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ambercta-100 text-ambercta-700">
            <Megaphone className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">
              Live Class / Workshop Popup
            </h2>
            <p className="text-xs text-navy-500">
              Toggle ON when taking classes, webinars, or workshops — visitors see a clean popup modal and a floating badge.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDraft((d) => ({ ...d, enabled: !d.enabled }))}
          className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
            draft.enabled
              ? 'bg-tealbio-600 text-white'
              : 'border border-ice-300 bg-ice-100 text-navy-600'
          }`}
        >
          {draft.enabled ? (
            <>
              <Eye className="h-4 w-4" /> Popup ON (Visible)
            </>
          ) : (
            <>
              <EyeOff className="h-4 w-4" /> Popup OFF (Hidden)
            </>
          )}
        </button>
      </div>

      <ImageUploader
        label="Class / Event Poster Image (Optional)"
        hint="Upload a banner or flyer — displayed cleanly at the top of the popup"
        value={draft.posterImage}
        aspect="landscape"
        maxDim={1200}
        folder="classes"
        onChange={(url) => setDraft({ ...draft, posterImage: url })}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-navy-700">Top Badge Label</label>
          <input
            className="input-ice"
            value={draft.badge}
            onChange={(e) => setDraft({ ...draft, badge: e.target.value })}
            placeholder="Upcoming Live Class"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-navy-700">Date &amp; Time</label>
          <input
            className="input-ice"
            value={draft.dateTime}
            onChange={(e) => setDraft({ ...draft, dateTime: e.target.value })}
            placeholder="Sat, Jan 18 · 6:00 PM IST"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-navy-700">Class / Event Title *</label>
        <input
          required
          className="input-ice"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-navy-700">Short Description *</label>
        <textarea
          required
          rows={3}
          className="input-ice"
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold text-navy-700">Mode / Venue</label>
          <input
            className="input-ice"
            value={draft.venue}
            onChange={(e) => setDraft({ ...draft, venue: e.target.value })}
            placeholder="Online via Zoom / University Hall"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-navy-700">Seats / Fee Note (optional)</label>
          <input
            className="input-ice"
            value={draft.seatsOrFee || ''}
            onChange={(e) => setDraft({ ...draft, seatsOrFee: e.target.value })}
            placeholder="Free / Limited Seats / Certificate"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-navy-700">Button Label</label>
          <input
            className="input-ice"
            value={draft.ctaLabel}
            onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })}
            placeholder="Register Now"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-navy-700">Registration Link (URL or #/contact)</label>
          <input
            className="input-ice"
            value={draft.ctaUrl}
            onChange={(e) => setDraft({ ...draft, ctaUrl: e.target.value })}
            placeholder="https://forms.gle/... or #/contact"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ice-200 pt-4">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-navy-800">
          <input
            type="checkbox"
            checked={draft.showOncePerSession}
            onChange={(e) => setDraft({ ...draft, showOncePerSession: e.target.checked })}
            className="h-4 w-4 rounded accent-indigoacc-600"
          />
          Auto-open once per browser session (after closing, visitors still get a small floating button)
        </label>

        <div className="flex items-center gap-3">
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-tealbio-700">
              <Check className="h-4 w-4" /> Saved! Open Public Site to preview.
            </span>
          )}
          <button type="submit" className="btn-amber">
            Save Popup Settings
          </button>
        </div>
      </div>
    </form>
  )
}
