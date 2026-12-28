import React from 'react'
import {
  ArrowUpRight,
  Briefcase,
  Download,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { safeHref } from '../utils/security'

interface Props {
  onContact: () => void
}

export const BackgroundSection: React.FC<Props> = ({ onContact }) => {
  const { data } = useSite()
  const { profile } = data

  const handleDownloadCV = () => {
    if (profile.cvUrl) {
      window.open(safeHref(profile.cvUrl), '_blank', 'noopener,noreferrer')
    } else {
      window.print()
    }
  }

  return (
    <section className="relative min-h-[75vh] bg-ice-50 py-14 sm:py-20">
      <div className="pointer-events-none absolute inset-0 bg-ice-grid opacity-55 no-print" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="kicker-teal">Curriculum Vitae</span>
            <h1 className="mt-3 font-display text-4xl font-bold text-navy-900 sm:text-5xl">
              Education, Experience &amp; Referees
            </h1>
            <p className="mt-2 max-w-xl text-sm text-navy-600">{profile.bio}</p>
          </div>
          <button onClick={handleDownloadCV} className="btn-amber no-print shrink-0">
            <Download className="h-4 w-4" />
            {profile.cvUrl ? 'Download CV (PDF)' : 'Print / Save CV as PDF'}
          </button>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Education */}
          <div className="lg:col-span-5">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-tealbio-400">
                <GraduationCap className="h-5 w-5" />
              </div>
              <h2 className="font-display text-2xl font-bold text-navy-900">Education</h2>
            </div>
            <div className="space-y-4 border-l-2 border-ice-300 pl-5">
              {data.education.map((edu) => (
                <div key={edu.id} className="relative">
                  <span className="absolute -left-[27px] top-6 h-3 w-3 rounded-full border-2 border-ice-50 bg-tealbio-600" />
                  <div className="ice-card p-5">
                    <span className="rounded-full bg-tealbio-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-tealbio-700">
                      {edu.period}
                    </span>
                    <h3 className="mt-2.5 font-display text-lg font-bold text-navy-900">
                      {edu.degree}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-indigoacc-600">{edu.institution}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-navy-500">
                      <MapPin className="h-3 w-3" /> {edu.location}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-navy-600">{edu.details}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div className="lg:col-span-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigoacc-600 text-white">
                <Briefcase className="h-5 w-5" />
              </div>
              <h2 className="font-display text-2xl font-bold text-navy-900">Research Experience</h2>
            </div>
            <div className="space-y-4 border-l-2 border-ice-300 pl-5">
              {data.experience.map((exp) => (
                <div key={exp.id} className="relative">
                  <span
                    className={`absolute -left-[27px] top-6 h-3 w-3 rounded-full border-2 border-ice-50 ${
                      exp.current ? 'bg-ambercta-600' : 'bg-navy-900'
                    }`}
                  />
                  <div className="ice-card p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                          exp.current
                            ? 'bg-ambercta-100 text-ambercta-700'
                            : 'bg-ice-100 text-navy-700'
                        }`}
                      >
                        {exp.period}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-navy-500">
                        <MapPin className="h-3 w-3" /> {exp.location}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-display text-xl font-bold text-navy-900">
                      {exp.role}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-tealbio-700">{exp.organization}</p>
                    <p className="mt-2 text-sm leading-relaxed text-navy-600">{exp.summary}</p>
                    {exp.highlights.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-ice-200 pt-3.5">
                        {exp.highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-navy-700">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigoacc-600" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* References */}
        <div className="mt-20">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-tealbio-600" />
            <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">
              Academic &amp; Professional References
            </h2>
          </div>

          {profile.showReferencesPublicly ? (
            <div className="mt-7 grid gap-5 md:grid-cols-3">
              {data.references.map((ref) => (
                <article key={ref.id} className="ice-card flex flex-col justify-between p-6">
                  <div>
                    <span className="rounded-full bg-indigoacc-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigoacc-700">
                      {ref.relationship}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-bold text-navy-900">{ref.name}</h3>
                    <p className="mt-1 text-xs font-semibold text-tealbio-700">{ref.title}</p>
                    <p className="mt-1 text-xs text-navy-500">{ref.affiliation}</p>
                  </div>
                  <div className="mt-5 space-y-1.5 border-t border-ice-200 pt-4 text-xs text-navy-700">
                    <a href={`mailto:${ref.email}`} className="flex items-center gap-2 truncate hover:text-indigoacc-600">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-tealbio-600" />
                      <span className="truncate">{ref.email}</span>
                    </a>
                    {ref.phone && (
                      <div className="flex items-center gap-2 text-navy-500">
                        <Phone className="h-3.5 w-3.5 shrink-0 text-tealbio-600" /> {ref.phone}
                      </div>
                    )}
                    {ref.profileUrl && (
                      <a
                        href={safeHref(ref.profileUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 pt-1 font-bold text-indigoacc-600 hover:underline"
                      >
                        Profile <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-ice-200 bg-white p-8 text-center shadow-card">
              <p className="font-display text-xl font-bold text-navy-900">
                Reference details are provided upon direct request.
              </p>
              <button onClick={onContact} className="btn-amber mt-4 no-print">
                Request References
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
