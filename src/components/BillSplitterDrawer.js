'use client'

import { useState, useMemo, useEffect } from 'react'

export default function BillSplitterDrawer({ settings = {}, categories = [] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedSummary, setCopiedSummary] = useState(false)

  const [people, setPeople] = useState([])
  const [newPersonName, setNewPersonName] = useState('')
  const [paidByPersonId, setPaidByPersonId] = useState({})

  const [billItems, setBillItems] = useState([])
  const [productSearch, setProductSearch] = useState('')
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
          name: prod.name || '',
          description: prod.description || '',
          price: Number(prod.price) || 0,
          categoryName: cat.name || '',
        })
      })
    })
    return list
  }, [categories])

  const filteredCatalogProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    if (!q) return catalogProducts
    return catalogProducts.filter(
      (prod) =>
        prod.name.toLowerCase().includes(q) ||
        prod.description.toLowerCase().includes(q) ||
        prod.categoryName.toLowerCase().includes(q)
    )
  }, [catalogProducts, productSearch])

  useEffect(() => {
    if (filteredCatalogProducts.length === 0) {
      setSelectedCatalogProductId('')
      return
    }
    const stillExists = filteredCatalogProducts.some(
      (p) => p.id === selectedCatalogProductId
    )
    if (!stillExists) {
      setSelectedCatalogProductId(filteredCatalogProducts[0].id)
    }
  }, [filteredCatalogProducts, selectedCatalogProductId])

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
    if (!cleanName) return

    const newPerson = {
      id: `person-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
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
    setPeople((prev) => prev.filter((person) => person.id !== id))
    setPaidByPersonId((prev) => {
      const copy = { ...prev }
      delete copy[id]
      return copy
    })
    setBillItems((prev) =>
      prev.map((item) => ({
        ...item,
        assignedIds: item.assignedIds.filter((pid) => pid !== id),
      }))
    )
  }

  const togglePersonPaid = (personId) => {
    setPaidByPersonId((prev) => ({
      ...prev,
      [personId]: !prev[personId],
    }))
  }

  const addBillEntry = (name, price) => {
    const numericPrice = Number(price)
    if (!name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) return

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
          assignedIds: [],
        },
      ]
    })
  }

  const handleAddFromCatalog = () => {
    const prod = filteredCatalogProducts.find(
      (p) => p.id === selectedCatalogProductId
    )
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

  const paidTotal = useMemo(() => {
    return people.reduce((sum, p) => {
      if (!paidByPersonId[p.id]) return sum
      return sum + (totalsByPerson.map[p.id] || 0)
    }, 0)
  }, [people, paidByPersonId, totalsByPerson])

  const handleCopySummary = async () => {
    const lines = [
      `🧾 *HACER CUENTAS — ${settings?.name || 'CARTA MENÚ'}*`,
      '',
      ...people.map((person, idx) => {
        const displayName = person.name.trim() || `Participante ${idx + 1}`
        const amount = totalsByPerson.map[person.id] || 0
        const paidTag = paidByPersonId[person.id] ? ' ✅ (Abonó)' : ''
        return `• *${displayName}:* $${amount.toLocaleString('es-AR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}${paidTag}`
      }),
      '',
      `💰 *Total a pagar:* $${grandTotal.toLocaleString('es-AR', {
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
        <div
          className="fixed inset-0 z-50 flex justify-end bg-neutral-950/80 animate-fadeIn"
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            zIndex: 50,
          }}
        >
          <div
            className="w-full max-w-md border-l flex flex-col justify-between p-6 overflow-y-auto"
            style={{
              backgroundColor: drawerBg,
              color: textColor,
              borderColor: btnColor + '33',
              height: '100vh',
              maxHeight: '100dvh',
            }}
          >
            <div className="space-y-5">
              {/* Encabezado */}
              <div
                className="flex items-center justify-between pb-4 border-b"
                style={{ borderColor: textColor + '22' }}
              >
                <h2 className="text-xl font-bold" style={{ color: accentColor }}>
                  Hacer Cuentas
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

              {/* Participantes: */}
              <div
                className="rounded-lg border p-3.5 space-y-3"
                style={{
                  backgroundColor: itemBg,
                  borderColor: btnColor + '22',
                }}
              >
                <label
                  className="block text-xs font-semibold"
                  style={{ color: textColor }}
                >
                  Participantes:
                </label>

                <form onSubmit={handleAddPerson} className="flex gap-2">
                  <input
                    type="text"
                    value={newPersonName}
                    onChange={(e) => setNewPersonName(e.target.value)}
                    placeholder="Nombre del participante..."
                    className="flex-1 border rounded-lg p-2.5 text-xs focus:outline-none min-w-0"
                    style={{
                      backgroundColor: drawerBg,
                      borderColor: btnColor + '44',
                      color: textColor,
                    }}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-lg text-xs font-bold transition active:scale-95 whitespace-nowrap"
                    style={{ backgroundColor: btnColor, color: btnTextColor }}
                  >
                    + Agregar
                  </button>
                </form>

                {people.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {people.map((person, index) => (
                      <div
                        key={person.id}
                        className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                        style={{
                          backgroundColor: drawerBg,
                          borderColor: textColor + '22',
                        }}
                      >
                        <input
                          type="text"
                          value={person.name}
                          onChange={(e) =>
                            handleRenamePerson(person.id, e.target.value)
                          }
                          placeholder={`Participante ${index + 1}`}
                          className="w-full bg-transparent text-xs font-bold focus:outline-none min-w-0"
                          style={{ color: textColor }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePerson(person.id)}
                          className="text-rose-500 hover:text-rose-400 text-xs font-bold px-1"
                          title="Quitar participante"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Productos de la cuenta: */}
              <div
                className="rounded-lg border p-3.5 space-y-3"
                style={{
                  backgroundColor: itemBg,
                  borderColor: btnColor + '22',
                }}
              >
                <label
                  className="block text-xs font-semibold"
                  style={{ color: textColor }}
                >
                  Productos de la cuenta:
                </label>

                {catalogProducts.length > 0 && (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Buscar por nombre o descripción..."
                      className="w-full border rounded-lg p-2.5 text-xs focus:outline-none"
                      style={{
                        backgroundColor: drawerBg,
                        borderColor: btnColor + '44',
                        color: textColor,
                      }}
                    />

                    <div className="flex gap-2">
                      <select
                        value={selectedCatalogProductId}
                        onChange={(e) =>
                          setSelectedCatalogProductId(e.target.value)
                        }
                        className="flex-1 border rounded-lg p-2.5 text-xs focus:outline-none min-w-0"
                        style={{
                          backgroundColor: drawerBg,
                          borderColor: btnColor + '44',
                          color: textColor,
                        }}
                      >
                        {filteredCatalogProducts.length === 0 ? (
                          <option value="">Sin coincidencias</option>
                        ) : (
                          filteredCatalogProducts.map((prod) => (
                            <option key={prod.id} value={prod.id}>
                              {prod.name} — ${prod.price.toLocaleString('es-AR')}
                            </option>
                          ))
                        )}
                      </select>
                      <button
                        type="button"
                        onClick={handleAddFromCatalog}
                        disabled={filteredCatalogProducts.length === 0}
                        className="px-3.5 py-2.5 rounded-lg text-xs font-bold transition active:scale-95 whitespace-nowrap disabled:opacity-40"
                        style={{ backgroundColor: btnColor, color: btnTextColor }}
                      >
                        + Sumar
                      </button>
                    </div>
                  </div>
                )}

                <form onSubmit={handleAddCustomItem} className="flex gap-2">
                  <input
                    type="text"
                    value={customItemName}
                    onChange={(e) => setCustomItemName(e.target.value)}
                    placeholder="Otro consumo (Ej: Propina)"
                    className="flex-1 border rounded-lg p-2.5 text-xs focus:outline-none min-w-0"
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
                    className="w-24 border rounded-lg p-2.5 text-xs focus:outline-none"
                    style={{
                      backgroundColor: drawerBg,
                      borderColor: btnColor + '44',
                      color: textColor,
                    }}
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2.5 rounded-lg text-xs font-bold border transition active:scale-95"
                    style={{
                      borderColor: btnColor,
                      color: textColor,
                    }}
                  >
                    +
                  </button>
                </form>
              </div>

              {/* Bloques principales por Participante */}
              {people.length > 0 && (
                <div className="space-y-3.5">
                  {people.map((person, index) => {
                    const displayName =
                      person.name.trim() || `Participante ${index + 1}`
                    const isPaid = Boolean(paidByPersonId[person.id])
                    const personTotal = totalsByPerson.map[person.id] || 0

                    return (
                      <div
                        key={person.id}
                        className={`rounded-xl border p-3.5 space-y-3 transition ${
                          isPaid ? 'opacity-70' : ''
                        }`}
                        style={{
                          backgroundColor: itemBg,
                          borderColor: isPaid
                            ? '#22c55e66'
                            : btnColor + '33',
                        }}
                      >
                        <div
                          className="flex items-center justify-between gap-2 pb-2 border-b"
                          style={{ borderColor: textColor + '18' }}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <h3
                              className="text-sm font-extrabold truncate"
                              style={{ color: accentColor }}
                            >
                              {displayName}
                            </h3>
                            {isPaid && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-700/60">
                                Abonó
                              </span>
                            )}
                          </div>
                        </div>

                        {billItems.length === 0 ? (
                          <p
                            className="text-xs italic opacity-65 py-1"
                            style={{ color: textColor }}
                          >
                            Aún no hay productos cargados en la cuenta.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {billItems.map((item) => {
                              const unitPrice = Number(item.price) || 0
                              const qty = Number(item.quantity) || 1
                              const lineTotal = unitPrice * qty
                              const isAssigned = item.assignedIds.includes(
                                person.id
                              )
                              const assignedCount = item.assignedIds.length
                              const personShareForItem = isAssigned
                                ? lineTotal / assignedCount
                                : 0

                              return (
                                <div
                                  key={item.id}
                                  className="rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2"
                                  style={{
                                    backgroundColor: drawerBg,
                                    borderColor: isAssigned
                                      ? btnColor + '44'
                                      : textColor + '15',
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      togglePersonAssignment(item.id, person.id)
                                    }
                                    className="flex items-start gap-2 text-left min-w-0 flex-1"
                                  >
                                    <span
                                      className="mt-0.5 w-4 h-4 rounded flex items-center justify-center text-[10px] font-black border flex-shrink-0"
                                      style={{
                                        backgroundColor: isAssigned
                                          ? btnColor
                                          : 'transparent',
                                        color: isAssigned
                                          ? btnTextColor
                                          : textColor,
                                        borderColor: isAssigned
                                          ? btnColor
                                          : textColor + '44',
                                      }}
                                    >
                                      {isAssigned ? '✓' : ''}
                                    </span>

                                    <div className="min-w-0">
                                      <p
                                        className="text-xs font-bold truncate"
                                        style={{ color: textColor }}
                                      >
                                        {item.name}
                                      </p>
                                      <p
                                        className="text-[11px] font-semibold mt-0.5"
                                        style={{ color: priceColor }}
                                      >
                                        ${lineTotal.toLocaleString('es-AR', {
                                          minimumFractionDigits: 2,
                                        })}{' '}
                                        <span
                                          className="font-normal opacity-75"
                                          style={{ color: textColor }}
                                        >
                                          (${unitPrice.toLocaleString('es-AR', {
                                            minimumFractionDigits: 2,
                                          })}{' '}
                                          c/u)
                                        </span>
                                        {isAssigned && assignedCount > 1 && (
                                          <span
                                            className="block text-[10px] opacity-80"
                                            style={{ color: textColor }}
                                          >
                                            Parte de {displayName}: $
                                            {personShareForItem.toLocaleString(
                                              'es-AR',
                                              {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                              }
                                            )}
                                          </span>
                                        )}
                                      </p>
                                    </div>
                                  </button>

                                  <div className="flex items-center gap-1 flex-shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleChangeQuantity(item.id, -1)
                                      }
                                      className="w-6 h-6 font-bold rounded flex items-center justify-center text-xs transition"
                                      style={{
                                        backgroundColor: itemBg,
                                        color: textColor,
                                      }}
                                      title="Restar unidad"
                                    >
                                      -
                                    </button>
                                    <span
                                      className="text-xs font-bold w-4 text-center"
                                      style={{ color: textColor }}
                                    >
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleChangeQuantity(item.id, 1)
                                      }
                                      className="w-6 h-6 font-bold rounded flex items-center justify-center text-xs transition"
                                      style={{
                                        backgroundColor: itemBg,
                                        color: textColor,
                                      }}
                                      title="Sumar unidad"
                                    >
                                      +
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRemoveBillItem(item.id)
                                      }
                                      className="text-rose-500 hover:text-rose-400 ml-1 text-xs font-bold"
                                      title="Eliminar producto"
                                    >
                                      🗑
                                    </button>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}

                        {/* Pie de tarjeta: botón de abonó a la izquierda del total */}
                        <div
                          className="pt-2.5 border-t flex items-center justify-between gap-2"
                          style={{ borderColor: textColor + '18' }}
                        >
                          <button
                            type="button"
                            onClick={() => togglePersonPaid(person.id)}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition active:scale-95 flex items-center gap-1.5"
                            style={{
                              backgroundColor: isPaid ? '#16a34a' : drawerBg,
                              color: isPaid ? '#ffffff' : textColor,
                              borderColor: isPaid
                                ? '#16a34a'
                                : textColor + '33',
                            }}
                          >
                            <span>{isPaid ? '✓ Abonó' : 'Marcar pago'}</span>
                          </button>

                          <div className="text-right">
                            <span
                              className="block text-[10px] uppercase tracking-wider opacity-70"
                              style={{ color: textColor }}
                            >
                              Total {displayName}
                            </span>
                            <span
                              className="text-sm font-black"
                              style={{ color: priceColor }}
                            >
                              ${personTotal.toLocaleString('es-AR', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Resumen final por persona y total general */}
              {(people.length > 0 || billItems.length > 0) && (
                <div
                  className="rounded-xl border p-3.5 space-y-2"
                  style={{
                    backgroundColor: itemBg,
                    borderColor: btnColor + '44',
                  }}
                >
                  {people.map((person, idx) => {
                    const displayName =
                      person.name.trim() || `Participante ${idx + 1}`
                    const personAmount = totalsByPerson.map[person.id] || 0
                    const isPaid = Boolean(paidByPersonId[person.id])

                    return (
                      <div
                        key={person.id}
                        className="flex items-center justify-between py-1 border-b last:border-b-0"
                        style={{ borderColor: textColor + '15' }}
                      >
                        <span
                          className="text-xs font-bold"
                          style={{ color: textColor }}
                        >
                          {displayName}{' '}
                          {isPaid && (
                            <span className="text-emerald-400 font-semibold">
                              (✓)
                            </span>
                          )}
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

                  {totalsByPerson.unassignedTotal > 0 && (
                    <p className="text-[11px] text-rose-400 pt-1">
                      Sin asignar: $
                      {totalsByPerson.unassignedTotal.toLocaleString('es-AR', {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                  )}

                  {paidTotal > 0 && (
                    <div
                      className="pt-1 flex items-center justify-between text-xs"
                      style={{ color: textColor }}
                    >
                      <span className="opacity-80">Abonado hasta ahora:</span>
                      <span className="font-bold text-emerald-400">
                        ${paidTotal.toLocaleString('es-AR', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  )}

                  <div
                    className="pt-2.5 mt-1 border-t flex items-center justify-between"
                    style={{ borderColor: textColor + '22' }}
                  >
                    <div>
                      <p
                        className="text-xs font-bold uppercase tracking-wider opacity-80"
                        style={{ color: textColor }}
                      >
                        Total a pagar
                      </p>
                    </div>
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
              )}
            </div>

            {billItems.length > 0 && (
              <div className="pt-4 space-y-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="w-full py-3 rounded-xl font-black text-xs transition shadow-lg active:scale-95"
                  style={{ backgroundColor: btnColor, color: btnTextColor }}
                >
                  {copiedSummary
                    ? '✓ Resumen copiado'
                    : 'Copiar resumen de división'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setBillItems([])
                    setPaidByPersonId({})
                  }}
                  className="w-full py-2 rounded-xl font-bold text-xs border transition opacity-80 hover:opacity-100"
                  style={{
                    borderColor: textColor + '22',
                    color: textColor,
                  }}
                >
                  Limpiar consumos
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}