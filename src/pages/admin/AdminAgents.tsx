import { useEffect, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { Mail, Pencil, Phone, Plus, Trash2, UserRound } from 'lucide-react'
import { agentService, type AgentInput } from '@/services/agents'
import { useLanguage } from '@/lib/i18n/LanguageProvider'
import { Skeleton, Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog, Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import type { Agent } from '@/types/property'

const EMPTY: AgentInput = { name: '', email: '', phone: '', whatsapp: '', photoUrl: '', bio: '' }

export default function AdminAgents() {
  const { t } = useLanguage()
  const toast = useToast()
  const [items, setItems] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<{ id: number | null; values: AgentInput } | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Agent | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    agentService
      .list()
      .then(setItems)
      .finally(() => setLoading(false))
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!editing) return
    setSaving(true)
    try {
      if (editing.id === null) {
        const created = await agentService.create(editing.values)
        setItems((prev) => [...prev, created])
      } else {
        const updated = await agentService.update(editing.id, editing.values)
        setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      }
      toast.push(t('common.save'))
      setEditing(null)
    } catch (error) {
      toast.push(error instanceof Error ? error.message : t('common.error'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    const target = pendingDelete
    setPendingDelete(null)
    try {
      await agentService.remove(target.id)
      setItems((prev) => prev.filter((item) => item.id !== target.id))
      toast.push(t('common.delete'))
    } catch (error) {
      toast.push(error instanceof Error ? error.message : t('common.error'), 'error')
    }
  }

  const field = (key: keyof AgentInput, label: string, type = 'text', required = false) => (
    <label className="block">
      <span className="label">{label}</span>
      <input
        type={type}
        required={required}
        value={editing?.values[key] ?? ''}
        onChange={(event) =>
          setEditing((prev) => (prev ? { ...prev, values: { ...prev.values, [key]: event.target.value } } : prev))
        }
        className="field-boxed"
      />
    </label>
  )

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-light text-charcoal-900">{t('admin.agents.title')}</h1>
          <p className="mt-1 text-sm text-charcoal-400">{items.length}</p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ id: null, values: EMPTY })}
          className="inline-flex items-center gap-2 rounded-full bg-charcoal-900 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory-100 transition-colors hover:bg-brown-600"
        >
          <Plus className="h-3.5 w-3.5" />
          {t('admin.agents.add')}
        </button>
      </header>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon={<UserRound className="h-6 w-6" />} title={t('admin.agents.title')} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((agent, index) => (
            <motion.li
              key={agent.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              className="group rounded-xl border border-charcoal-900/8 bg-white p-5 transition-shadow duration-500 hover:shadow-premium"
            >
              <div className="flex items-start gap-4">
                {agent.photoUrl ? (
                  <img src={agent.photoUrl} alt="" loading="lazy" className="h-14 w-14 rounded-full object-cover" />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-bronze-100 text-bronze-500">
                    <UserRound className="h-5 w-5" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg text-charcoal-900">{agent.name}</p>
                  <a
                    href={`mailto:${agent.email}`}
                    className="flex items-center gap-1.5 truncate text-xs text-charcoal-400 transition-colors hover:text-bronze-500"
                  >
                    <Mail className="h-3 w-3 shrink-0" />
                    {agent.email}
                  </a>
                  {agent.phone ? (
                    <a
                      href={`tel:${agent.phone}`}
                      className="flex items-center gap-1.5 text-xs text-charcoal-400 transition-colors hover:text-bronze-500"
                    >
                      <Phone className="h-3 w-3 shrink-0" />
                      {agent.phone}
                    </a>
                  ) : null}
                </div>
              </div>

              {agent.bio ? (
                <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-charcoal-600">{agent.bio}</p>
              ) : null}

              <div className="mt-5 flex items-center gap-2 border-t border-charcoal-900/6 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      id: agent.id,
                      values: {
                        name: agent.name,
                        email: agent.email,
                        phone: agent.phone,
                        whatsapp: agent.whatsapp,
                        photoUrl: agent.photoUrl,
                        bio: agent.bio,
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-900/12 px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] text-charcoal-600 transition-colors hover:border-bronze-400"
                >
                  <Pencil className="h-3 w-3" />
                  {t('admin.propertiesTable.edit')}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(agent)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-900/12 px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] text-charcoal-400 transition-colors hover:border-rose-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3 w-3" />
                  {t('common.delete')}
                </button>
              </div>
            </motion.li>
          ))}
        </ul>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.id === null ? t('admin.agents.add') : t('admin.propertiesTable.edit')}
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {field('name', t('admin.agents.name'), 'text', true)}
            {field('email', t('admin.agents.email'), 'email', true)}
            {field('phone', t('admin.agents.phone'))}
            {field('whatsapp', t('admin.agents.whatsapp'))}
          </div>
          {field('photoUrl', 'Photo URL', 'url')}
          <label className="block">
            <span className="label">{t('admin.agents.bio')}</span>
            <textarea
              rows={4}
              value={editing?.values.bio ?? ''}
              onChange={(event) =>
                setEditing((prev) => (prev ? { ...prev, values: { ...prev.values, bio: event.target.value } } : prev))
              }
              className="field-boxed resize-y"
            />
          </label>

          <div className="flex justify-end gap-3 border-t border-charcoal-900/8 pt-5">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-charcoal-900/15 px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] text-charcoal-600 transition-colors hover:border-charcoal-900/40"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-charcoal-900 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory-100 transition-colors hover:bg-brown-600 disabled:opacity-60"
            >
              {saving ? <Spinner /> : null}
              {t('common.save')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete?.name ?? ''}
        body="Removing an agent unassigns them from every property. This cannot be undone."
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
