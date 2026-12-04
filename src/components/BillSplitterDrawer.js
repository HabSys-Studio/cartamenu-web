'use client'

import { useState, useMemo, useEffect } from 'react'

const DEFAULT_PEOPLE = ['A', 'B', 'C', 'D']

export default function BillSplitterDrawer({ settings = {}, categories = [] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedSummary, setCopiedSummary] = useState(false)

  const [people, setPeople] = useState(() =>
    DEFAULT_PEOPLE.map((name, idx) => ({
      id: `person-${idx + 1}`,
      name,
    }))
  )
  const [newPersonName, setNewPersonName] = useState('')

  const [billItems, setBillItems] = useState([])
  const [selectedCatalogProductId, setSelectedCatalogProductId] = useState('')
  const [customItemName, setCustomItemName] = useState('')
  const [customItemPrice, setCustomItemPrice] = useState('')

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
  const headerBtnBg = settings?.searchBtnColor || '#171717'
  const headerBtnText = settings?.searchBtnTextColor || '#ededed'
  const headerBtnBorder = settings?.searchBgColor || '#262626'

  const catalogProducts = useMemo(() => {
    const list = []
    ;(categories || []).forEach((cat) => {
      ;(cat.products || []).forEach((prod) => {
        list.push({
          id: prod.id,
          name: prod.name,
          price: Number(prod.price) || 0,
          categoryName: cat.name || '',
        })
      })
    })
    return list
  }, [categories])

  useEffect(() => {
    if (!selectedCatalogProductId && catalogProducts.length > 0) {
      setSelectedCatalogProductId(catalogProducts[0].id)
    }
  }, [catalogProducts, selectedCatalogProductId])

  const handleShareLink = async () => {
    const shareUrl =
      typeof window !== 'undefined' ? window.location.href : ''
    if (!shareUrl) return

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl)
      } else {
        const tempInput = document.createElement('input')
        tempInput.value = shareUrl
        document.body.appendChild(tempInput)
        tempInput.select()
        document.execCommand('copy')
        document.body.removeChild(tempInput)
      }
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2200)
    } catch (err) {
      console.error('Error al copiar enlace:', err)
    }
  }

  const handleAddPerson = (e) => {
    e.preventDefault()
    const cleanName = newPersonName.trim()
    const nextLetter = String.fromCharCode(65 + (people.length % 26))
    const finalName = cleanName || `Persona ${nextLetter}`

    const newPerson = {
      id: `person-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: finalName,
    }

    setPeople((prev) => [...prev, newPerson])
    setNewPersonName('')
  }

  const handleRenamePerson = (id, name) => {
    setPeople((prev) =>
      prev.map((person) => (person.id === id ? { ...person, name } : person))
    )
  }

  const handleRemovePerson = (id) => {
    if (people.length <= 1) return
    setPeople((prev) => prev.filter((person) => person.id !== id))
    setBillItems((prev) =>
      prev.map((item) => {
        const remaining = item.assignedIds.filter((pid) => pid !== id)
        return {
          ...item,
          assignedIds: remaining,
        }
      })
    )
  }

  const addBillEntry = (name, price) => {
    const numericPrice = Number(price)
    if (!name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) return

    const defaultAssigned = people.map((p) => p.id)

    setBillItems((prev) => {
      const existingIdx = prev.findIndex(
        (entry) =>
          entry.name.toLowerCase() === name.trim().toLowerCase() &&
          Number(entry.price) === numericPrice
      )

      if (existingIdx > -1) {
        const updated = [...prev]
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + 1,
        }
        return updated
      }

      return [
        ...prev,
        {
          id: `bill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: name.trim(),
          price: numericPrice,
          quantity: 1,
          assignedIds: defaultAssigned,
        },
      ]
    })
  }

  const handleAddFromCatalog = () => {
    const prod = catalogProducts.find((p) => p.id === selectedCatalogProductId)
    if (!prod) return
    addBillEntry(prod.name, prod.price)
  }

  const handleAddCustomItem = (e) => {
    e.preventDefault()
    if (!customItemName.trim() || !customItemPrice) return
    const normalizedPrice = Number(String(customItemPrice).replace(',', '.'))
    if (Number.isNaN(normalizedPrice) || normalizedPrice <= 0) return

    addBillEntry(customItemName.trim(), normalizedPrice)
    setCustomItemName('')
    setCustomItemPrice('')
  }

  const handleChangeQuantity = (itemId, delta) => {
    setBillItems((prev) =>
      prev
        .map((item) => {
          if (item.id !== itemId) return item
          const nextQty = item.quantity + delta
          return nextQty > 0 ? { ...item, quantity: nextQty } : null
        })
        .filter(Boolean)
    )
  }

  const handleRemoveBillItem = (itemId) => {
    setBillItems((prev) => prev.filter((item) => item.id !== itemId))
  }

  const togglePersonAssignment = (itemId, personId) => {
    setBillItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item
        const exists = item.assignedIds.includes(personId)
        const nextAssigned = exists
          ? item.assignedIds.filter((id) => id !== personId)
          : [...item.assignedIds, personId]
        return {
          ...item,
          assignedIds: nextAssigned,
        }
      })
    )
  }

  const totalsByPerson = useMemo(() => {
    const map = {}
    people.forEach((p) => {
      map[p.id] = 0
    })

    let unassignedTotal = 0

    billItems.forEach((item) => {
      const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1)
      const validAssigned = (item.assignedIds || []).filter((id) =>
        people.some((p) => p.id === id)
      )

      if (validAssigned.length === 0) {
        unassignedTotal += lineTotal
        return
      }

      const share = lineTotal / validAssigned.length
      validAssigned.forEach((personId) => {
        map[personId] = (map[personId] || 0) + share
      })
    })

    return { map, unassignedTotal }
  }, [people, billItems])

  const grandTotal = useMemo(() => {
    return billItems.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
      0
    )
  }, [billItems])

  const handleCopySummary = async () => {
    const lines = [
      `🧾 *HACER CUENTAS — ${settings?.name || 'CARTA MENÚ'}*`,
      '',
      ...people.map((person, idx) => {
        const displayName = person.name.trim() || `Persona ${idx + 1}`
        const amount = totalsByPerson.map[person.id] || 0
        return `• *${displayName}:* $${amount.toLocaleString('es-AR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      }),
      '',
      `💰 *Total de la cuenta:* $${grandTotal.toLocaleString('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
    ]

    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopiedSummary(true)
      setTimeout(() => setCopiedSummary(false), 2200)
    } catch (err) {
      console.error('Error al copiar resumen:', err)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleShareLink}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg transition border flex items-center gap-1.5 active:scale-95"
          style={{
            color: headerBtnText,
            borderColor: headerBtnBorder,
            backgroundColor: headerBtnBg,
          }}
          title="Copiar enlace de la carta"
        >
          <span>{copiedLink ? '✓ Link copiado' : '🔗 Compartir carta'}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="text-xs font-bold px-3.5 py-1.5 rounded-lg transition border active:scale-95"
          style={{
            backgroundColor: btnColor,
            color: btnTextColor,
            borderColor: btnColor,
          }}
        >
          Hacer cuenta
        </button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-neutral-950/80 backdrop-blur-sm animate-fadeIn">
          <div
            className="w-full max-w-lg border-l h-full flex flex-col justify-between p-6 overflow-y-auto"
            style={{
              backgroundColor: drawerBg,
              color: textColor,
              borderColor: btnColor + '33',
            }}
          >
            <div className="space-y-6">
              {/* Encabezado */}
              <div
                className="flex items-center justify-between pb-4 border-b"
                style={{ borderColor: textColor + '22' }}
              >
                <div>
                  <h2 className="text-xl font-bold" style={{ color: accentColor }}>
                    Hacer Cuentas
                  </h2>
                  <p className="text-xs opacity-75 mt-0.5" style={{ color: textColor }}>
                    Cargá consumos, anotá quiénes comparten la mesa y dividí el total.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="font-bold text-xl px-2 transition hover:opacity-70"
                  style={{ color: textColor }}
                >
                  ✕
                </button>
              </div>

              {/* 1. Personas en la mesa */}
              <div
                className="rounded-xl border p-4 space-y-3"
                style={{
                  backgroundColor: itemBg,
                  borderColor: btnColor + '33',
                }}
              >
                <div className="flex items-center justify-between">
                  <h3
                    className="text-xs font-extrabold uppercase tracking-wider"
                    style={{ color: accentColor }}
                  >
                    1. Personas en la mesa ({people.length})
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {people.map((person, index) => (
                    <div
                      key={person.id}
                      className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5"
                      style={{
                        backgroundColor: drawerBg,
                        borderColor: textColor + '22',
                      }}
                    >
                      <span
                        className="text-[10px] font-black px-1.5 py-0.5 rounded"
                        style={{ backgroundColor: btnColor, color: btnTextColor }}
                      >
                        {String.fromCharCode(65 + (index % 26))}
                      </span>
                      <input
                        type="text"
                        value={person.name}
                        onChange={(e) => handleRenamePerson(person.id, e.target.value)}
                        placeholder={`Persona ${index + 1}`}
                        className="w-full bg-transparent text-xs font-semibold focus:outline-none min-w-0"
                        style={{ color: textColor }}
                      />
                      {people.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemovePerson(person.id)}
                          className="text-xs opacity-60 hover:opacity-100 px-1"
                          style={{ color: textColor }}
                          title="Quitar persona"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddPerson} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newPersonName}
                    onChange={(e) => setNewPersonName(e.target.value)}
                    placeholder="Agregar persona (ej: E o Lucas)..."
                    className="flex-1 border rounded-lg px-3 py-2 text-xs focus:outline-none"
                    style={{
                      backgroundColor: drawerBg,
                      borderColor: btnColor + '44',
                      color: textColor,
                    }}
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg text-xs font-bold transition active:scale-95 whitespace-nowrap"
                    style={{ backgroundColor: btnColor, color: btnTextColor }}
                  >
                    + Persona
                  </button>
                </form>
              </div>

              {/* 2. Agregar productos de la cuenta */}
              <div
                className="rounded-xl border p-4 space-y-3"
                style={{
                  backgroundColor: itemBg,
                  borderColor: btnColor + '33',
                }}
              >
                <h3
                  className="text-xs font-extrabold uppercase tracking-wider"
                  style={{ color: accentColor }}
                >
                  2. Agregar productos de la cuenta
                </h3>

                {catalogProducts.length > 0 && (
                  <div className="flex gap-2">
                    <select
                      value={selectedCatalogProductId}
                      onChange={(e) => setSelectedCatalogProductId(e.target.value)}
                      className="flex-1 border rounded-lg px-3 py-2 text-xs focus:outline-none min-w-0"
                      style={{
                        backgroundColor: drawerBg,
                        borderColor: btnColor + '44',
                        color: textColor,
                      }}
                    >
                      {catalogProducts.map((prod) => (
                        <option key={prod.id} value={prod.id}>
                          {prod.name} — ${prod.price.toLocaleString('es-AR')}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleAddFromCatalog}
                      className="px-3.5 py-2 rounded-lg text-xs font-bold transition active:scale-95 whitespace-nowrap"
                      style={{ backgroundColor: btnColor, color: btnTextColor }}
                    >
                      + Sumar
                    </button>
                  </div>
                )}

                <form onSubmit={handleAddCustomItem} className="flex gap-2">
                  <input
                    type="text"
                    value={customItemName}
                    onChange={(e) => setCustomItemName(e.target.value)}
                    placeholder="Otro consumo o propina..."
                    className="flex-1 border rounded-lg px-3 py-2 text-xs focus:outline-none min-w-0"
                    style={{
                      backgroundColor: drawerBg,
                      borderColor: btnColor + '44',
                      color: textColor,
                    }}
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={customItemPrice}
                    onChange={(e) => setCustomItemPrice(e.target.value)}
                    placeholder="$"
                    className="w-24 border rounded-lg px-2.5 py-2 text-xs focus:outline-none"
                    style={{
                      backgroundColor: drawerBg,
                      borderColor: btnColor + '44',
                      color: textColor,
                    }}
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-lg text-xs font-bold border transition active:scale-95"
                    style={{
                      borderColor: btnColor,
                      color: textColor,
                    }}
                  >
                    +
                  </button>
                </form>
              </div>

              {/* 3. Asignación de consumos por persona */}
              <div className="space-y-3">
                <h3
                  className="text-xs font-extrabold uppercase tracking-wider"
                  style={{ color: accentColor }}
                >
                  3. Destinar cada producto a quién lo consumió
                </h3>

                {billItems.length === 0 ? (
                  <p
                    className="text-xs italic text-center py-6 rounded-xl border opacity-75"
                    style={{
                      backgroundColor: itemBg,
                      borderColor: textColor + '22',
                      color: textColor,
                    }}
                  >
                    Agregá los productos que figuran en la cuenta para repartirlos.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {billItems.map((item) => {
                      const lineTotal =
                        (Number(item.price) || 0) * (Number(item.quantity) || 1)
                      const assignedCount = item.assignedIds.length
                      const splitValue =
                        assignedCount > 0 ? lineTotal / assignedCount : 0

                      return (
                        <div
                          key={item.id}
                          className="rounded-xl border p-3.5 space-y-2.5"
                          style={{
                            backgroundColor: itemBg,
                            borderColor: btnColor + '33',
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p
                                className="text-sm font-bold truncate"
                                style={{ color: textColor }}
                              >
                                {item.name}
                              </p>
                              <p
                                className="text-xs font-semibold"
                                style={{ color: priceColor }}
                              >
                                ${lineTotal.toLocaleString('es-AR', {
                                  minimumFractionDigits: 2,
                                })}
                                {assignedCount > 0 && (
                                  <span
                                    className="text-[11px] font-normal opacity-75 ml-1.5"
                                    style={{ color: textColor }}
                                  >
                                    (${splitValue.toLocaleString('es-AR', {
                                      minimumFractionDigits: 2,
                                      maximumFractionDigits: 2,
                                    })}{' '}
                                    c/u entre {assignedCount})
                                  </span>
                                )}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() => handleChangeQuantity(item.id, -1)}
                                className="w-6 h-6 rounded font-bold text-xs flex items-center justify-center"
                                style={{
                                  backgroundColor: drawerBg,
                                  color: textColor,
                                }}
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
                                onClick={() => handleChangeQuantity(item.id, 1)}
                                className="w-6 h-6 rounded font-bold text-xs flex items-center justify-center"
                                style={{
                                  backgroundColor: drawerBg,
                                  color: textColor,
                                }}
                              >
                                +
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveBillItem(item.id)}
                                className="text-rose-500 hover:text-rose-400 ml-1 text-xs font-bold"
                                title="Eliminar consumo"
                              >
                                🗑
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {people.map((person, idx) => {
                              const active = item.assignedIds.includes(person.id)
                              const label =
                                person.name.trim() ||
                                String.fromCharCode(65 + (idx % 26))

                              return (
                                <button
                                  key={person.id}
                                  type="button"
                                  onClick={() =>
                                    togglePersonAssignment(item.id, person.id)
                                  }
                                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition active:scale-95"
                                  style={{
                                    backgroundColor: active ? btnColor : drawerBg,
                                    color: active ? btnTextColor : textColor,
                                    borderColor: active
                                      ? btnColor
                                      : textColor + '33',
                                  }}
                                >
                                  {active ? '✓ ' : ''}
                                  {label}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* 4. Monto a pagar por persona */}
              <div
                className="rounded-xl border p-4 space-y-2.5"
                style={{
                  backgroundColor: itemBg,
                  borderColor: btnColor + '44',
                }}
              >
                <h3
                  className="text-xs font-extrabold uppercase tracking-wider"
                  style={{ color: accentColor }}
                >
                  4. Cuánto paga cada persona
                </h3>

                <div className="space-y-2">
                  {people.map((person, idx) => {
                    const displayName =
                      person.name.trim() || `Persona ${idx + 1}`
                    const personAmount = totalsByPerson.map[person.id] || 0

                    return (
                      <div
                        key={person.id}
                        className="flex items-center justify-between py-1.5 border-b last:border-b-0"
                        style={{ borderColor: textColor + '15' }}
                      >
                        <span
                          className="text-xs font-bold"
                          style={{ color: textColor }}
                        >
                          {displayName}
                        </span>
                        <span
                          className="text-sm font-black"
                          style={{ color: priceColor }}
                        >
                          ${personAmount.toLocaleString('es-AR', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {totalsByPerson.unassignedTotal > 0 && (
                  <p className="text-[11px] text-rose-400 pt-1">
                    Hay ${totalsByPerson.unassignedTotal.toLocaleString('es-AR', {
                      minimumFractionDigits: 2,
                    })}{' '}
                    sin asignar a ninguna persona.
                  </p>
                )}

                <div
                  className="pt-3 mt-2 border-t flex items-center justify-between"
                  style={{ borderColor: textColor + '22' }}
                >
                  <span
                    className="text-xs font-extrabold uppercase tracking-wider"
                    style={{ color: textColor }}
                  >
                    Total de la cuenta
                  </span>
                  <span
                    className="text-xl font-black"
                    style={{ color: priceColor }}
                  >
                    ${grandTotal.toLocaleString('es-AR', {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-5 space-y-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full py-3 rounded-xl font-black text-xs transition shadow-lg active:scale-95"
                style={{ backgroundColor: btnColor, color: btnTextColor }}
              >
                {copiedSummary
                  ? '✓ Resumen copiado para enviar'
                  : 'Copiar resumen de división'}
              </button>

              {billItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBillItems([])}
                  className="w-full py-2 rounded-xl font-bold text-xs border transition opacity-80 hover:opacity-100"
                  style={{
                    borderColor: textColor + '22',
                    color: textColor,
                  }}
                >
                  Limpiar consumos
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}