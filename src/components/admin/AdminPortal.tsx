import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  Cloud,
  CloudOff,
  Download,
  ExternalLink,
  GraduationCap,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  MailCheck,
  Megaphone,
  RefreshCw,
  RotateCcw,
  Rss,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Users,
} from 'lucide-react'
import { useSite } from '../../context/SiteContext'
import { ActivityEditor, PartnersEditor, PublicationsEditor, TeamEditor } from './CollectionEditors'
import { EducationEditor, ExperienceEditor, ReferencesEditor } from './BackgroundEditors'
import { ClassPopupEditor } from './ClassPopupEditor'
import { ImageUploader } from './ImageUploader'
import { ResearcherProfile } from '../../types/portfolio'
import { getPasswordStrength } from '../../utils/security'

type Tab =
  | 'overview'
  | 'profile'
  | 'publications'
  | 'team'
  | 'partners'
  | 'activity'
  | 'popup'
  | 'education'
  | 'experience'
  | 'references'
  | 'subscribers'
  | 'messages'
  | 'settings'

const SESSION_KEY = 'sarvananda_cms_session_exp'
const ATTEMPTS_KEY = 'sarvananda_cms_failed_attempts'
const LOCKOUT_KEY = 'sarvananda_cms_lockout_until'
const SESSION_DURATION_MS = 20 * 60 * 1000 // 20 min idle auto-lock
const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 30 * 1000 // 30s lockout after 5 wrong tries

interface Props {
  onExit: () => void
}

export const AdminPortal: React.FC<Props> = ({ onExit }) => {
  const {
    data,
    isCloudMode,
    cloudUserEmail,
    syncStatus,
    syncError,
    pushToCloud,
    signInCloud,
    signOutCloud,
    sendPasswordReset,
    updateProfile,
    deleteSubscriber,
    toggleMessageRead,
    deleteMessage,
    verifyAdminPassword,
    changeAdminPassword,
    importSiteData,
    resetToDemo,
  } = useSite()

  const [localAuthed, setLocalAuthed] = useState(() => {
    const exp = Number(sessionStorage.getItem(SESSION_KEY) || 0)
    return exp > Date.now()
  })
  const authed = isCloudMode ? Boolean(cloudUserEmail) : localAuthed

  const [emailInput, setEmailInput] = useState('')
  const [passInput, setPassInput] = useState('')
  const [authError, setAuthError] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [checking, setChecking] = useState(false)
  const [lockSeconds, setLockSeconds] = useState(0)

  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [profileDraft, setProfileDraft] = useState<ResearcherProfile>(data.profile)
  const [profileSaved, setProfileSaved] = useState(false)

  // Change password state
  const [curPw, setCurPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const [notice, setNotice] = useState('')
  const fileRef = useRef<HTMLInputElement | null>(null)

  const unread = useMemo(() => data.messages.filter((m) => !m.read).length, [data.messages])
  const strength = getPasswordStrength(newPw)

  // Lockout countdown ticker
  useEffect(() => {
    const tick = () => {
      const until = Number(localStorage.getItem(LOCKOUT_KEY) || 0)
      const remain = Math.max(0, Math.ceil((until - Date.now()) / 1000))
      setLockSeconds(remain)
    }
    tick()
    const id = window.setInterval(tick, 500)
    return () => window.clearInterval(id)
  }, [])

  // Idle auto-lock session refresh
  useEffect(() => {
    if (!authed) return
    const refresh = () => {
      sessionStorage.setItem(SESSION_KEY, String(Date.now() + SESSION_DURATION_MS))
    }
    refresh()
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart']
    events.forEach((ev) => window.addEventListener(ev, refresh, { passive: true }))
    const checker = window.setInterval(() => {
      if (isCloudMode) return
      const exp = Number(sessionStorage.getItem(SESSION_KEY) || 0)
      if (Date.now() > exp) {
        sessionStorage.removeItem(SESSION_KEY)
        setLocalAuthed(false)
        setAuthError('Session auto-locked after 20 minutes of inactivity.')
      }
    }, 15_000)
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, refresh))
      window.clearInterval(checker)
    }
  }, [authed, isCloudMode])

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    if (lockSeconds > 0 || checking) return
    setChecking(true)
    setAuthError('')
    setAuthNotice('')

    if (isCloudMode) {
      const res = await signInCloud(emailInput, passInput)
      setChecking(false)
      if (res.ok) {
        setPassInput('')
      } else {
        setAuthError(res.error || 'Invalid email or password.')
      }
      return
    }

    const ok = await verifyAdminPassword(passInput)
    setChecking(false)
    if (ok) {
      localStorage.removeItem(ATTEMPTS_KEY)
      localStorage.removeItem(LOCKOUT_KEY)
      sessionStorage.setItem(SESSION_KEY, String(Date.now() + SESSION_DURATION_MS))
      setLocalAuthed(true)
      setPassInput('')
    } else {
      const tries = Number(localStorage.getItem(ATTEMPTS_KEY) || 0) + 1
      if (tries >= MAX_ATTEMPTS) {
        localStorage.setItem(LOCKOUT_KEY, String(Date.now() + LOCKOUT_MS))
        localStorage.setItem(ATTEMPTS_KEY, '0')
        setLockSeconds(Math.ceil(LOCKOUT_MS / 1000))
        setAuthError('Too many failed attempts. Temporarily locked for 30 seconds.')
      } else {
        localStorage.setItem(ATTEMPTS_KEY, String(tries))
        setAuthError(`Incorrect password. ${MAX_ATTEMPTS - tries} attempts remaining before cooldown.`)
      }
    }
  }

  const handleForgotPassword = async () => {
    if (!emailInput.trim()) {
      setAuthError('Enter your admin email address first, then click Forgot Password.')
      return
    }
    setAuthError('')
    const res = await sendPasswordReset(emailInput)
    if (res.ok) {
      setAuthNotice('Password reset link sent to your email!')
    } else {
      setAuthError(res.error || 'Could not send reset email.')
    }
  }

  const logout = async () => {
    if (isCloudMode) {
      await signOutCloud()
    } else {
      sessionStorage.removeItem(SESSION_KEY)
      setLocalAuthed(false)
    }
    setPassInput('')
  }

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    updateProfile(profileDraft)
    setProfileSaved(true)
    setTimeout(() => setProfileSaved(false), 2500)
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwMsg(null)
    if (newPw !== confirmPw) {
      setPwMsg({ ok: false, text: 'New password and confirmation do not match.' })
      return
    }
    const res = await changeAdminPassword(curPw, newPw)
    if (res.ok) {
      setCurPw('')
      setNewPw('')
      setConfirmPw('')
      setPwMsg({
        ok: true,
        text: 'Password updated securely with a new random salt & SHA-256 hash!',
      })
    } else {
      setPwMsg({ ok: false, text: res.error || 'Could not update password.' })
    }
  }

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `sarvananda-portfolio-backup-${data.lastUpdated}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const res = importSiteData(String(reader.result || ''))
      setNotice(res.ok ? 'Backup imported!' : res.error || 'Import failed.')
      setTimeout(() => setNotice(''), 3000)
    }
    reader.readAsText(file)
  }

  const exportCsv = () => {
    const rows = [
      ['Email', 'Name', 'Topics', 'Subscribed At'],
      ...data.subscribers.map((s) => [s.email, s.name || '', s.topics.join(' | '), s.subscribedAt]),
    ]
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'research-subscribers.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  /* ------------------------------ LOGIN GATE ------------------------------ */
  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-900 px-5 text-white">
        <div className="pointer-events-none fixed inset-0 bg-navy-grid opacity-50" />
        <div className="relative w-full max-w-md rounded-3xl border border-white/15 bg-navy-800/95 p-8 shadow-2xl backdrop-blur-md">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tealbio-600/20 text-tealbio-400 ring-1 ring-tealbio-400/30">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold">Owner Portal</h1>
          <p className="mt-2 text-sm text-white/65">
            {isCloudMode
              ? 'Secured with Supabase Auth — changes sync live for every visitor worldwide.'
              : 'Local Prototype Mode — salted SHA-256 verification with brute-force cooldown & 20-min auto-lock.'}
          </p>

          <form onSubmit={login} className="mt-6 space-y-4">
            {isCloudMode && (
              <div>
                <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-tealbio-400">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  autoFocus
                  className="input-navy py-3"
                  placeholder="owner@domain.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-tealbio-400">
                Password
              </label>
              <input
                type="password"
                autoFocus={!isCloudMode}
                disabled={lockSeconds > 0}
                className="input-navy py-3 disabled:opacity-50"
                placeholder="Enter owner password..."
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
              />
            </div>

            {authNotice && (
              <div className="rounded-xl border border-tealbio-400/35 bg-tealbio-600/20 px-3.5 py-2.5 text-xs text-tealbio-100">
                {authNotice}
              </div>
            )}

            {authError && (
              <div className="rounded-xl border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={lockSeconds > 0 || checking}
              className="btn-amber w-full !py-3 disabled:opacity-60"
            >
              {lockSeconds > 0
                ? `Locked (${lockSeconds}s)`
                : checking
                ? 'Verifying...'
                : 'Sign In to CMS'}
            </button>

            {isCloudMode && (
              <button
                type="button"
                onClick={handleForgotPassword}
                className="w-full text-center text-xs font-medium text-tealbio-400 hover:underline"
              >
                Forgot password? Send email reset link
              </button>
            )}
          </form>

          <button
            onClick={onExit}
            className="mt-6 flex w-full items-center justify-center gap-2 text-xs text-white/60 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Public Portfolio
          </button>
        </div>
      </div>
    )
  }

  const navItems: Array<{ id: Tab; label: string; icon: React.FC<{ className?: string }>; badge?: number }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile & Portrait', icon: User },
    { id: 'publications', label: 'Publications & Images', icon: BookOpen, badge: data.publications.length },
    { id: 'team', label: 'Team & Photos', icon: Users, badge: data.team.length },
    { id: 'partners', label: 'Companies & Logos', icon: Building2, badge: data.partners.length },
    { id: 'activity', label: 'Activity Feed', icon: Rss, badge: data.activities.length },
    { id: 'popup', label: 'Class / Event Popup', icon: Megaphone },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'references', label: 'References', icon: ShieldCheck },
    { id: 'subscribers', label: 'Subscribers', icon: Bell, badge: data.subscribers.length },
    { id: 'messages', label: 'Inbox', icon: Inbox, badge: unread || undefined },
    { id: 'settings', label: 'Security & Backup', icon: Settings },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-ice-50 text-navy-900 lg:flex-row">
      {/* Deep Navy Admin Sidebar */}
      <aside className="flex w-full flex-col justify-between bg-navy-900 p-4 text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:p-5">
        <div className="sidebar-scroll flex-1 overflow-y-auto pr-1">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-tealbio-600 font-display text-sm font-bold text-white">
              {data.profile.monogram}
            </div>
            <div>
              <div className="font-display text-sm font-bold">Owner CMS</div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-tealbio-400">
                Hidden Admin Portal
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id)
                    if (item.id === 'profile') setProfileDraft(data.profile)
                  }}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-indigoacc-600 text-white font-semibold'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${active ? 'bg-white/20' : 'bg-white/10'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
          <button onClick={onExit} className="flex w-full items-center justify-center gap-2 rounded-xl bg-tealbio-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-tealbio-700">
            <ExternalLink className="h-3.5 w-3.5" /> View Live Site
          </button>
          <button onClick={logout} className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-1.5 text-xs text-white/60 transition hover:bg-white/5 hover:text-white">
            <LogOut className="h-3.5 w-3.5" /> Lock &amp; Sign Out
          </button>
        </div>
      </aside>

      {/* Soft Ice White Main Workspace */}
      <main className="min-w-0 flex-1 overflow-x-hidden p-5 sm:p-7 lg:p-8">
        <div className="mx-auto w-full min-w-0 max-w-5xl">
          {/* Prompt client to change initial default password (prototype mode only) */}
          {!isCloudMode && data.adminAuth.isDefault && activeTab !== 'settings' && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ambercta-600/35 bg-ambercta-50 px-4 py-3 text-xs text-ambercta-700">
              <div className="flex min-w-0 items-center gap-2 font-medium">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span className="min-w-0">
                  Local Prototype Mode: you are using the initial setup password. Connect Supabase (see DEPLOY_GUIDE.md) before going live publicly.
                </span>
              </div>
              <button
                onClick={() => setActiveTab('settings')}
                className="shrink-0 whitespace-nowrap rounded-full bg-ambercta-600 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-ambercta-700"
              >
                Change Password
              </button>
            </div>
          )}

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-ice-200 pb-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {isCloudMode ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-tealbio-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-tealbio-700 ring-1 ring-tealbio-600/20">
                    <Cloud className="h-3 w-3" />
                    {syncStatus === 'saving'
                      ? 'Syncing to Cloud...'
                      : syncStatus === 'saved'
                      ? 'Cloud Synced Live'
                      : syncStatus === 'error'
                      ? `Sync Error: ${syncError}`
                      : `Live · ${cloudUserEmail}`}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ice-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-navy-600">
                    <CloudOff className="h-3 w-3" />
                    Prototype Mode (Local IndexedDB)
                  </span>
                )}
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold text-navy-900 sm:text-3xl">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {isCloudMode && (
                <button
                  onClick={async () => {
                    const res = await pushToCloud()
                    setNotice(res.ok ? 'All content synced live to Supabase!' : res.error || 'Sync failed.')
                    setTimeout(() => setNotice(''), 3000)
                  }}
                  className="btn-teal shrink-0 whitespace-nowrap !text-xs"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncStatus === 'saving' ? 'animate-spin' : ''}`} />
                  Sync Now
                </button>
              )}
              <button onClick={onExit} className="btn-outline-ice shrink-0 whitespace-nowrap !text-xs">
                <ArrowLeft className="h-3.5 w-3.5" /> Public Site
              </button>
            </div>
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: 'Publications', value: data.publications.length, tab: 'publications' as Tab, color: 'text-navy-900' },
                  { label: 'Team & Photos', value: data.team.length, tab: 'team' as Tab, color: 'text-tealbio-600' },
                  { label: 'Partner Logos', value: data.partners.length, tab: 'partners' as Tab, color: 'text-indigoacc-600' },
                  { label: 'Unread Inbox', value: unread, tab: 'messages' as Tab, color: 'text-ambercta-600' },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    onClick={() => setActiveTab(stat.tab)}
                    className="ice-card p-5 text-left"
                  >
                    <div className="font-mono text-[10px] uppercase tracking-widest text-navy-500">
                      {stat.label}
                    </div>
                    <div className={`mt-2 font-display text-4xl font-bold ${stat.color}`}>
                      {stat.value}
                    </div>
                  </button>
                ))}
              </div>

              <div className="rounded-3xl bg-navy-900 p-6 text-white shadow-card">
                <h3 className="font-display text-xl font-bold">Quick Upload &amp; Edit Actions</h3>
                <p className="mt-1 text-xs text-white/70">
                  Manage his portrait photo, papers with optional images, collaborator photos, and partner logos directly.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button onClick={() => { setProfileDraft(data.profile); setActiveTab('profile') }} className="btn-amber !text-xs">Upload Hero Photo</button>
                  <button onClick={() => setActiveTab('publications')} className="btn-teal !text-xs">Add / Edit Paper</button>
                  <button onClick={() => setActiveTab('team')} className="btn-outline-navy !text-xs">Add Collaborator Photo</button>
                  <button onClick={() => setActiveTab('partners')} className="btn-outline-navy !text-xs">Add Company Logo</button>
                  <button onClick={() => setActiveTab('settings')} className="btn-outline-navy !text-xs"><KeyRound className="h-3.5 w-3.5" /> Change Password</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={saveProfile} className="space-y-5 rounded-2xl border border-ice-200 bg-white p-6 shadow-card">
              <ImageUploader
                label="Researcher Hero Portrait Photo"
                hint="Upload his real headshot (JPG/PNG) or transparent cutout PNG!"
                value={profileDraft.portraitUrl}
                aspect="portrait"
                keepTransparency
                maxDim={1200}
                folder="portrait"
                onChange={(url) => setProfileDraft({ ...profileDraft, portraitUrl: url })}
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-bold text-navy-700">Portrait Display:</span>
                <button
                  type="button"
                  onClick={() => setProfileDraft({ ...profileDraft, portraitMode: 'framed' })}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    profileDraft.portraitMode === 'framed' ? 'bg-indigoacc-600 text-white' : 'border border-ice-300 bg-white text-navy-700'
                  }`}
                >
                  Framed Card (Standard Photo)
                </button>
                <button
                  type="button"
                  onClick={() => setProfileDraft({ ...profileDraft, portraitMode: 'cutout' })}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    profileDraft.portraitMode === 'cutout' ? 'bg-indigoacc-600 text-white' : 'border border-ice-300 bg-white text-navy-700'
                  }`}
                >
                  Transparent Cutout PNG
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <input className="input-ice" placeholder="First Name" value={profileDraft.firstName} onChange={(e) => setProfileDraft({ ...profileDraft, firstName: e.target.value, name: `${e.target.value} ${profileDraft.lastName}`.trim() })} />
                <input className="input-ice" placeholder="Last Name" value={profileDraft.lastName} onChange={(e) => setProfileDraft({ ...profileDraft, lastName: e.target.value, name: `${profileDraft.firstName} ${e.target.value}`.trim() })} />
                <input className="input-ice font-mono uppercase" placeholder="Backdrop Word" value={profileDraft.heroBackdropWord} onChange={(e) => setProfileDraft({ ...profileDraft, heroBackdropWord: e.target.value })} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <input className="input-ice" placeholder="Researcher Headline" value={profileDraft.title} onChange={(e) => setProfileDraft({ ...profileDraft, title: e.target.value })} />
                <input className="input-ice" placeholder="Type of Researcher" value={profileDraft.researcherType} onChange={(e) => setProfileDraft({ ...profileDraft, researcherType: e.target.value })} />
              </div>
              <input className="input-ice" placeholder="Short Tagline" value={profileDraft.tagline} onChange={(e) => setProfileDraft({ ...profileDraft, tagline: e.target.value })} />
              <textarea rows={3} className="input-ice" placeholder="Biography" value={profileDraft.bio} onChange={(e) => setProfileDraft({ ...profileDraft, bio: e.target.value })} />

              <div className="grid gap-4 sm:grid-cols-2">
                <input className="input-ice" placeholder="Email" value={profileDraft.email} onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })} />
                <input className="input-ice" placeholder="Phone" value={profileDraft.phone} onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })} />
                <input className="input-ice" placeholder="Location" value={profileDraft.location} onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })} />
                <input className="input-ice font-mono" placeholder="ORCID ID" value={profileDraft.orcidId} onChange={(e) => setProfileDraft({ ...profileDraft, orcidId: e.target.value })} />
                <input className="input-ice" placeholder="LinkedIn URL" value={profileDraft.links.linkedin || ''} onChange={(e) => setProfileDraft({ ...profileDraft, links: { ...profileDraft.links, linkedin: e.target.value } })} />
                <input className="input-ice" placeholder="Google Scholar URL" value={profileDraft.links.googleScholar || ''} onChange={(e) => setProfileDraft({ ...profileDraft, links: { ...profileDraft.links, googleScholar: e.target.value } })} />
                <input className="input-ice" placeholder="ResearchGate URL" value={profileDraft.links.researchGate || ''} onChange={(e) => setProfileDraft({ ...profileDraft, links: { ...profileDraft.links, researchGate: e.target.value } })} />
                <input className="input-ice" placeholder="External CV PDF URL (optional — else Print PDF)" value={profileDraft.cvUrl || ''} onChange={(e) => setProfileDraft({ ...profileDraft, cvUrl: e.target.value })} />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold text-tealbio-700">
                  {profileSaved && <span className="inline-flex items-center gap-1"><Check className="h-4 w-4" /> Profile &amp; photo saved live!</span>}
                </span>
                <button type="submit" className="btn-navy">Save Profile &amp; Portrait</button>
              </div>
            </form>
          )}

          {activeTab === 'publications' && <PublicationsEditor />}
          {activeTab === 'team' && <TeamEditor />}
          {activeTab === 'partners' && <PartnersEditor />}
          {activeTab === 'activity' && <ActivityEditor />}
          {activeTab === 'popup' && <ClassPopupEditor />}
          {activeTab === 'education' && <EducationEditor />}
          {activeTab === 'experience' && <ExperienceEditor />}
          {activeTab === 'references' && <ReferencesEditor />}

          {activeTab === 'subscribers' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={exportCsv} className="btn-navy !text-xs"><Download className="h-4 w-4" /> Export CSV</button>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-ice-200 bg-white shadow-card">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-ice-200 bg-ice-50 font-mono text-[10px] uppercase text-navy-500">
                    <tr>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Topics</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ice-200">
                    {data.subscribers.map((s) => (
                      <tr key={s.id}>
                        <td className="px-4 py-3 font-semibold text-navy-900">{s.email}</td>
                        <td className="px-4 py-3 text-navy-600">{s.name || '—'}</td>
                        <td className="px-4 py-3 text-navy-600">{s.topics.join(', ')}</td>
                        <td className="px-4 py-3 font-mono text-navy-400">{s.subscribedAt}</td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => deleteSubscriber(s.id)} className="text-navy-400 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="space-y-3">
              {data.messages.map((m) => (
                <div key={m.id} className={`rounded-2xl border p-5 ${m.read ? 'border-ice-200 bg-white' : 'border-indigoacc-600/35 bg-indigoacc-50/40'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-navy-900">{m.subject}</h3>
                      <div className="text-xs text-navy-500">{m.name} ({m.email}) · {m.createdAt}</div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => toggleMessageRead(m.id)} className="rounded-lg border border-ice-300 bg-white p-2 text-navy-700 hover:text-indigoacc-600"><MailCheck className="h-4 w-4" /></button>
                      <button onClick={() => deleteMessage(m.id)} className="rounded-lg border border-ice-300 bg-white p-2 text-navy-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <p className="mt-2.5 text-sm text-navy-700">{m.message}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              {notice && (
                <div className="rounded-xl border border-tealbio-600/30 bg-tealbio-50 px-4 py-2.5 text-xs font-semibold text-tealbio-700">
                  {notice}
                </div>
              )}

              {/* Change Password Card */}
              <form onSubmit={handlePasswordChange} className="space-y-4 rounded-2xl border border-ice-200 bg-white p-6 shadow-card">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-tealbio-400">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-navy-900">Change Owner Password</h3>
                    <p className="text-xs text-navy-500">
                      Last updated: {data.adminAuth.updatedAt} · Stored as salted SHA-256 hash (never plaintext).
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-navy-700">Current Password</label>
                    <input type="password" required className="input-ice" value={curPw} onChange={(e) => setCurPw(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-navy-700">New Password (min 8 chars)</label>
                    <input type="password" required minLength={8} className="input-ice" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
                    {newPw && (
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ice-200">
                          <div
                            style={{ width: `${Math.min(100, (strength.score / 5) * 100)}%` }}
                            className={`h-full transition-all ${strength.color}`}
                          />
                        </div>
                        <span className="font-mono text-[10px] font-semibold text-navy-600">
                          {strength.label}
                        </span>
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-navy-700">Confirm New Password</label>
                    <input type="password" required minLength={8} className="input-ice" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
                  </div>
                </div>

                {pwMsg && (
                  <div className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${pwMsg.ok ? 'bg-tealbio-50 text-tealbio-700 border border-tealbio-600/25' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {pwMsg.text}
                  </div>
                )}

                <button type="submit" className="btn-amber !text-xs">Update Password</button>
              </form>

              {/* Honest Production Security Checklist */}
              <div className="rounded-2xl border border-indigoacc-600/20 bg-indigoacc-50/50 p-6">
                <div className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
                  <ShieldCheck className="h-5 w-5 text-indigoacc-600" />
                  Production Security Checklist (For Going Live)
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-navy-700">
                  <li>
                    <strong>Status:</strong>{' '}
                    {isCloudMode
                      ? 'Connected to Supabase Auth + Postgres Database + Storage CDN (Live Mode).'
                      : 'Prototype Mode — Supabase integration is ready in code; follow DEPLOY_GUIDE.md to add your 2 keys and go live.'}
                  </li>
                  <li><strong>Live protection (with Supabase):</strong> Email + password auth with recovery, owner-only Row-Level Security (RLS), public CDN image storage, and encrypted HTTPS via GitHub Pages.</li>
                  <li><strong>Prototype fallback protection:</strong> Salted SHA-256 hashed password, 5-try cooldown, 20-min idle auto-lock, and XSS-safe URL/image validation.</li>
                </ul>
              </div>

              {/* Backup */}
              <div className="rounded-2xl border border-ice-200 bg-white p-6 shadow-card">
                <h3 className="font-display text-lg font-bold text-navy-900">Backup &amp; Restore (JSON)</h3>
                <p className="mt-1 text-xs text-navy-500">Exports all content and uploaded images. Never contains plaintext passwords.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={exportJson} className="btn-navy !text-xs"><Download className="h-4 w-4" /> Export Backup JSON</button>
                  <button onClick={() => fileRef.current?.click()} className="btn-outline-ice !text-xs"><Upload className="h-4 w-4" /> Import Backup JSON</button>
                  <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
                  <button
                    onClick={() => {
                      if (window.confirm('Reset all content and uploaded images back to default sample?')) {
                        resetToDemo()
                        setNotice('Sample data restored.')
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700"
                  >
                    <RotateCcw className="h-4 w-4" /> Reset Demo Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
