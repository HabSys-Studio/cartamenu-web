'use client'

import { useState, useEffect } from 'react'
import { useCartStore } from '@/store/useCartStore'

export default function CartDrawer({ settings }) {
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
    getTotalPrice,
    getTotalItems,
  } = useCartStore()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const totalItems = getTotalItems()
  const totalPrice = getTotalPrice()

  const drawerBg = settings?.cartBgColor || settings?.searchBgColor || '#171717'
  const textColor = settings?.cartTextColor || settings?.cardTitleColor || '#ededed'
  const btnColor = settings?.cartBtnColor || settings?.cardBtnColor || '#f59e0b'
  const btnTextColor = settings?.cartBtnTextColor || settings?.cardBtnTextColor || '#0a0a0a'
  const accentColor = settings?.menuTitleColor || '#f59e0b'
  const itemBg = settings?.bgColor || '#0a0a0a'

  // ⚠️ REEMPLAZAR CON EL NÚMERO REAL DEL COMERCIO CON CÓDIGO DE PAÍS (Ej: 549...)
  const PHONE_NUMBER = '5493826000000'

  const handleSendOrder = (e) => {
    e.preventDefault()

    if (cart.length === 0) return

    let orderMessage = `🛒 *NUEVO PEDIDO - CARTA MENÚ*\n\n`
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

    cart.forEach((item) => {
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
              style={{ backgroundColor: drawerBg, color: accentColor }}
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

              <div className="mt-4 space-y-3 max-h-[34vh] overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <p
                    className="text-sm italic text-center py-8 opacity-70"
                    style={{ color: textColor }}
                  >
                    El carrito está vacío.
                  </p>
                ) : (
                  cart.map((item) => {
                    const unitPrice = Number(item.price) || 0
                    const subtotal = unitPrice * item.quantity

                    return (
                      <div
                        key={item.id}
                        className="border rounded-lg p-3 flex items-center justify-between gap-2"
                        style={{
                          backgroundColor: itemBg,
                          borderColor: btnColor + '22',
                        }}
                      >
                        <div className="min-w-0">
                          <h4
                            className="text-sm font-bold truncate"
                            style={{ color: textColor }}
                          >
                            {item.name}
                          </h4>
                          <p
                            className="text-xs font-semibold mt-0.5"
                            style={{ color: accentColor }}
                          >
                            ${subtotal.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                            {item.quantity > 1 && (
                              <span
                                className="text-[11px] font-normal opacity-70 ml-1.5"
                                style={{ color: textColor }}
                              >
                                (${unitPrice.toLocaleString('es-AR')} c/u)
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="w-7 h-7 font-bold rounded flex items-center justify-center text-xs transition"
                            style={{ backgroundColor: drawerBg, color: textColor }}
                          >
                            -
                          </button>
                          <span
                            className="text-xs font-bold w-4 text-center"
                            style={{ color: textColor }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            className="w-7 h-7 font-bold rounded flex items-center justify-center text-xs transition"
                            style={{ backgroundColor: drawerBg, color: textColor }}
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteFromCart(item.id)}
                            className="text-rose-500 hover:text-rose-400 ml-1.5 text-xs font-bold"
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              {cart.length > 0 && (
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
                        {totalItems} {totalItems === 1 ? 'producto' : 'productos'}
                      </p>
                    </div>
                    <span
                      className="text-xl font-black"
                      style={{ color: accentColor }}
                    >
                      ${totalPrice.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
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