'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import {
  updateRestaurantSuperadminAction,
  deleteRestaurantSuperadminAction,
} from '@/app/superadmin/actions'

function detectInitialMode(isActive, statusLabel) {
  if (!isActive) return 'DISABLED'
  const upper = String(statusLabel || '').toUpperCase()
  if (upper.includes('PRORROGA') || upper.includes('PRÓRROGA')) {
    return 'EXTENSION'
  }
  return 'ACTIVE'
}

function getStatusTextClass(mode) {
  if (mode === 'DISABLED') {
    return 'text-rose-400 bg-rose-950/70 border-rose-700/70'
  }
  if (mode === 'EXTENSION') {
    return 'text-amber-400 bg-amber-950/60 border-amber-600/70'
  }
  return 'text-emerald-400 bg-emerald-950/60 border-emerald-700/60'
}

export default function SuperadminColumnCard({ restaurant }) {
  const [isPending, startTransition] = useTransition()
  const [isDeleting, startDeleteTransition] = useTransition()
  const [feedback, setFeedback] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const initialMode = detectInitialMode(
    restaurant.isActive,
    restaurant.statusLabel
  )

  const [restaurantName, setRestaurantName] = useState(restaurant.name || '')
  const [ownerEmail, setOwnerEmail] = useState(restaurant.owner?.email || '')
  const [ownerPhone, setOwnerPhone] = useState(restaurant.owner?.phone || '')
  const [newPassword, setNewPassword] = useState('')
  const [whatsappPhone, setWhatsappPhone] = useState(
    restaurant.whatsappPhone || ''
  )
  const [cartEnabled, setCartEnabled] = useState(Boolean(restaurant.cartEnabled))
  const [statusMode, setStatusMode] = useState(initialMode)
  const [statusLabel, setStatusLabel] = useState(
    restaurant.statusLabel ||
      (initialMode === 'DISABLED'
        ? 'Desactivado'
        : initialMode === 'EXTENSION'
          ? 'PRÓRROGA'
          : 'Activo')
  )

  const handleSelectMode = (nextMode) => {
    setStatusMode(nextMode)
    setShowDeleteConfirm(false)

    if (nextMode === 'ACTIVE') {
      setStatusLabel('Activo')
    } else if (nextMode === 'EXTENSION') {
      if (
        !statusLabel.trim() ||
        statusLabel === 'Activo' ||
        statusLabel === 'Desactivado'
      ) {
        setStatusLabel('PRÓRROGA ')
      }
    } else if (nextMode === 'DISABLED') {
      setStatusLabel('Desactivado')
    }
  }

  const handleSave = (e) => {
    e.preventDefault()
    setFeedback(null)

    const formData = new FormData()
    formData.set('restaurantId', restaurant.id)
    formData.set('ownerId', restaurant.owner?.id || '')
    formData.set('restaurantName', restaurantName)
    formData.set('ownerEmail', ownerEmail)
    formData.set('ownerPhone', ownerPhone)
    formData.set('newPassword', newPassword)
    formData.set('whatsappPhone', whatsappPhone)
    formData.set('cartEnabled', cartEnabled ? 'true' : 'false')
    formData.set('statusMode', statusMode)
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

  const handleConfirmDelete = () => {
    setFeedback(null)
    startDeleteTransition(async () => {
      const res = await deleteRestaurantSuperadminAction(restaurant.id)
      if (res?.error) {
        setFeedback({ type: 'error', text: res.error })
        setShowDeleteConfirm(false)
      }
    })
  }

  const isDisabledMode = statusMode === 'DISABLED'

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
              className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${getStatusTextClass(
                statusMode
              )}`}
            >
              {statusLabel ||
                (isDisabledMode
                  ? 'Desactivado'
                  : statusMode === 'EXTENSION'
                    ? 'PRÓRROGA'
                    : 'Activo')}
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
            Ver Catálogo ↗
          </Link>
          <Link
            href={`/admin/manage/${restaurant.id}`}
            className="text-xs font-bold text-amber-400 bg-neutral-950 border border-neutral-800 hover:border-amber-500/50 px-3.5 py-2 rounded-xl transition"
          >
            Panel Comercio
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
            Nombre del comercio o local
          </label>
          <input
            type="text"
            value={restaurantName}
            onChange={(e) => setRestaurantName(e.target.value)}
            required
            className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl p-3 text-sm outline-none transition"
          />
          <p className="text-[11px] text-neutral-400 mt-1">
            Si modificás el nombre del comercio, se actualizará su URL pública y será necesario reimprimir los QR si ya estaban impresos.
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
            Email de registro (Cuenta Admin)
          </label>
          <input
            type="email"
            value={ownerEmail}
            onChange={(e) => setOwnerEmail(e.target.value)}
            placeholder="admin@tu-comercio.com"
            className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl p-3 text-sm outline-none transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
            Contacto de WhatsApp del titular (Soporte Técnico)
          </label>
          <input
            type="text"
            value={ownerPhone}
            onChange={(e) => setOwnerPhone(e.target.value)}
            placeholder="Ej: +54 9 383 4000000"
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

        <div>
          <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
            Carrito de pedidos en el Catálogo Digital
          </label>
          <button
            type="button"
            onClick={() => setCartEnabled((prev) => !prev)}
            className={`w-full py-3 px-4 rounded-xl text-xs font-black border transition flex items-center justify-between ${
              cartEnabled
                ? 'bg-emerald-950/50 text-emerald-300 border-emerald-700/70 hover:bg-emerald-950/70'
                : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-neutral-700'
            }`}
          >
            <span>
              {cartEnabled
                ? 'Carrito HABILITADO (visible en el Catálogo Digital)'
                : 'Carrito DESHABILITADO (oculto en el Catálogo Digital)'}
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black ${
                cartEnabled
                  ? 'bg-emerald-500 text-neutral-950'
                  : 'bg-neutral-800 text-neutral-400'
              }`}
            >
              {cartEnabled ? 'Habilitado' : 'Deshabilitado'}
            </span>
          </button>
        </div>

        <div className="space-y-3 pt-1">
          <label className="block text-xs font-bold text-neutral-300 uppercase tracking-wider">
            Estado de cuenta Admin / Comercio
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleSelectMode('ACTIVE')}
              className={`py-2.5 px-3 rounded-xl text-xs font-black border transition ${
                statusMode === 'ACTIVE'
                  ? 'bg-emerald-500 text-neutral-950 border-emerald-400'
                  : 'bg-neutral-950 text-emerald-400 border-emerald-800/60 hover:bg-emerald-950/40'
              }`}
            >
              Activo
            </button>

            <button
              type="button"
              onClick={() => handleSelectMode('EXTENSION')}
              className={`py-2.5 px-3 rounded-xl text-xs font-black border transition ${
                statusMode === 'EXTENSION'
                  ? 'bg-amber-500 text-neutral-950 border-amber-400'
                  : 'bg-neutral-950 text-amber-400 border-amber-700/60 hover:bg-amber-950/40'
              }`}
            >
              Prórroga
            </button>

            <button
              type="button"
              onClick={() => handleSelectMode('DISABLED')}
              className={`py-2.5 px-3 rounded-xl text-xs font-black border transition ${
                statusMode === 'DISABLED'
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-neutral-950 text-rose-400 border-rose-800/60 hover:bg-rose-950/40'
              }`}
            >
              Desactivado
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              Texto visible en &quot;Estado del Comercio&quot; (ej: PRÓRROGA 08/01/2027)
            </label>
            <input
              type="text"
              value={statusLabel}
              onChange={(e) => setStatusLabel(e.target.value)}
              placeholder="Ej: Activo, PRÓRROGA 08/01/2027 o Desactivado"
              className={`w-full bg-neutral-950 border rounded-xl p-3 text-sm font-bold outline-none transition ${
                statusMode === 'DISABLED'
                  ? 'border-rose-800/70 text-rose-400 focus:border-rose-500'
                  : statusMode === 'EXTENSION'
                    ? 'border-amber-700/70 text-amber-400 focus:border-amber-500'
                    : 'border-emerald-800/70 text-emerald-400 focus:border-emerald-500'
              }`}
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

      <div className="pt-2 space-y-3">
        <button
          type="submit"
          disabled={isPending || isDeleting}
          className="w-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black py-3 rounded-xl text-xs transition shadow-lg active:scale-95 disabled:opacity-50"
        >
          {isPending ? 'Guardando cambios...' : 'Guardar cambios del comercio'}
        </button>

        {isDisabledMode && !showDeleteConfirm && (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={isPending || isDeleting}
            className="w-full py-3 rounded-xl font-black text-xs bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 border border-rose-700/70 transition active:scale-95 disabled:opacity-50"
          >
            Eliminar comercio
          </button>
        )}

        {isDisabledMode && showDeleteConfirm && (
          <div className="rounded-xl border border-rose-700/80 bg-rose-950/50 p-4 space-y-3">
            <p className="text-xs font-bold text-rose-200">
              ¿Es correcto que deseás eliminar este comercio de forma permanente? Se borrarán sus categorías, productos y datos asociados.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="px-3.5 py-2 rounded-lg text-xs font-bold bg-neutral-900 text-neutral-300 border border-neutral-700 hover:bg-neutral-800 transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 rounded-lg text-xs font-black bg-rose-600 hover:bg-rose-500 text-white transition disabled:opacity-50"
              >
                {isDeleting ? 'Eliminando...' : 'Sí, eliminar comercio'}
              </button>
            </div>
          </div>
        )}
      </div>
    </form>
  )
}
