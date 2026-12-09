import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { getMonthKeys } from '@/lib/restaurant'
import SuperadminColumnCard from '@/components/SuperadminColumnCard'

export const dynamic = 'force-dynamic'

export default async function SuperadminPage() {
  const session = await auth()

  if (!session?.user?.id) {
    redirect('/superadmin/login')
  }

  if (session.user.role !== 'SUPERADMIN') {
    redirect('/admin')
  }

  const { currentKey, prevKey } = getMonthKeys()

  const restaurants = await prisma.restaurant.findMany({
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
        },
      },
      _count: {
        select: {
          products: true,
          categories: true,
        },
      },
      monthlyVisits: {
        where: {
          yearMonth: {
            in: [currentKey, prevKey],
          },
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  const enrichedRestaurants = restaurants.map((r) => {
    const currentVisitRecord = r.monthlyVisits.find(
      (v) => v.yearMonth === currentKey
    )
    const prevVisitRecord = r.monthlyVisits.find(
      (v) => v.yearMonth === prevKey
    )

    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      whatsappPhone: r.whatsappPhone || '',
      isActive: r.isActive,
      statusLabel: r.statusLabel,
      owner: r.owner,
      productCount: r._count.products,
      categoryCount: r._count.categories,
      currentMonthLabel: currentKey,
      prevMonthLabel: prevKey,
      currentMonthVisits: currentVisitRecord?.visits || 0,
      prevMonthVisits: prevVisitRecord?.visits || 0,
    }
  })

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-6 sm:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-400/80 mb-1">
              Dueño de Plataforma • {session.user.name || session.user.email}
            </p>
            <h1 className="text-3xl font-black text-amber-500 tracking-tight">
              Panel Superadmin
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Control centralizado de cuentas, prórrogas/estados, WhatsApp de pedidos y visitas mensuales.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/create-restaurant"
              className="text-xs font-black bg-amber-500 hover:bg-amber-400 text-neutral-950 px-4 py-2.5 rounded-xl shadow-lg transition"
            >
              ＋ Crear Restaurante
            </Link>
            <Link
              href="/admin"
              className="text-xs font-bold text-neutral-300 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 px-4 py-2.5 rounded-xl transition"
            >
              Volver al Admin
            </Link>
          </div>
        </div>

        {enrichedRestaurants.length === 0 ? (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 text-center">
            <p className="text-neutral-400 text-sm">
              Todavía no hay locales registrados en la plataforma.
            </p>
          </div>
        ) : (
          <div className="flex flex-col space-y-6">
            {enrichedRestaurants.map((restaurant) => (
              <SuperadminColumnCard
                key={restaurant.id}
                restaurant={restaurant}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}