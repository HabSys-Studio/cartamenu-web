import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import SuperadminRestaurantsTable from '@/components/SuperadminRestaurantsTable'
import SuperadminLogoutButton from '@/components/SuperadminLogoutButton'

export const dynamic = 'force-dynamic'

export default async function SuperadminPage() {
  const session = await auth()

  if (!session?.user?.id) {
    redirect('/superadmin/login')
  }

  if (session.user.role !== 'SUPERADMIN') {
    redirect('/admin')
  }

  const restaurants = await prisma.restaurant.findMany({
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          isActive: true,
        },
      },
      _count: {
        select: {
          products: true,
          categories: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  const tableRows = restaurants.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    isActive: r.isActive,
    statusLabel: r.statusLabel,
    owner: r.owner,
    productCount: r._count.products,
    categoryCount: r._count.categories,
  }))

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-6 sm:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-amber-400/90 mb-1">
              VENTIA • Así de simple
            </p>
            <h1 className="text-3xl font-black text-amber-500 tracking-tight mb-2">
              Administración de Plataforma
            </h1>
            <p className="text-xs text-neutral-400">
              Gestioná todos los Catálogos Digitales de VENTIA
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/create-restaurant"
              className="text-xs font-black bg-amber-500 hover:bg-amber-400 text-neutral-950 px-4 py-2.5 rounded-xl shadow-lg transition flex items-center gap-1"
            >
              ＋ Crear Comercio
            </Link>
            <SuperadminLogoutButton />
          </div>
        </div>

        <SuperadminRestaurantsTable restaurants={tableRows} />
      </div>
    </div>
  )
}
