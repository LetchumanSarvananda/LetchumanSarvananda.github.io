import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import {
  ActivityPost,
  ClassAnnouncement,
  ContactMessage,
  EducationItem,
  ExperienceItem,
  PartnerCompany,
  Publication,
  ReferenceItem,
  ResearcherProfile,
  SiteData,
  Subscriber,
  TeamMember,
} from '../types/portfolio'
import { INITIAL_SITE_DATA } from '../data/initialData'
import {
  clearSiteDataInDB,
  loadSiteDataFromDB,
  saveSiteDataToDB,
} from '../utils/storage'
import { hashPasswordWithSalt, verifyPasswordHash } from '../utils/security'
import { isSupabaseConfigured, PORTFOLIO_DOC_ID, supabase } from '../lib/supabase'

type SyncStatus = 'local' | 'idle' | 'saving' | 'saved' | 'error'

interface SiteContextValue {
  data: SiteData
  hydrated: boolean
  isCloudMode: boolean
  cloudUserEmail: string | null
  syncStatus: SyncStatus
  syncError: string
  pushToCloud: () => Promise<{ ok: boolean; error?: string }>
  signInCloud: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signOutCloud: () => Promise<void>
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>
  updateProfile: (profile: ResearcherProfile) => void
  updateClassAnnouncement: (announcement: ClassAnnouncement) => void
  upsertPublication: (pub: Publication) => void
  deletePublication: (id: string) => void
  upsertTeamMember: (member: TeamMember) => void
  deleteTeamMember: (id: string) => void
  upsertPartner: (partner: PartnerCompany) => void
  deletePartner: (id: string) => void
  upsertActivity: (post: ActivityPost) => void
  deleteActivity: (id: string) => void
  upsertEducation: (edu: EducationItem) => void
  deleteEducation: (id: string) => void
  upsertExperience: (exp: ExperienceItem) => void
  deleteExperience: (id: string) => void
  upsertReference: (ref: ReferenceItem) => void
  deleteReference: (id: string) => void
  addSubscriber: (sub: Omit<Subscriber, 'id' | 'subscribedAt'>) => { ok: boolean; duplicate?: boolean }
  deleteSubscriber: (id: string) => void
  addMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>) => void
  toggleMessageRead: (id: string) => void
  deleteMessage: (id: string) => void
  verifyAdminPassword: (candidate: string) => Promise<boolean>
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: boolean; error?: string }>
  importSiteData: (rawJson: string) => { ok: boolean; error?: string }
  resetToDemo: () => void
}

const SiteContext = createContext<SiteContextValue | null>(null)

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

const stamp = () => new Date().toISOString().split('T')[0]

/** Strips private/local fields before persisting public portfolio JSON to Supabase */
function extractPublicContent(site: SiteData) {
  return {
    profile: site.profile,
    classAnnouncement: site.classAnnouncement,
    publications: site.publications,
    team: site.team,
    partners: site.partners,
    activities: site.activities,
    education: site.education,
    experience: site.experience,
    references: site.references,
    lastUpdated: site.lastUpdated,
  }
}

function mergeWithDefaults(partial: Partial<SiteData>): SiteData {
  const authRecord =
    partial.adminAuth && partial.adminAuth.hash && partial.adminAuth.salt
      ? partial.adminAuth
      : INITIAL_SITE_DATA.adminAuth
  return {
    ...INITIAL_SITE_DATA,
    ...partial,
    adminAuth: authRecord,
    classAnnouncement: partial.classAnnouncement
      ? { ...INITIAL_SITE_DATA.classAnnouncement, ...partial.classAnnouncement }
      : INITIAL_SITE_DATA.classAnnouncement,
    profile: {
      ...INITIAL_SITE_DATA.profile,
      ...partial.profile,
      links: { ...INITIAL_SITE_DATA.profile.links, ...partial.profile?.links },
      fields: partial.profile?.fields?.length
        ? partial.profile.fields
        : INITIAL_SITE_DATA.profile.fields,
    },
  }
}

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<SiteData>(INITIAL_SITE_DATA)
  const [hydrated, setHydrated] = useState(false)
  const [cloudUserEmail, setCloudUserEmail] = useState<string | null>(null)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(isSupabaseConfigured ? 'idle' : 'local')
  const [syncError, setSyncError] = useState('')
  const saveTimerRef = useRef<number | null>(null)
  const skipNextCloudSave = useRef(true)

  // Fetch owner-only tables (subscribers & contact messages) when signed into Supabase
  const loadPrivateTables = useCallback(async () => {
    if (!supabase) return
    try {
      const [subsRes, msgsRes] = await Promise.all([
        supabase.from('subscribers').select('*').order('created_at', { ascending: false }),
        supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
      ])
      setData((prev) => ({
        ...prev,
        subscribers: subsRes.data
          ? subsRes.data.map((r) => ({
              id: r.id,
              email: r.email,
              name: r.name || undefined,
              topics: Array.isArray(r.topics) ? r.topics : ['Publications'],
              subscribedAt: String(r.created_at || stamp()).split('T')[0],
            }))
          : prev.subscribers,
        messages: msgsRes.data
          ? msgsRes.data.map((r) => ({
              id: r.id,
              name: r.name,
              email: r.email,
              organization: r.organization || undefined,
              subject: r.subject,
              message: r.message,
              read: Boolean(r.is_read),
              createdAt: String(r.created_at || stamp()).split('T')[0],
            }))
          : prev.messages,
      }))
    } catch {
      // ignore if user lacks access
    }
  }, [])

  // Initial load: Supabase first (when configured), otherwise local IndexedDB
  useEffect(() => {
    let alive = true

    async function init() {
      if (isSupabaseConfigured && supabase) {
        try {
          const [contentRes, sessionRes] = await Promise.all([
            supabase
              .from('portfolio_content')
              .select('content')
              .eq('id', PORTFOLIO_DOC_ID)
              .maybeSingle(),
            supabase.auth.getSession(),
          ])
          if (!alive) return

          if (contentRes.data?.content) {
            skipNextCloudSave.current = true
            setData(mergeWithDefaults(contentRes.data.content as Partial<SiteData>))
          } else {
            // Seed from local if available until owner clicks Sync to Cloud
            const local = await loadSiteDataFromDB()
            if (alive && local) {
              skipNextCloudSave.current = true
              setData(mergeWithDefaults(local))
            }
          }

          const email = sessionRes.data.session?.user?.email ?? null
          setCloudUserEmail(email)
          if (email) await loadPrivateTables()
          setHydrated(true)
          return
        } catch {
          if (!alive) return
          setSyncError('Could not reach Supabase; showing local fallback.')
        }
      }

      const saved = await loadSiteDataFromDB()
      if (!alive) return
      if (saved && saved.profile && Array.isArray(saved.publications)) {
        const cleaned = { ...(saved as SiteData & { adminPasscode?: string }) }
        delete cleaned.adminPasscode
        setData(mergeWithDefaults(cleaned))
      }
      setHydrated(true)
    }

    init()

    if (!supabase) return () => { alive = false }
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const email = session?.user?.email ?? null
      setCloudUserEmail(email)
      if (email) loadPrivateTables()
    })

    return () => {
      alive = false
      listener.subscription.unsubscribe()
    }
  }, [loadPrivateTables])

  // Persist locally to IndexedDB (always acts as fast cache / prototype store)
  useEffect(() => {
    if (!hydrated) return
    saveSiteDataToDB(data)
  }, [data, hydrated])

  const pushContentToSupabase = useCallback(async (snapshot: SiteData) => {
    if (!supabase) return { ok: false, error: 'Supabase is not configured.' }
    setSyncStatus('saving')
    setSyncError('')
    try {
      const { data: sessionData } = await supabase.auth.getSession()
      if (!sessionData.session?.user) {
        setSyncStatus('idle')
        return { ok: false, error: 'Please sign in as the owner to save to Supabase.' }
      }
      const { error } = await supabase.from('portfolio_content').upsert(
        {
          id: PORTFOLIO_DOC_ID,
          content: extractPublicContent(snapshot),
          updated_at: new Date().toISOString(),
          updated_by: sessionData.session.user.id,
        },
        { onConflict: 'id' }
      )
      if (error) {
        setSyncStatus('error')
        setSyncError(error.message)
        return { ok: false, error: error.message }
      }
      setSyncStatus('saved')
      return { ok: true }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Cloud sync failed.'
      setSyncStatus('error')
      setSyncError(msg)
      return { ok: false, error: msg }
    }
  }, [])

  // Auto-save public content changes to Supabase when owner is signed in
  useEffect(() => {
    if (!hydrated || !isSupabaseConfigured || !cloudUserEmail) return
    if (skipNextCloudSave.current) {
      skipNextCloudSave.current = false
      return
    }
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
    saveTimerRef.current = window.setTimeout(() => {
      pushContentToSupabase(data)
    }, 650)
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
    }
  }, [
    data.profile,
    data.classAnnouncement,
    data.publications,
    data.team,
    data.partners,
    data.activities,
    data.education,
    data.experience,
    data.references,
    hydrated,
    cloudUserEmail,
    pushContentToSupabase,
  ])

  const pushToCloud = useCallback(() => pushContentToSupabase(data), [pushContentToSupabase, data])

  const signInCloud = useCallback(async (email: string, password: string) => {
    if (!supabase) return { ok: false, error: 'Supabase is not configured.' }
    const { data: res, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim(),
    })
    if (error) return { ok: false, error: error.message }
    setCloudUserEmail(res.user?.email ?? email.trim())
    await loadPrivateTables()
    return { ok: true }
  }, [loadPrivateTables])

  const signOutCloud = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setCloudUserEmail(null)
  }, [])

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!supabase) return { ok: false, error: 'Supabase is not configured.' }
    const redirectTo = `${window.location.origin}${window.location.pathname}#/admin`
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
    if (error) return { ok: false, error: error.message }
    return { ok: true }
  }, [])

  const updateProfile = useCallback((profile: ResearcherProfile) => {
    setData((prev) => ({ ...prev, profile, lastUpdated: stamp() }))
  }, [])

  const updateClassAnnouncement = useCallback((classAnnouncement: ClassAnnouncement) => {
    setData((prev) => ({ ...prev, classAnnouncement, lastUpdated: stamp() }))
  }, [])

  const upsertPublication = useCallback((pub: Publication) => {
    setData((prev) => {
      const exists = prev.publications.some((p) => p.id === pub.id)
      const publications = exists
        ? prev.publications.map((p) => (p.id === pub.id ? pub : p))
        : [pub, ...prev.publications]
      return { ...prev, publications, lastUpdated: stamp() }
    })
  }, [])

  const deletePublication = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      publications: prev.publications.filter((p) => p.id !== id),
      lastUpdated: stamp(),
    }))
  }, [])

  const upsertTeamMember = useCallback((member: TeamMember) => {
    setData((prev) => {
      const exists = prev.team.some((m) => m.id === member.id)
      const team = exists
        ? prev.team.map((m) => (m.id === member.id ? member : m))
        : [...prev.team, member]
      return { ...prev, team, lastUpdated: stamp() }
    })
  }, [])

  const deleteTeamMember = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      team: prev.team.filter((m) => m.id !== id),
      lastUpdated: stamp(),
    }))
  }, [])

  const upsertPartner = useCallback((partner: PartnerCompany) => {
    setData((prev) => {
      const exists = prev.partners.some((p) => p.id === partner.id)
      const partners = exists
        ? prev.partners.map((p) => (p.id === partner.id ? partner : p))
        : [...prev.partners, partner]
      return { ...prev, partners, lastUpdated: stamp() }
    })
  }, [])

  const deletePartner = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      partners: prev.partners.filter((p) => p.id !== id),
      lastUpdated: stamp(),
    }))
  }, [])

  const upsertActivity = useCallback((post: ActivityPost) => {
    setData((prev) => {
      const exists = prev.activities.some((a) => a.id === post.id)
      const activities = exists
        ? prev.activities.map((a) => (a.id === post.id ? post : a))
        : [post, ...prev.activities]
      return { ...prev, activities, lastUpdated: stamp() }
    })
  }, [])

  const deleteActivity = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== id),
      lastUpdated: stamp(),
    }))
  }, [])

  const upsertEducation = useCallback((edu: EducationItem) => {
    setData((prev) => {
      const exists = prev.education.some((e) => e.id === edu.id)
      const education = exists
        ? prev.education.map((e) => (e.id === edu.id ? edu : e))
        : [edu, ...prev.education]
      return { ...prev, education, lastUpdated: stamp() }
    })
  }, [])

  const deleteEducation = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      education: prev.education.filter((e) => e.id !== id),
      lastUpdated: stamp(),
    }))
  }, [])

  const upsertExperience = useCallback((exp: ExperienceItem) => {
    setData((prev) => {
      const exists = prev.experience.some((e) => e.id === exp.id)
      const experience = exists
        ? prev.experience.map((e) => (e.id === exp.id ? exp : e))
        : [exp, ...prev.experience]
      return { ...prev, experience, lastUpdated: stamp() }
    })
  }, [])

  const deleteExperience = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.filter((e) => e.id !== id),
      lastUpdated: stamp(),
    }))
  }, [])

  const upsertReference = useCallback((ref: ReferenceItem) => {
    setData((prev) => {
      const exists = prev.references.some((r) => r.id === ref.id)
      const references = exists
        ? prev.references.map((r) => (r.id === ref.id ? ref : r))
        : [...prev.references, ref]
      return { ...prev, references, lastUpdated: stamp() }
    })
  }, [])

  const deleteReference = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      references: prev.references.filter((r) => r.id !== id),
      lastUpdated: stamp(),
    }))
  }, [])

  const addSubscriber = useCallback(
    (sub: Omit<Subscriber, 'id' | 'subscribedAt'>) => {
      const cleanEmail = sub.email.trim().toLowerCase()
      if (data.subscribers.some((s) => s.email.toLowerCase() === cleanEmail)) {
        return { ok: false, duplicate: true }
      }
      const next: Subscriber = {
        ...sub,
        email: cleanEmail,
        id: uid('sub'),
        subscribedAt: stamp(),
      }
      setData((prev) => ({ ...prev, subscribers: [next, ...prev.subscribers] }))
      if (isSupabaseConfigured && supabase) {
        supabase
          .from('subscribers')
          .insert({ email: cleanEmail, name: sub.name || null, topics: sub.topics })
          .then(() => {})
      }
      return { ok: true }
    },
    [data.subscribers]
  )

  const deleteSubscriber = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      subscribers: prev.subscribers.filter((s) => s.id !== id),
    }))
    if (isSupabaseConfigured && supabase) {
      supabase.from('subscribers').delete().eq('id', id).then(() => {})
    }
  }, [])

  const addMessage = useCallback((msg: Omit<ContactMessage, 'id' | 'createdAt' | 'read'>) => {
    const next: ContactMessage = {
      ...msg,
      id: uid('msg'),
      createdAt: stamp(),
      read: false,
    }
    setData((prev) => ({ ...prev, messages: [next, ...prev.messages] }))
    if (isSupabaseConfigured && supabase) {
      supabase
        .from('contact_messages')
        .insert({
          name: msg.name,
          email: msg.email,
          organization: msg.organization || null,
          subject: msg.subject,
          message: msg.message,
        })
        .then(() => {})
    }
  }, [])

  const toggleMessageRead = useCallback((id: string) => {
    setData((prev) => {
      const target = prev.messages.find((m) => m.id === id)
      const nextRead = target ? !target.read : true
      if (isSupabaseConfigured && supabase) {
        supabase.from('contact_messages').update({ is_read: nextRead }).eq('id', id).then(() => {})
      }
      return {
        ...prev,
        messages: prev.messages.map((m) => (m.id === id ? { ...m, read: nextRead } : m)),
      }
    })
  }, [])

  const deleteMessage = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      messages: prev.messages.filter((m) => m.id !== id),
    }))
    if (isSupabaseConfigured && supabase) {
      supabase.from('contact_messages').delete().eq('id', id).then(() => {})
    }
  }, [])

  const verifyAdminPassword = useCallback(
    async (candidate: string) => {
      return verifyPasswordHash(candidate.trim(), data.adminAuth.hash, data.adminAuth.salt)
    },
    [data.adminAuth]
  )

  const changeAdminPassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const cleanNew = newPassword.trim()
      if (cleanNew.length < 8) {
        return { ok: false, error: 'New password must be at least 8 characters long.' }
      }
      if (isSupabaseConfigured && supabase && cloudUserEmail) {
        const { error: reauthErr } = await supabase.auth.signInWithPassword({
          email: cloudUserEmail,
          password: currentPassword.trim(),
        })
        if (reauthErr) return { ok: false, error: 'Current password is incorrect.' }
        const { error } = await supabase.auth.updateUser({ password: cleanNew })
        if (error) return { ok: false, error: error.message }
        setData((prev) => ({
          ...prev,
          adminAuth: { ...prev.adminAuth, updatedAt: stamp(), isDefault: false },
        }))
        return { ok: true }
      }

      const valid = await verifyPasswordHash(
        currentPassword.trim(),
        data.adminAuth.hash,
        data.adminAuth.salt
      )
      if (!valid) return { ok: false, error: 'Current password is incorrect.' }
      const { hash, salt } = await hashPasswordWithSalt(cleanNew)
      setData((prev) => ({
        ...prev,
        adminAuth: { hash, salt, updatedAt: stamp(), isDefault: false },
      }))
      return { ok: true }
    },
    [data.adminAuth, cloudUserEmail]
  )

  const importSiteData = useCallback((rawJson: string) => {
    try {
      const parsed = JSON.parse(rawJson) as SiteData
      if (!parsed.profile || !Array.isArray(parsed.publications)) {
        return { ok: false, error: 'JSON is missing required profile or publications fields.' }
      }
      setData((prev) => mergeWithDefaults({ ...parsed, adminAuth: parsed.adminAuth?.hash ? parsed.adminAuth : prev.adminAuth, lastUpdated: stamp() }))
      return { ok: true }
    } catch {
      return { ok: false, error: 'Invalid JSON file format.' }
    }
  }, [])

  const resetToDemo = useCallback(() => {
    clearSiteDataInDB()
    setData(INITIAL_SITE_DATA)
  }, [])

  return (
    <SiteContext.Provider
      value={{
        data,
        hydrated,
        isCloudMode: isSupabaseConfigured,
        cloudUserEmail,
        syncStatus,
        syncError,
        pushToCloud,
        signInCloud,
        signOutCloud,
        sendPasswordReset,
        updateProfile,
        updateClassAnnouncement,
        upsertPublication,
        deletePublication,
        upsertTeamMember,
        deleteTeamMember,
        upsertPartner,
        deletePartner,
        upsertActivity,
        deleteActivity,
        upsertEducation,
        deleteEducation,
        upsertExperience,
        deleteExperience,
        upsertReference,
        deleteReference,
        addSubscriber,
        deleteSubscriber,
        addMessage,
        toggleMessageRead,
        deleteMessage,
        verifyAdminPassword,
        changeAdminPassword,
        importSiteData,
        resetToDemo,
      }}
    >
      {children}
    </SiteContext.Provider>
  )
}

export function useSite() {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error('useSite must be used inside SiteProvider')
  return ctx
}
