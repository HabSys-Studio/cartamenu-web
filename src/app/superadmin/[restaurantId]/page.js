import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { getMonthKeys } from '@/lib/restaurant'
import SuperadminColumnCard from '@/components/SuperadminColumnCard'
import SuperadminLogoutButton from '@/components/SuperadminLogoutButton'

export const dynamic = 'force-dynamic'

export default async function SuperadminRestaurantDetailPage({ params }) {
  const session = await auth()

  if (!session?.user?.id) {
    redirect('/superadmin/login')
  }

  if (session.user.role !== 'SUPERADMIN') {
    redirect('/admin')
  }

  const resolvedParams = await params
  const restaurantId = resolvedParams?.restaurantId

  if (!restaurantId) {
    redirect('/superadmin')
  }

  const { currentKey, prevKey } = getMonthKeys()

  const r = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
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
      monthlyVisits: {
        where: {
          yearMonth: {
            in: [currentKey, prevKey],
          },
        },
      },
    },
  })

  if (!r) {
    notFound()
  }

  const currentVisitRecord = r.monthlyVisits.find(
    (v) => v.yearMonth === currentKey
  )
  const prevVisitRecord = r.monthlyVisits.find(
    (v) => v.yearMonth === prevKey
  )

  const enrichedRestaurant = {
    id: r.id,
    name: r.name,
    slug: r.slug,
    whatsappPhone: r.whatsappPhone || '',
    cartEnabled: Boolean(r.cartEnabled),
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

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-6 sm:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
          <div>
            <Link
              href="/superadmin"
              className="text-xs text-neutral-400 hover:text-neutral-200 inline-block mb-2"
            >
              ← Volver a Administración de Plataforma
            </Link>
            <h1 className="text-3xl font-black text-amber-500 tracking-tight">
              Gestión de Local - {enrichedRestaurant.name}
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Control de cuenta, prórroga/estado, carrito, WhatsApp y visitas mensuales.
            </p>
          </div>

          <SuperadminLogoutButton />
        </div>

        <SuperadminColumnCard restaurant={enrichedRestaurant} />
      </div>
    </div>
  )
}