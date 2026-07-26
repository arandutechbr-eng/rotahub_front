import { useEffect, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../components/ui/button'
import { Skeleton } from '../components/ui/skeleton'
import {
  createTollPlazaRequest,
  deleteTollPlazaRequest,
  listTollPlazasRequest,
  updateTollPlazaRequest,
} from '../services/api'
import type { TollPlaza } from '../types/tollPlaza'
import { cn } from '../lib/utils'

const decimalField = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, 'Obrigatório')
    .transform((raw) => Number(raw.replace(/\s/g, '').replace(',', '.')))
    .pipe(z.number().min(min).max(max))

const schema = z.object({
  code: z.string().trim().min(2, 'Informe o código').max(80),
  name: z.string().trim().min(2, 'Informe o nome').max(160),
  road: z.string().trim().max(160),
  concessionaire: z.string().trim().max(120),
  latitude: decimalField(-90, 90),
  longitude: decimalField(-180, 180),
  tariff_per_axle: decimalField(0.01, 500),
  is_active: z.boolean(),
  notes: z.string().trim().max(500).optional(),
})

type FormInput = z.input<typeof schema>
type FormOutput = z.output<typeof schema>

const emptyForm: FormInput = {
  code: '',
  name: '',
  road: '',
  concessionaire: '',
  latitude: '',
  longitude: '',
  tariff_per_axle: '',
  is_active: true,
  notes: '',
}

function money(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function extractError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const detail = (error as { response?: { data?: { detail?: unknown } } }).response?.data?.detail
    if (typeof detail === 'string') return detail
  }
  return 'Não foi possível salvar a praça.'
}

export function TollPlazasPage() {
  const [items, setItems] = useState<TollPlaza[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<TollPlaza | null>(null)
  const [showForm, setShowForm] = useState(false)

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues: emptyForm,
  })

  async function load(term = search) {
    setLoading(true)
    try {
      const page = await listTollPlazasRequest({ search: term, page_size: 100 })
      setItems(page.items)
    } catch {
      toast.error('Não foi possível carregar as praças.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function openCreate() {
    setEditing(null)
    form.reset(emptyForm)
    setShowForm(true)
  }

  function openEdit(plaza: TollPlaza) {
    setEditing(plaza)
    form.reset({
      code: plaza.code,
      name: plaza.name,
      road: plaza.road,
      concessionaire: plaza.concessionaire,
      latitude: String(plaza.latitude).replace('.', ','),
      longitude: String(plaza.longitude).replace('.', ','),
      tariff_per_axle: String(plaza.tariff_per_axle).replace('.', ','),
      is_active: plaza.is_active,
      notes: plaza.notes ?? '',
    })
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditing(null)
    form.reset(emptyForm)
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setSaving(true)
    try {
      const payload = {
        code: values.code,
        name: values.name,
        road: values.road,
        concessionaire: values.concessionaire,
        latitude: values.latitude,
        longitude: values.longitude,
        tariff_per_axle: values.tariff_per_axle,
        is_active: values.is_active,
        notes: values.notes || null,
      }
      if (editing) {
        await updateTollPlazaRequest(editing.id, payload)
        toast.success('Praça atualizada')
      } else {
        await createTollPlazaRequest(payload)
        toast.success('Praça cadastrada')
      }
      closeForm()
      await load()
    } catch (error) {
      toast.error(extractError(error))
    } finally {
      setSaving(false)
    }
  })

  async function handleDelete(plaza: TollPlaza) {
    if (!window.confirm(`Remover a praça "${plaza.name}"?`)) return
    try {
      await deleteTollPlazaRequest(plaza.id)
      toast.success('Praça removida')
      await load()
    } catch (error) {
      toast.error(extractError(error))
    }
  }

  async function toggleActive(plaza: TollPlaza) {
    try {
      await updateTollPlazaRequest(plaza.id, { is_active: !plaza.is_active })
      toast.success(plaza.is_active ? 'Praça desativada' : 'Praça ativada')
      await load()
    } catch (error) {
      toast.error(extractError(error))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">
            Cadastro
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink-950 dark:text-white">
            Praças de Pedágio
          </h1>
          <p className="mt-2 max-w-2xl text-ink-600 dark:text-ink-300">
            Cadastre e edite praças usadas na simulação de frete. Somente praças ativas entram no cálculo.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Nova praça
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') void load(search)
            }}
            placeholder="Buscar por nome, código, rodovia…"
            className="h-10 w-full rounded-lg border border-ink-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand-500 dark:border-ink-700 dark:bg-ink-900"
          />
        </label>
        <Button variant="secondary" onClick={() => void load(search)}>
          Buscar
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-xl border border-ink-200 bg-white p-4 dark:border-ink-800 dark:bg-ink-900"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink-950 dark:text-white">
              {editing ? 'Editar praça' : 'Nova praça'}
            </h2>
            <Button type="button" variant="ghost" size="sm" onClick={closeForm}>
              Cancelar
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Código" error={form.formState.errors.code?.message}>
              <input className={inputClass} placeholder="ex: sp330-perus" {...form.register('code')} />
            </Field>
            <Field label="Nome" error={form.formState.errors.name?.message}>
              <input className={inputClass} placeholder="Praça de Pedágio…" {...form.register('name')} />
            </Field>
            <Field label="Rodovia" error={form.formState.errors.road?.message}>
              <input className={inputClass} placeholder="SP-330…" {...form.register('road')} />
            </Field>
            <Field label="Concessionária" error={form.formState.errors.concessionaire?.message}>
              <input className={inputClass} placeholder="AutoBAn…" {...form.register('concessionaire')} />
            </Field>
            <Field label="Latitude" error={form.formState.errors.latitude?.message}>
              <input className={inputClass} inputMode="decimal" placeholder="-23,3861" {...form.register('latitude')} />
            </Field>
            <Field label="Longitude" error={form.formState.errors.longitude?.message}>
              <input className={inputClass} inputMode="decimal" placeholder="-46,8642" {...form.register('longitude')} />
            </Field>
            <Field label="Tarifa por eixo (R$)" error={form.formState.errors.tariff_per_axle?.message}>
              <input
                className={inputClass}
                inputMode="decimal"
                placeholder="4,60"
                {...form.register('tariff_per_axle')}
              />
            </Field>
            <Field label="Observações" error={form.formState.errors.notes?.message}>
              <input className={inputClass} placeholder="Opcional" {...form.register('notes')} />
            </Field>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink-700 dark:text-ink-200">
            <input type="checkbox" className="rounded border-ink-300" {...form.register('is_active')} />
            Praça ativa (entra na simulação)
          </label>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={closeForm}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Salvando…' : editing ? 'Salvar alterações' : 'Cadastrar'}
            </Button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-ink-100 bg-ink-50 text-xs uppercase tracking-wide text-ink-500 dark:border-ink-800 dark:bg-ink-950/50">
              <tr>
                <th className="px-4 py-3 font-semibold">Praça</th>
                <th className="px-4 py-3 font-semibold">Rodovia</th>
                <th className="px-4 py-3 font-semibold">Tarifa/eixo</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={index} className="border-b border-ink-100 dark:border-ink-800">
                    <td className="px-4 py-3" colSpan={5}>
                      <Skeleton className="h-5 w-full" />
                    </td>
                  </tr>
                ))}

              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-ink-500">
                    Nenhuma praça cadastrada.
                  </td>
                </tr>
              )}

              {!loading &&
                items.map((plaza) => (
                  <tr key={plaza.id} className="border-b border-ink-100 dark:border-ink-800">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink-900 dark:text-ink-100">{plaza.name}</p>
                      <p className="text-xs text-ink-500">
                        {plaza.code} · {plaza.concessionaire || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-ink-600 dark:text-ink-300">{plaza.road || '—'}</td>
                    <td className="px-4 py-3 font-medium">{money(plaza.tariff_per_axle)}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void toggleActive(plaza)}
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                          plaza.is_active
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400',
                        )}
                      >
                        {plaza.is_active ? 'Ativa' : 'Inativa'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(plaza)} title="Editar">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => void handleDelete(plaza)}
                          title="Remover"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

const inputClass =
  'mt-1 h-10 w-full rounded-lg border border-ink-200 bg-white px-3 text-sm outline-none focus:border-brand-500 dark:border-ink-700 dark:bg-ink-950'

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-ink-700 dark:text-ink-200">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}
