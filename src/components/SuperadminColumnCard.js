'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { updateRestaurantSuperadminAction } from '@/app/superadmin/actions'

export default function SuperadminColumnCard({ restaurant }) {
  const [isPending, startTransition] = useTransition()
  const [feedback, setFeedback] = useState(null)

  const [restaurantName, setRestaurantName] = useState(restaurant.name || '')
  const [ownerEmail, setOwnerEmail] = useState(restaurant.owner?.email || '')
  const [newPassword, setNewPassword] = useState('')
  const [whatsappPhone, setWhatsappPhone] = useState(
    restaurant.whatsappPhone || ''
  )
  const [isActive, setIsActive] = useState(Boolean(restaurant.isActive))
  const [statusLabel, setStatusLabel] = useState(
    restaurant.statusLabel || (restaurant.isActive ? 'Activo' : 'Desactivado')
  )

  const handleSave = (e) => {
    e.preventDefault()
    setFeedback(null)

    const formData = new FormData()
    formData.set('restaurantId', restaurant.id)
    formData.set('ownerId', restaurant.owner?.id || '')
    formData.set('restaurantName', restaurantName)
    formData.set('ownerEmail', ownerEmail)
    formData.set('newPassword', newPassword)
    formData.set('whatsappPhone', whatsappPhone)
    formData.set('isActive', String(isActive))
    formData.set('statusLabel', statusLabel)

    startTransition(async () => {
      const res = await updateRestaurantSuperadminAction(formData)
      if (res?.error) {
        setFeedback({ type: 'error', text: res.error })
      } else {
        setNewPassword('')
        setFeedback({ type: 'success', text: res?.success || 'Guardado' })
      }
    })
  }

  return (
    <form
      onSubmit={handleSave}
      className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-5 shadow-xl"
    >
      {/* Cabecera de la columna */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl font-black text-amber-500">
              {restaurant.name}
            </h2>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                isActive
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60'
                  : 'bg-rose-950/60 text-rose-300 border-rose-700/60'
              }`}
            >
              {statusLabel || (isActive ? 'Activo' : 'Desactivado')}
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            URL pública: /{restaurant.slug}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/${restaurant.slug}`}
            target="_blank"
            className="text-xs font-bold text-neutral-200 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 px-3.5 py-2 rounded-xl transition"
          >
            Ver Carta ↗
          </Link>
          <Link
            href={`/admin/manage/${restaurant.id}`}
            className="text-xs font-bold text-amber-400 bg-neutral-950 border border-neutral-800 hover:border-amber-500/50 px-3.5 py-2 rounded-xl transition"
          >
            Panel Local
          </Link>
        </div>
      </div>

      {/* Métricas: Productos, Categorías, Mes anterior y Mes actual */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3">
          <p className="text-[11px] text-neutral-400 font-semibold">Productos</p>
          <p className="text-xl font-black text-amber-500 mt-0.5">
            {restaurant.productCount}
          </p>
        </div>

        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3">
          <p className="text-[11px] text-neutral-400 font-semibold">
            Categorías
          </p>
          <p className="text-xl font-black text-neutral-100 mt-0.5">
            {restaurant.categoryCount}
          </p>
        </div>

        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3">
          <p className="text-[11px] text-neutral-400 font-semibold">
            Aperturas mes anterior ({restaurant.prevMonthLabel})
          </p>
          <p className="text-xl font-black text-neutral-200 mt-0.5">
            {restaurant.prevMonthVisits}
          </p>
        </div>

        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3">
          <p className="text-[11px] text-neutral-400 font-semibold">
            Aperturas mes actual ({restaurant.currentMonthLabel})
          </p>
          <p className="text-xl font-black text-emerald-400 mt-0.5">
            {restaurant.currentMonthVisits}
          </p>
        </div>
      </div>

      {/* Campos editables en formato columna */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
            Nombre del local
          </label>
          <input
            type="text"
            value={restaurantName}
            onChange={(e) => setRestaurantName(e.target.value)}
            required
            className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl p-3 text-sm outline-none transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
            Email de registro (Cuenta Admin)
          </label>
          <input
            type="email"
            value={ownerEmail}
            onChange={(e) => setOwnerEmail(e.target.value)}
            placeholder="correo@restaurante.com"
            className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl p-3 text-sm outline-none transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
            Contraseña (dejar vacío para mantener la actual, o escribir nueva)
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Nueva contraseña (mín. 6 caracteres)"
            className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl p-3 text-sm outline-none transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
            WhatsApp para pedidos del carrito (con código de país, ej: 549...)
          </label>
          <input
            type="text"
            value={whatsappPhone}
            onChange={(e) => setWhatsappPhone(e.target.value)}
            placeholder="5493826000000"
            className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl p-3 text-sm outline-none transition"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              Estado de cuenta Admin / Local
            </label>
            <button
              type="button"
              onClick={() => {
                const nextActive = !isActive
                setIsActive(nextActive)
                if (
                  statusLabel === 'Activo' ||
                  statusLabel === 'Desactivado' ||
                  !statusLabel.trim()
                ) {
                  setStatusLabel(nextActive ? 'Activo' : 'Desactivado')
                }
              }}
              className={`w-full py-3 px-4 rounded-xl text-xs font-black border transition ${
                isActive
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/70 hover:bg-emerald-900/60'
                  : 'bg-rose-950/60 text-rose-300 border-rose-700/70 hover:bg-rose-900/60'
              }`}
            >
              {isActive
                ? 'Cuenta ACTIVA (Click para desactivar)'
                : 'Cuenta DESACTIVADA (Click para activar)'}
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              Texto visible en &quot;Estado del Local&quot; (ej: PRÓRROGA 08/01/2027)
            </label>
            <input
              type="text"
              value={statusLabel}
              onChange={(e) => setStatusLabel(e.target.value)}
              placeholder="Ej: Activo o PRÓRROGA 08/01/2027"
              className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl p-3 text-sm outline-none transition"
            />
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold border ${
            feedback.type === 'error'
              ? 'bg-rose-950/50 text-rose-300 border-rose-800/80'
              : 'bg-emerald-950/50 text-emerald-300 border-emerald-800/80'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black py-3 rounded-xl text-xs transition shadow-lg active:scale-95 disabled:opacity-50"
        >
          {isPending ? 'Guardando cambios...' : 'Guardar cambios del local'}
        </button>
      </div>
    </form>
  )
}