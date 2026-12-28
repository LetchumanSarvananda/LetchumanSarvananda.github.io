import React, { useRef, useState } from 'react'
import { Cloud, ImagePlus, Link2, Trash2, Upload } from 'lucide-react'
import { compressImageFile } from '../../utils/storage'
import { safeImageSrc } from '../../utils/security'
import { dataUrlToBlob, isSupabaseConfigured, uploadImageToSupabase } from '../../lib/supabase'

interface Props {
  label: string
  hint?: string
  value?: string
  onChange: (nextUrl: string) => void
  aspect?: 'square' | 'portrait' | 'landscape'
  keepTransparency?: boolean
  maxDim?: number
  folder?: string
}

export const ImageUploader: React.FC<Props> = ({
  label,
  hint,
  value,
  onChange,
  aspect = 'landscape',
  keepTransparency = false,
  maxDim = 1200,
  folder = 'media',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [urlMode, setUrlMode] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const defaultHint = isSupabaseConfigured
    ? 'Uploads directly to secure Supabase Cloud Storage CDN'
    : 'JPG, PNG or WebP — auto-compressed & saved locally (switches to Cloud when live)'

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErr('Please choose a valid image file (JPG, PNG, or WebP).')
      return
    }
    setBusy(true)
    setErr('')
    try {
      const dataUrl = await compressImageFile(file, {
        maxDim,
        quality: 0.85,
        keepTransparency,
      })

      if (isSupabaseConfigured) {
        const blob = dataUrlToBlob(dataUrl)
        const ext = blob.type.includes('webp')
          ? 'webp'
          : blob.type.includes('png')
          ? 'png'
          : 'jpg'
        const publicUrl = await uploadImageToSupabase(blob, folder, ext)
        onChange(publicUrl)
      } else {
        onChange(dataUrl)
      }
    } catch (uploadErr) {
      setErr(
        uploadErr instanceof Error ? uploadErr.message : 'Failed to process or upload image.'
      )
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const previewClass =
    aspect === 'square'
      ? 'h-20 w-20 rounded-2xl'
      : aspect === 'portrait'
      ? 'h-32 w-24 rounded-2xl'
      : 'h-24 w-40 rounded-xl'

  const previewSrc = safeImageSrc(value)

  return (
    <div className="rounded-2xl border border-ice-200 bg-ice-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-navy-900">
            {label}
            {isSupabaseConfigured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-tealbio-50 px-2 py-0.5 font-mono text-[9px] uppercase text-tealbio-700">
                <Cloud className="h-2.5 w-2.5" /> Cloud
              </span>
            )}
          </div>
          <div className="text-[11px] text-navy-500">{hint || defaultHint}</div>
        </div>
        <button
          type="button"
          onClick={() => setUrlMode((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full border border-ice-300 bg-white px-2.5 py-1 text-[11px] font-medium text-navy-700 hover:border-indigoacc-600/40 hover:text-indigoacc-600"
        >
          {urlMode ? <Upload className="h-3 w-3" /> : <Link2 className="h-3 w-3" />}
          {urlMode ? 'Upload File' : 'Paste URL'}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4">
        {previewSrc ? (
          <div className={`relative shrink-0 overflow-hidden border border-ice-200 bg-navy-900 ${previewClass}`}>
            <img src={previewSrc} alt="Preview" className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className={`flex shrink-0 items-center justify-center border border-dashed border-ice-300 bg-white text-navy-400 ${previewClass}`}>
            <ImagePlus className="h-6 w-6" />
          </div>
        )}

        <div className="min-w-[200px] flex-1 space-y-2">
          {urlMode ? (
            <input
              type="text"
              className="input-ice text-xs"
              placeholder="https://... or ./images/..."
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
            />
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
                className="btn-teal !px-4 !py-2 !text-xs disabled:opacity-60"
              >
                <Upload className="h-3.5 w-3.5" />
                {busy ? 'Uploading...' : value ? 'Replace Image' : 'Upload Image'}
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFile}
                className="hidden"
              />
            </div>
          )}

          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline"
            >
              <Trash2 className="h-3 w-3" /> Remove Image
            </button>
          )}
          {err && <div className="text-[11px] text-red-600">{err}</div>}
        </div>
      </div>
    </div>
  )
}
