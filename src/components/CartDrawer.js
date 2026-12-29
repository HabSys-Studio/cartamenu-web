'use client'

import { useState, useEffect, useMemo } from 'react'
import { useCartStore } from '@/store/useCartStore'

export default function CartDrawer({
  settings,
  categories = [],
  cartEnabled = false,
}) {
  const isCartActive =
    typeof cartEnabled === 'boolean'
      ? cartEnabled
      : Boolean(settings?.cartEnabled)

  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [deliveryMethod, setDeliveryMethod] = useState('takeaway') // 'takeaway' | 'delivery'
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('efectivo') // 'efectivo' | 'transferencia'

  const {
    cart,
    addToCart,
    removeFromCart,
    deleteFromCart,
    clearCart,
    getTotalItems,
  } = useCartStore()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!isCartActive && isOpen) {
      setIsOpen(false)
    }
  }, [isCartActive, isOpen])

  // Mapa actualizado de disponibilidad/precios desde categorías
  const liveProductsMap = useMemo(() => {
    const map = new Map()
    ;(categories || []).forEach((cat) => {
      ;(cat.products || []).forEach((prod) => {
        map.set(prod.id, prod)
      })
    })
    return map
  }, [categories])

  const enrichedCart = useMemo(() => {
    return (cart || []).map((item) => {
      const liveProd = liveProductsMap.get(item.id)
      const isAvailable =
        typeof liveProd?.available === 'boolean'
          ? liveProd.available
          : typeof item.available === 'boolean'
            ? item.available
            : true

      const currentPrice =
        typeof liveProd?.price === 'number'
          ? liveProd.price
          : Number(item.price) || 0

      return {
        ...item,
        name: liveProd?.name || item.name,
        price: currentPrice,
        available: isAvailable,
      }
    })
  }, [cart, liveProductsMap])

  if (!mounted || !isCartActive) return null

  const totalItems = getTotalItems()
  const availableItems = enrichedCart.filter((item) => item.available)
  const totalPrice = availableItems.reduce(
    (acc, item) => acc + (Number(item.price) || 0) * item.quantity,
    0
  )

  const drawerBg = settings?.cartBgColor || settings?.searchBgColor || '#171717'
  const textColor = settings?.cartTextColor || settings?.cardTitleColor || '#ededed'
  const priceColor =
    settings?.cartPriceColor ||
    settings?.cardPriceColor ||
    settings?.menuTitleColor ||
    '#f59e0b'
  const btnColor = settings?.cartBtnColor || settings?.cardBtnColor || '#f59e0b'
  const btnTextColor =
    settings?.cartBtnTextColor || settings?.cardBtnTextColor || '#0a0a0a'
  const accentColor = settings?.menuTitleColor || '#f59e0b'
  const itemBg = settings?.bgColor || '#0a0a0a'

  const rawPhone = String(settings?.whatsappPhone || '5493826000000').replace(
    /[^\d]/g,
    ''
  )
  const PHONE_NUMBER = rawPhone || '5493826000000'

  const handleSendOrder = (e) => {
    e.preventDefault()

    if (availableItems.length === 0) return

    let orderMessage = `🛒 *NUEVO PEDIDO - VENTIA CATÁLOGO DIGITAL*\n\n`
    orderMessage += `👤 *Cliente:* ${customerName.trim() || 'No especificado'}\n`
    orderMessage += `🛵 *Modalidad:* ${
      deliveryMethod === 'delivery' ? 'Envío a Domicilio' : 'Retiro en Local'
    }\n`

    if (deliveryMethod === 'delivery' && address.trim()) {
      orderMessage += `📍 *Dirección:* ${address.trim()}\n`
    }

    orderMessage += `💳 *Medio de Pago:* ${
      paymentMethod === 'transferencia' ? 'Transferencia Bancaria' : 'Efectivo'
    }\n`
    orderMessage += `\n---\n📝 *DETALLE DEL PEDIDO:*\n`

    availableItems.forEach((item) => {
      const itemTotal = (Number(item.price) || 0) * item.quantity
      orderMessage += `• ${item.quantity}x ${item.name} — $${itemTotal.toLocaleString(
        'es-AR',
        { minimumFractionDigits: 2 }
      )}\n`
    })

    orderMessage += `\n---\n💰 *TOTAL A PAGAR:* $${totalPrice.toLocaleString(
      'es-AR',
      {
        minimumFractionDigits: 2,
      }
    )}\n\n`
    orderMessage += `¡Muchas gracias!`

    const whatsappUrl = `https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(
      orderMessage
    )}`
    window.open(whatsappUrl, '_blank')
  }

  return (
    <>
      {totalItems > 0 && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="font-black px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-3 transition transform active:scale-95 border-2"
            style={{
              backgroundColor: btnColor,
              color: btnTextColor,
              borderColor: drawerBg,
            }}
          >
            <span
              className="text-xs px-2.5 py-1 rounded-full font-bold"
              style={{ backgroundColor: drawerBg, color: btnColor }}
            >
              {totalItems}
            </span>
            <span>Ver Mi Pedido</span>
            <span className="text-sm">
              ${totalPrice.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
            </span>
          </button>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-neutral-950/80 backdrop-blur-sm animate-fadeIn">
          <div
            className="w-full max-w-md border-l h-full flex flex-col justify-between p-6 overflow-y-auto"
            style={{
              backgroundColor: drawerBg,
              color: textColor,
              borderColor: btnColor + '33',
            }}
          >
            <div>
              <div
                className="flex items-center justify-between pb-4 border-b"
                style={{ borderColor: textColor + '22' }}
              >
                <h2 className="text-xl font-bold" style={{ color: accentColor }}>
                  Tu Pedido
                </h2>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="font-bold text-xl px-2 transition hover:opacity-70"
                  style={{ color: textColor }}
                >
                  ✕
                </button>
              </div>

              <div className="mt-4 space-y-3 max-h-[36vh] overflow-y-auto pr-1">
                {enrichedCart.length === 0 ? (
                  <p
                    className="text-sm italic text-center py-8 opacity-70"
                    style={{ color: textColor }}
                  >
                    El carrito está vacío.
                  </p>
                ) : (
                  enrichedCart.map((item) => {
                    const unitPrice = Number(item.price) || 0
                    const subtotal = unitPrice * item.quantity
                    const isOutOfStock = !item.available

                    return (
                      <div
                        key={item.id}
                        className="border rounded-lg p-3 flex items-center justify-between gap-2 transition"
                        style={{
                          backgroundColor: isOutOfStock ? '#1f1f1f' : itemBg,
                          borderColor: isOutOfStock ? '#525252' : btnColor + '22',
                        }}
                      >
                        <div className="min-w-0">
                          <h4
                            className={`text-sm font-bold truncate ${
                              isOutOfStock ? 'text-neutral-400' : ''
                            }`}
                            style={{ color: isOutOfStock ? '#a3a3a3' : textColor }}
                          >
                            {item.name}
                          </h4>

                          {isOutOfStock ? (
                            <span className="inline-block mt-1.5 bg-rose-950/90 border border-rose-700 text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded-md">
                              Agotado
                            </span>
                          ) : (
                            <p
                              className="text-xs font-semibold mt-0.5"
                              style={{ color: priceColor }}
                            >
                              ${subtotal.toLocaleString('es-AR', {
                                minimumFractionDigits: 2,
                              })}
                              {item.quantity > 1 && (
                                <span
                                  className="text-[11px] font-normal opacity-70 ml-1.5"
                                  style={{ color: textColor }}
                                >
                                  (${unitPrice.toLocaleString('es-AR')} c/u)
                                </span>
                              )}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => removeFromCart(item.id)}
                            className="w-7 h-7 font-bold rounded flex items-center justify-center text-xs transition disabled:opacity-35 disabled:cursor-not-allowed"
                            style={{
                              backgroundColor: isOutOfStock ? '#262626' : drawerBg,
                              color: isOutOfStock ? '#737373' : textColor,
                            }}
                          >
                            -
                          </button>
                          <span
                            className="text-xs font-bold w-4 text-center"
                            style={{ color: isOutOfStock ? '#737373' : textColor }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => addToCart(item)}
                            className="w-7 h-7 font-bold rounded flex items-center justify-center text-xs transition disabled:opacity-35 disabled:cursor-not-allowed"
                            style={{
                              backgroundColor: isOutOfStock ? '#262626' : drawerBg,
                              color: isOutOfStock ? '#737373' : textColor,
                            }}
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteFromCart(item.id)}
                            className={`ml-1.5 text-xs font-bold transition ${
                              isOutOfStock
                                ? 'text-neutral-500 hover:text-rose-400'
                                : 'text-rose-500 hover:text-rose-400'
                            }`}
                            title="Quitar producto"
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              {availableItems.length > 0 && (
                <>
                  <div
                    className="mt-4 rounded-xl border p-3.5 flex items-center justify-between"
                    style={{
                      backgroundColor: itemBg,
                      borderColor: btnColor + '44',
                    }}
                  >
                    <div>
                      <p
                        className="text-xs font-bold uppercase tracking-wider opacity-80"
                        style={{ color: textColor }}
                      >
                        Total a pagar
                      </p>
                      <p
                        className="text-[11px] opacity-65"
                        style={{ color: textColor }}
                      >
                        {availableItems.reduce((sum, i) => sum + i.quantity, 0)}{' '}
                        {availableItems.reduce((sum, i) => sum + i.quantity, 0) === 1
                          ? 'producto'
                          : 'productos'}
                      </p>
                    </div>
                    <span
                      className="text-xl font-black"
                      style={{ color: priceColor }}
                    >
                      ${totalPrice.toLocaleString('es-AR', {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>

                  <form
                    onSubmit={handleSendOrder}
                    className="mt-4 space-y-3.5 border-t pt-4"
                    style={{ borderColor: textColor + '22' }}
                  >
                    <div>
                      <label
                        className="block text-xs font-semibold mb-1"
                        style={{ color: textColor }}
                      >
                        Nombre Completo
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: María Gonzáles"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full border rounded-lg p-2.5 text-xs focus:outline-none"
                        style={{
                          backgroundColor: itemBg,
                          borderColor: btnColor + '44',
                          color: textColor,
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          className="block text-xs font-semibold mb-1"
                          style={{ color: textColor }}
                        >
                          Entrega
                        </label>
                        <select
                          value={deliveryMethod}
                          onChange={(e) => setDeliveryMethod(e.target.value)}
                          className="w-full border rounded-lg p-2.5 text-xs focus:outline-none"
                          style={{
                            backgroundColor: itemBg,
                            borderColor: btnColor + '44',
                            color: textColor,
                          }}
                        >
                          <option value="takeaway">Retiro en Local</option>
                          <option value="delivery">Envío Domicilio</option>
                        </select>
                      </div>

                      <div>
                        <label
                          className="block text-xs font-semibold mb-1"
                          style={{ color: textColor }}
                        >
                          Pago
                        </label>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-full border rounded-lg p-2.5 text-xs focus:outline-none"
                          style={{
                            backgroundColor: itemBg,
                            borderColor: btnColor + '44',
                            color: textColor,
                          }}
                        >
                          <option value="efectivo">Efectivo</option>
                          <option value="transferencia">Transferencia</option>
                        </select>
                      </div>
                    </div>

                    {deliveryMethod === 'delivery' && (
                      <div>
                        <label
                          className="block text-xs font-semibold mb-1"
                          style={{ color: textColor }}
                        >
                          Dirección de Entrega
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Calle y número, barrio..."
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="w-full border rounded-lg p-2.5 text-xs focus:outline-none"
                          style={{
                            backgroundColor: itemBg,
                            borderColor: btnColor + '44',
                            color: textColor,
                          }}
                        />
                      </div>
                    )}

                    <div className="pt-2 space-y-2">
                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl font-black text-xs transition shadow-lg active:scale-95"
                        style={{
                          backgroundColor: btnColor,
                          color: btnTextColor,
                        }}
                      >
                        Enviar Pedido por WhatsApp • $
                        {totalPrice.toLocaleString('es-AR', {
                          minimumFractionDigits: 2,
                        })}
                      </button>

                      <button
                        type="button"
                        onClick={clearCart}
                        className="w-full py-2 rounded-xl font-bold text-xs border transition opacity-80 hover:opacity-100"
                        style={{
                          borderColor: textColor + '22',
                          color: textColor,
                        }}
                      >
                        Vaciar Carrito
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
