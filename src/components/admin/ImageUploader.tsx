import { useRef, useState, type DragEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2, UploadCloud } from 'lucide-react'
import { ALLOWED_UPLOAD_TYPES, MAX_UPLOAD_BYTES } from '@/services/properties'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { Spinner } from '@/components/ui/Spinner'
import { cn } from '@/lib/cn'
import type { PropertyImage } from '@/types/property'

export interface PendingImage {
  key: string
  file: File
  preview: string
}

interface ImageUploaderProps {
  /** Images already persisted for this property (empty in create mode). */
  images: PropertyImage[]
  /** Files chosen but not yet uploaded — used in create mode and while offline. */
  pending: PendingImage[]
  uploading: boolean
  onAddFiles: (files: File[]) => void
  onRemovePending: (key: string) => void
  onRemoveImage: (imageId: number) => void
  onMoveImage: (imageId: number, direction: -1 | 1) => void
  onSetCover: (imageId: number) => void
}

/** Drag & drop uploader with preview, reorder, delete and cover selection (§18). */
export function ImageUploader({
  images,
  pending,
  uploading,
  onAddFiles,
  onRemovePending,
  onRemoveImage,
  onMoveImage,
  onSetCover,
}: ImageUploaderProps) {
  const { t } = useLanguage()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)
  const [rejected, setRejected] = useState<string[]>([])
  const [dragIndex, setDragIndex] = useState<number | null>(null)

  const accept = (fileList: FileList | null) => {
    if (!fileList) return
    const files = Array.from(fileList)
    const bad: string[] = []
    const good: File[] = []
    for (const file of files) {
      if (!ALLOWED_UPLOAD_TYPES.has(file.type)) bad.push(`${file.name} — unsupported format`)
      else if (file.size > MAX_UPLOAD_BYTES) bad.push(`${file.name} — over 4MB`)
      else good.push(file)
    }
    setRejected(bad)
    if (good.length) onAddFiles(good)
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(false)
    accept(event.dataTransfer.files)
  }

  /* Reordering by dragging a tile onto another tile's position. */
  const handleTileDrop = (targetIndex: number) => {
    if (dragIndex === null || dragIndex === targetIndex) return setDragIndex(null)
    const moved = images[dragIndex]
    if (moved) {
      const direction = targetIndex > dragIndex ? 1 : -1
      const steps = Math.abs(targetIndex - dragIndex)
      for (let i = 0; i < steps; i++) onMoveImage(moved.id, direction as -1 | 1)
    }
    setDragIndex(null)
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click()
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center transition-all duration-400',
          dragActive
            ? 'border-bronze-400 bg-bronze-100/50'
            : 'border-charcoal-900/15 bg-ivory-50/60 hover:border-bronze-400/60 hover:bg-bronze-100/25',
        )}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-bronze-100 text-bronze-500">
          {uploading ? <Spinner /> : <UploadCloud className="h-5 w-5" strokeWidth={1.6} />}
        </span>
        <p className="text-sm text-charcoal-600">{t('admin.propertyForm.uploadHint')}</p>
        <p className="text-[11px] uppercase tracking-[0.14em] text-charcoal-400">JPEG · PNG · WEBP · AVIF · max 4MB</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(event) => {
            accept(event.target.files)
            event.target.value = ''
          }}
        />
      </div>

      <AnimatePresence>
        {rejected.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-lg border border-rose-600/20 bg-rose-50 px-4 py-3 text-xs text-rose-700"
          >
            <p className="font-semibold">{t('errorStates.uploadErrorTitle')}</p>
            <ul className="mt-1 space-y-0.5">
              {rejected.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {images.length > 0 || pending.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <motion.li
              key={image.id}
              layout
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => handleTileDrop(index)}
              className={cn(
                'group relative overflow-hidden rounded-lg border bg-white',
                image.isFeatured ? 'border-bronze-400 ring-1 ring-bronze-400/40' : 'border-charcoal-900/10',
                dragIndex === index && 'opacity-50',
              )}
            >
              <img src={image.imageUrl} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />

              {image.isFeatured ? (
                <span className="absolute left-2 top-2 rounded-full bg-bronze-400 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-charcoal-900">
                  Cover
                </span>
              ) : null}

              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-charcoal-950/85 to-transparent p-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-within:opacity-100">
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Move left"
                    onClick={() => onMoveImage(image.id, -1)}
                    disabled={index === 0}
                    className="rounded bg-white/15 p-1 text-ivory-50 backdrop-blur transition-colors hover:bg-white/30 disabled:opacity-30"
                  >
                    <ArrowLeft className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move right"
                    onClick={() => onMoveImage(image.id, 1)}
                    disabled={index === images.length - 1}
                    className="rounded bg-white/15 p-1 text-ivory-50 backdrop-blur transition-colors hover:bg-white/30 disabled:opacity-30"
                  >
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
                <div className="flex gap-1">
                  {!image.isFeatured ? (
                    <button
                      type="button"
                      title={t('admin.propertyForm.setFeaturedImage')}
                      aria-label={t('admin.propertyForm.setFeaturedImage')}
                      onClick={() => onSetCover(image.id)}
                      className="rounded bg-white/15 p-1 text-bronze-200 backdrop-blur transition-colors hover:bg-white/30"
                    >
                      <Star className="h-3 w-3" />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    title={t('common.delete')}
                    aria-label={t('common.delete')}
                    onClick={() => onRemoveImage(image.id)}
                    className="rounded bg-white/15 p-1 text-rose-200 backdrop-blur transition-colors hover:bg-rose-500/60 hover:text-white"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </motion.li>
          ))}

          {pending.map((item) => (
            <motion.li
              key={item.key}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative overflow-hidden rounded-lg border border-dashed border-bronze-400/60 bg-white"
            >
              <img src={item.preview} alt="" className="aspect-[4/3] w-full object-cover opacity-70" />
              <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-charcoal-900/80 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-ivory-50">
                <ImagePlus className="h-2.5 w-2.5" />
                Queued
              </span>
              <button
                type="button"
                aria-label={t('common.delete')}
                onClick={() => onRemovePending(item.key)}
                className="absolute bottom-2 right-2 rounded bg-white/20 p-1 text-rose-100 backdrop-blur transition-colors hover:bg-rose-500/70 hover:text-white"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </motion.li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
