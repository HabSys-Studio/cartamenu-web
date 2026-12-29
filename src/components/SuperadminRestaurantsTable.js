'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'

function getStatusBadgeStyle(isActive, statusLabel) {
  if (!isActive) {
    return 'bg-rose-950/70 text-rose-400 border-rose-700/70'
  }
  const upper = String(statusLabel || '').toUpperCase()
  if (upper.includes('PRORROGA') || upper.includes('PRÓRROGA')) {
    return 'bg-amber-950/60 text-amber-400 border-amber-600/70'
  }
  return 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
}

export default function SuperadminRestaurantsTable({ restaurants = [] }) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return restaurants
    return restaurants.filter((r) => {
      const name = String(r.name || '').toLowerCase()
      const slug = String(r.slug || '').toLowerCase()
      const ownerEmail = String(r.owner?.email || '').toLowerCase()
      const ownerPhone = String(r.owner?.phone || '').toLowerCase()
      const ownerName = String(r.owner?.name || '').toLowerCase()
      const status = String(r.statusLabel || '').toLowerCase()
      return (
        name.includes(q) ||
        slug.includes(q) ||
        ownerEmail.includes(q) ||
        ownerPhone.includes(q) ||
        ownerName.includes(q) ||
        status.includes(q)
      )
    })
  }, [restaurants, search])

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre del comercio, cliente, email, WhatsApp o estado..."
          className="w-full sm:max-w-md bg-neutral-900 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl px-4 py-2.5 text-xs outline-none transition"
        />
        <p className="text-xs text-neutral-400">
          Mostrando {filtered.length} de {restaurants.length} comercios
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-8 text-center">
          <p className="text-neutral-400 text-sm">
            No se encontraron comercios que coincidan con la búsqueda.
          </p>
        </div>
      ) : (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-neutral-800 bg-neutral-800/50">
                <th className="px-4 py-3 text-xs font-bold text-neutral-400 uppercase">
                  Nombre
                </th>
                <th className="px-4 py-3 text-xs font-bold text-neutral-400 uppercase">
                  Slug / URL
                </th>
                <th className="px-4 py-3 text-xs font-bold text-neutral-400 uppercase">
                  Propietario
                </th>
                <th className="px-4 py-3 text-xs font-bold text-neutral-400 uppercase">
                  WhatsApp Titular
                </th>
                <th className="px-4 py-3 text-xs font-bold text-neutral-400 uppercase">
                  Productos
                </th>
                <th className="px-4 py-3 text-xs font-bold text-neutral-400 uppercase">
                  Categorías
                </th>
                <th className="px-4 py-3 text-xs font-bold text-neutral-400 uppercase">
                  Estado
                </th>
                <th className="px-4 py-3 text-xs font-bold text-neutral-400 uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const label =
                  r.statusLabel || (r.isActive ? 'Activo' : 'Desactivado')
                return (
                  <tr
                    key={r.id}
                    className="border-b border-neutral-800/50 last:border-b-0"
                  >
                    <td className="px-4 py-3 text-neutral-100 font-medium">
                      {r.name}
                    </td>
                    <td className="px-4 py-3 text-neutral-400 text-sm">
                      /{r.slug}
                    </td>
                    <td className="px-4 py-3 text-neutral-400 text-sm">
                      {r.owner?.email || 'Sin asignar'}
                    </td>
                    <td className="px-4 py-3 text-neutral-300 text-sm">
                      {r.owner?.phone || 'Sin registrar'}
                    </td>
                    <td className="px-4 py-3 text-neutral-400 text-sm">
                      {r.productCount}
                    </td>
                    <td className="px-4 py-3 text-neutral-400 text-sm">
                      {r.categoryCount}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block text-xs font-bold px-2.5 py-1 rounded-lg border ${getStatusBadgeStyle(
                          r.isActive,
                          label
                        )}`}
                      >
                        {label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/superadmin/${r.id}`}
                        className="text-xs text-amber-400 hover:text-amber-300 underline font-semibold"
                      >
                        Gestionar
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
