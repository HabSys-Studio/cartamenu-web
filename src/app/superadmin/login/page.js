'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { superadminLoginAction } from './actions'

export default function SuperadminLoginPage() {
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const result = await superadminLoginAction(formData)

      if (result?.error) {
        setError(result.error)
        return
      }

      if (result?.success) {
        window.location.assign('/superadmin')
      }
    })
  }

  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <Link
            href="/login"
            className="text-amber-500 hover:text-amber-400 font-bold text-sm mb-2 block"
          >
            ← Volver a iniciar sesión
          </Link>
          <h1 className="text-2xl font-black text-amber-500 tracking-tight mb-2">
            Acceso Superadmin
          </h1>
          <p className="text-xs text-neutral-400">
            Ingreso exclusivo para el administrador general de la plataforma
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-950/50 border border-rose-800/80 rounded-xl text-rose-300 text-xs text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              Nombre de Admin
            </label>
            <input
              name="adminName"
              type="text"
              required
              placeholder="Tu nombre de administrador"
              className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl p-3 text-sm outline-none transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              Email
            </label>
            <input
              name="email"
              type="email"
              required
              placeholder="superadmin@tu-dominio.com"
              className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl p-3 text-sm outline-none transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              Contraseña
            </label>
            <input
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 text-neutral-100 rounded-xl p-3 text-sm outline-none transition"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold py-3.5 rounded-xl text-sm transition mt-2 disabled:opacity-50"
          >
            {isPending ? 'Verificando...' : 'Ingresar como Superadmin'}
          </button>
        </form>
      </div>
    </div>
  )
}