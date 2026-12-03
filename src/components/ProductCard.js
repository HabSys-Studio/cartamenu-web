'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useCartStore } from '@/store/useCartStore'

export default function ProductCard({ product, settings, onAddToCart }) {
  const { id, name, description, price, imageUrl, available } = product
  const addToCart = useCartStore((state) => state.addToCart)
  const cart = useCartStore((state) => state.cart)

  const [imgError, setImgError] = useState(false)

  const cartItem = cart.find((item) => item.id === id)
  const quantityInCart = cartItem ? cartItem.quantity : 0

  const handleAdd = () => {
    addToCart(product)
    if (onAddToCart) onAddToCart()
  }

  const cardBg = settings?.cardBgColor || '#171717'
  const cardTitle = settings?.cardTitleColor || '#ededed'
  const cardDesc = settings?.cardDescColor || '#a3a3a3'
  const cardPrice = settings?.cardPriceColor || '#f59e0b'
  const cardBtnBg = settings?.cardBtnColor || '#f59e0b'
  const cardBtnText = settings?.cardBtnTextColor || '#0a0a0a'

  const cartBadgeBg = settings?.cartBtnColor || cardBtnBg
  const cartBadgeText = settings?.cartBtnTextColor || cardBtnText

  return (
    <article
      className="border rounded-xl overflow-hidden flex flex-col justify-between transition shadow-lg group"
      style={{ backgroundColor: cardBg, borderColor: cardBtnBg + '33' }}
    >
      <div>
        <div className="relative w-full aspect-square bg-neutral-950 overflow-hidden">
          {imageUrl && !imgError ? (
            <Image
              src={imageUrl}
              alt={name}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              onError={() => setImgError(true)}
              className={`object-cover group-hover:scale-105 transition duration-300 ${
                !available ? 'opacity-40 grayscale' : ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-neutral-600 text-[11px] font-semibold uppercase tracking-wider bg-neutral-900">
              Sin imagen
            </div>
          )}

          {!available && (
            <div className="absolute top-2 right-2 bg-rose-950/90 border border-rose-700 text-rose-300 text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-md backdrop-blur-md">
              Agotado
            </div>
          )}

          {quantityInCart > 0 && available && (
            <div
              className="absolute top-2 left-2 font-black text-[10px] sm:text-xs px-2 py-0.5 rounded-md shadow-md"
              style={{ backgroundColor: cartBadgeBg, color: cartBadgeText }}
            >
              {quantityInCart} en carrito
            </div>
          )}
        </div>

        <div className="p-2.5 sm:p-4 pb-1.5 sm:pb-2">
          <h3
            className="text-sm sm:text-base font-bold leading-tight line-clamp-2 transition"
            style={{ color: cardTitle }}
          >
            {name}
          </h3>
          {description && (
            <p
              className="text-[11px] sm:text-xs mt-1 line-clamp-2 leading-snug"
              style={{ color: cardDesc }}
            >
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="p-2.5 sm:p-4 pt-1 flex flex-wrap items-center justify-between gap-1.5">
        <span
          className="text-sm sm:text-lg font-extrabold leading-none"
          style={{ color: cardPrice }}
        >
          ${Number(price || 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
        </span>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!available}
          className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-bold transition flex items-center gap-1 shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: available ? cardBtnBg : '#262626',
            color: available ? cardBtnText : '#737373',
          }}
        >
          {available ? '+ Agregar' : 'Agotado'}
        </button>
      </div>
    </article>
  )
}