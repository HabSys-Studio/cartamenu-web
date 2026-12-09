'use client'

import { useTransition } from 'react'
import { logoutSuperadminAction } from '@/app/superadmin/actions'

export default function SuperadminLogoutButton() {
  const [isPending, startTransition] = useTransition()

  const handleLogout = () => {
    startTransition(async () => {
      await logoutSuperadminAction()
    })
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isPending}
      className="text-xs font-bold text-rose-300 bg-rose-950/50 border border-rose-800/70 hover:bg-rose-900/60 px-4 py-2.5 rounded-xl transition disabled:opacity-50"
    >
      {isPending ? 'Cerrando...' : 'Cerrar sesión'}
    </button>
  )
}