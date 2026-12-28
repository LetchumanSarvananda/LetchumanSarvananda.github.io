export interface SocialLinks {
  linkedin?: string
  orcid?: string
  googleScholar?: string
  researchGate?: string
  website?: string
  email?: string
}

export interface ResearchField {
  id: string
  index: string
  name: string
  shortLabel: string
  description: string
  icon: 'leaf' | 'flask' | 'microscope' | 'atom' | 'waves'
  tags: string[]
}

export interface ResearcherProfile {
  name: string
  firstName: string
  lastName: string
  monogram: string
  heroBackdropWord: string
  title: string
  researcherType: string
  tagline: string
  bio: string
  location: string
  email: string
  phone: string
  orcidId: string
  availabilityStatus: string
  /** Optional external CV PDF link (falls back to Print / Save PDF on CV tab) */
  cvUrl?: string
  /** Uploaded data URL or static path */
  portraitUrl: string
  /** "framed" for standard photos, "cutout" for transparent PNG portraits */
  portraitMode: 'framed' | 'cutout'
  showReferencesPublicly: boolean
  links: SocialLinks
  fields: ResearchField[]
}

export type PublicationType = 'Journal Article' | 'Review' | 'Book Chapter' | 'Preprint' | 'Conference'

export interface Publication {
  id: string
  title: string
  authors: string
  journal: string
  year: number
  volume?: string
  doi?: string
  url: string
  fieldId: string
  type: PublicationType
  abstract?: string
  coverImage?: string
  featured?: boolean
  citations?: number
}

export interface TeamMember {
  id: string
  name: string
  role: string
  affiliation: string
  bio: string
  focusArea: string
  initials: string
  photoUrl?: string
  isCore?: boolean
  links: SocialLinks
}

export type PartnerType = 'University' | 'Research Lab' | 'Biotech Company' | 'Hospital / Clinical'

export interface PartnerCompany {
  id: string
  name: string
  type: PartnerType
  location: string
  focus: string
  since?: string
  url: string
  initials: string
  logoUrl?: string
}

export type NewsCategory = 'Publication' | 'Collaboration' | 'Conference' | 'Milestone' | 'Grant'

export interface ActivityPost {
  id: string
  title: string
  date: string
  category: NewsCategory
  summary: string
  link?: string
  coverImage?: string
  pinned?: boolean
}

export interface EducationItem {
  id: string
  degree: string
  institution: string
  location: string
  period: string
  details: string
}

export interface ExperienceItem {
  id: string
  role: string
  organization: string
  location: string
  period: string
  current?: boolean
  summary: string
  highlights: string[]
}

export interface ReferenceItem {
  id: string
  name: string
  title: string
  affiliation: string
  relationship: string
  email: string
  phone?: string
  profileUrl?: string
}

export interface Subscriber {
  id: string
  email: string
  name?: string
  topics: string[]
  subscribedAt: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  organization?: string
  subject: string
  message: string
  createdAt: string
  read: boolean
}

export interface AdminAuthRecord {
  salt: string
  hash: string
  updatedAt: string
  isDefault: boolean
}

export interface ClassAnnouncement {
  enabled: boolean
  badge: string
  title: string
  description: string
  dateTime: string
  venue: string
  seatsOrFee?: string
  ctaLabel: string
  ctaUrl: string
  posterImage?: string
  showOncePerSession: boolean
}

export interface SiteData {
  profile: ResearcherProfile
  classAnnouncement: ClassAnnouncement
  publications: Publication[]
  team: TeamMember[]
  partners: PartnerCompany[]
  activities: ActivityPost[]
  education: EducationItem[]
  experience: ExperienceItem[]
  references: ReferenceItem[]
  subscribers: Subscriber[]
  messages: ContactMessage[]
  adminAuth: AdminAuthRecord
  lastUpdated: string
}
