'use client'

import { useCartStore } from '@/store/useCartStore'

function formatPriceAR(value) {
  const num = Number(value) || 0
  const hasCents = Math.round((num - Math.trunc(num)) * 100) !== 0
  return num.toLocaleString('es-AR', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  })
}

export default function ProductCard({
  product,
  settings,
  cartEnabled = false,
  onAddToCart,
}) {
  const addToCart = useCartStore((state) => state.addToCart)
  const isCartActive =
    typeof cartEnabled === 'boolean'
      ? cartEnabled
      : Boolean(settings?.cartEnabled)

  const cardBg = settings?.cardBgColor || '#171717'
  const cardTitle = settings?.cardTitleColor || '#ededed'
  const cardDesc = settings?.cardDescColor || '#a3a3a3'
  const cardPrice = settings?.cardPriceColor || settings?.menuTitleColor || '#f59e0b'
  const btnBg = settings?.cardBtnColor || settings?.menuTitleColor || '#f59e0b'
  const btnText = settings?.cardBtnTextColor || '#0a0a0a'

  const isAvailable = Boolean(product?.available)

  const handleAdd = () => {
    if (!isCartActive || !isAvailable) return
    addToCart({
      id: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      imageUrl: product.imageUrl || null,
      available: isAvailable,
    })
    if (typeof onAddToCart === 'function') {
      onAddToCart(product)
    }
  }

  return (
    <article
      className="border rounded-2xl overflow-hidden shadow-lg flex flex-col justify-between transition"
      style={{
        backgroundColor: cardBg,
        borderColor: '#262626',
      }}
    >
      <div>
        {product?.imageUrl ? (
          <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-900 relative">
            <img
              src={product.imageUrl}
              alt={product.name}
              className={`w-full h-full object-cover transition ${
                isAvailable ? '' : 'opacity-45 grayscale'
              }`}
            />
            {!isAvailable && (
              <span className="absolute top-2.5 left-2.5 bg-rose-950/90 border border-rose-700 text-rose-300 text-[10px] font-black uppercase px-2.5 py-1 rounded-lg">
                Agotado
              </span>
            )}
          </div>
        ) : (
          !isAvailable && (
            <div className="px-4 pt-3">
              <span className="inline-block bg-rose-950/90 border border-rose-700 text-rose-300 text-[10px] font-black uppercase px-2.5 py-1 rounded-lg">
                Agotado
              </span>
            </div>
          )
        )}

        <div className="p-3.5 sm:p-5 space-y-1.5">
          <h3
            className="text-sm sm:text-base font-extrabold leading-snug line-clamp-2"
            style={{ color: cardTitle }}
          >
            {product?.name}
          </h3>

          {product?.description && (
            <p
              className="text-xs leading-relaxed line-clamp-3"
              style={{ color: cardDesc }}
            >
              {product.description}
            </p>
          )}
        </div>
      </div>

      <div className="px-3.5 sm:px-5 pb-3.5 sm:pb-5 pt-2 flex items-center justify-between gap-2 flex-wrap">
        <span
          className="text-sm sm:text-lg font-black"
          style={{ color: cardPrice }}
        >
          ${formatPriceAR(product?.price)}
        </span>

        {isCartActive && (
          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleAdd}
            className="px-3 py-2 rounded-xl text-xs font-black transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              backgroundColor: isAvailable ? btnBg : '#404040',
              color: isAvailable ? btnText : '#a3a3a3',
            }}
          >
            {isAvailable ? '+ Agregar' : 'Agotado'}
          </button>
        )}
      </div>
    </article>
  )
}