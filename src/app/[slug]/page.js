import Link from 'next/link'
import ProductCatalog from '@/components/ProductCatalog'
import CartDrawer from '@/components/CartDrawer'
import BillSplitterDrawer from '@/components/BillSplitterDrawer'
import AutoRefresh from '@/components/AutoRefresh'
import { getRestaurantBySlug, recordRestaurantVisit } from '@/lib/restaurant'

export const revalidate = 60

export default async function RestaurantMenuPage({ params }) {
  const resolvedParams = await params
  const slug = resolvedParams?.slug

  const restaurant = await getRestaurantBySlug(slug)

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-neutral-300">Comercio no encontrado</h1>
          <p className="text-neutral-500 mt-2">El Catálogo Digital que buscás no existe.</p>
          <Link
            href="/"
            className="text-amber-500 hover:text-amber-400 font-semibold mt-4 inline-block"
          >
            Volver a VENTIA
          </Link>
        </div>
      </div>
    )
  }

  if (restaurant.isActive === false) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-neutral-900 border border-rose-800/60 rounded-2xl p-8 text-center space-y-3">
          <span className="inline-block text-xs font-black uppercase px-3 py-1 rounded-lg bg-rose-950/80 text-rose-400 border border-rose-700/70">
            {restaurant.statusLabel || 'Desactivado'}
          </span>
          <h1 className="text-xl font-black text-neutral-100">
            {restaurant.name}
          </h1>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Este Catálogo Digital no se encuentra disponible en este momento.
          </p>
          <Link
            href="/"
            className="text-amber-500 hover:text-amber-400 font-semibold text-xs inline-block pt-2"
          >
            Volver a VENTIA
          </Link>
        </div>
      </div>
    )
  }

  await recordRestaurantVisit(restaurant.id)

  const categories = restaurant.categories
  const cartEnabled = Boolean(restaurant.cartEnabled)

  const customStyles = {
    backgroundColor: restaurant.bgColor || '#0a0a0a',
  }

  return (
    <div className="min-h-screen pb-20" style={customStyles}>
      <AutoRefresh />

      <header
        className="border-b sticky top-0 z-40"
        style={{
          backgroundColor: restaurant.bgColor || '#0a0a0a',
          borderColor: restaurant.searchBgColor || '#171717',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1
              className="text-2xl font-black tracking-tight truncate"
              style={{ color: restaurant.menuTitleColor || '#f59e0b' }}
            >
              {restaurant.name}
            </h1>
            <p className="text-xs text-neutral-400 truncate">
              Catálogo Digital de {restaurant.name} • VENTIA
            </p>
          </div>

          <BillSplitterDrawer settings={restaurant} categories={categories} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-8">
        <ProductCatalog
          categories={categories}
          settings={restaurant}
          cartEnabled={cartEnabled}
        />
      </main>

      <footer className="max-w-6xl mx-auto px-6 mt-12 pt-6 border-t border-neutral-800/60 flex items-center justify-between text-xs text-neutral-500">
        <span>{restaurant.name} • VENTIA</span>
        <Link href="/login" className="hover:text-neutral-300 transition">
          Acceso Admin ↗
        </Link>
      </footer>

      <CartDrawer
        settings={restaurant}
        categories={categories}
        cartEnabled={cartEnabled}
      />
    </div>
  )
}
