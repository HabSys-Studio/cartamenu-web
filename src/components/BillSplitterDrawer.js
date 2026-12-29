'use client'

import { useState, useMemo, useEffect } from 'react'
import MenuQrDrawer from '@/components/MenuQrDrawer'

function formatMoneyAR(value, includeDecimalsForFractions = true) {
  const num = Number(value) || 0
  const rounded = Math.round(num * 100) / 100
  const hasDecimals = Math.abs(rounded % 1) > 0.00001

  if (!includeDecimalsForFractions || !hasDecimals) {
    return Math.round(rounded).toLocaleString('es-AR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })
  }

  return rounded.toLocaleString('es-AR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

export default function BillSplitterDrawer({ settings = {}, categories = [] }) {
  const storageKey = useMemo(() => {
    const identifier = settings?.slug || settings?.id || settings?.name || 'catalogo'
    return `ventia_bill_splitter_v1_${String(identifier).toLowerCase()}`
  }, [settings?.slug, settings?.id, settings?.name])

  const [isOpen, setIsOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedSummary, setCopiedSummary] = useState(false)

  // Participantes
  const [people, setPeople] = useState([])
  const [newPersonName, setNewPersonName] = useState('')
  const [showPeopleDropdown, setShowPeopleDropdown] = useState(false)
  const [paidByPersonId, setPaidByPersonId] = useState({})

  // Catálogo y búsqueda para "Productos de la cuenta:"
  const [productSearch, setProductSearch] = useState('')
  const [selectedCatalogProductId, setSelectedCatalogProductId] = useState('')
  const [catalogAddQty, setCatalogAddQty] = useState(1)

  // Productos precargados en el comercio
  const [accountProducts, setAccountProducts] = useState([])
  const [showAccountProductsDropdown, setShowAccountProductsDropdown] =
    useState(false)

  // Otros consumos (gastos extras compartibles, ej: Propina o producto compartido)
  const [extraItems, setExtraItems] = useState([])
  const [customItemName, setCustomItemName] = useState('')
  const [customItemPrice, setCustomItemPrice] = useState('')

  // Estado individual por participante: { [personId]: { search, selectedProductId, qty, items: [{ productId, quantity }] } }
  const [personAssignments, setPersonAssignments] = useState({})

  // Cargar estado persistido al iniciar
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed.people)) setPeople(parsed.people)
        if (parsed.paidByPersonId && typeof parsed.paidByPersonId === 'object') {
          setPaidByPersonId(parsed.paidByPersonId)
        }
        if (Array.isArray(parsed.accountProducts)) {
          setAccountProducts(parsed.accountProducts)
        }
        if (Array.isArray(parsed.extraItems)) setExtraItems(parsed.extraItems)
        if (
          parsed.personAssignments &&
          typeof parsed.personAssignments === 'object'
        ) {
          setPersonAssignments(parsed.personAssignments)
        }
      }
    } catch (err) {
      console.error('Error al cargar cuenta guardada:', err)
    } finally {
      setHydrated(true)
    }
  }, [storageKey])

  // Guardar cambios automáticamente en localStorage
  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return
    try {
      const payload = {
        people,
        paidByPersonId,
        accountProducts,
        extraItems,
        personAssignments,
      }
      window.localStorage.setItem(storageKey, JSON.stringify(payload))
    } catch (err) {
      console.error('Error al guardar cuenta en localStorage:', err)
    }
  }, [
    hydrated,
    storageKey,
    people,
    paidByPersonId,
    accountProducts,
    extraItems,
    personAssignments,
  ])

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
    const exists = filteredCatalogProducts.some(
      (p) => p.id === selectedCatalogProductId
    )
    if (!exists) {
      setSelectedCatalogProductId(filteredCatalogProducts[0].id)
    }
  }, [filteredCatalogProducts, selectedCatalogProductId])

  const totalAccountUnits = useMemo(() => {
    return accountProducts.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0),
      0
    )
  }, [accountProducts])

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

    const id = `person-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setPeople((prev) => [...prev, { id, name: cleanName }])
    setPersonAssignments((prev) => ({
      ...prev,
      [id]: {
        search: '',
        selectedProductId: accountProducts[0]?.id || '',
        qty: 1,
        items: [],
      },
    }))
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
    setPersonAssignments((prev) => {
      const copy = { ...prev }
      delete copy[id]
      return copy
    })
    setExtraItems((prev) =>
      prev.map((extra) => ({
        ...extra,
        assignedIds: (extra.assignedIds || []).filter((pid) => pid !== id),
      }))
    )
  }

  const togglePersonPaid = (personId) => {
    setPaidByPersonId((prev) => ({
      ...prev,
      [personId]: !prev[personId],
    }))
  }

  const handleAddCatalogToAccount = () => {
    const prod = filteredCatalogProducts.find(
      (p) => p.id === selectedCatalogProductId
    )
    if (!prod) return
    const qtyToAdd = Math.max(1, Number(catalogAddQty) || 1)

    setAccountProducts((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.name.toLowerCase() === prod.name.toLowerCase() &&
          Number(item.price) === Number(prod.price)
      )
      if (existingIdx > -1) {
        const updated = [...prev]
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + qtyToAdd,
        }
        return updated
      }
      return [
        ...prev,
        {
          id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: prod.name,
          description: prod.description || '',
          price: Number(prod.price) || 0,
          quantity: qtyToAdd,
        },
      ]
    })

    setCatalogAddQty(1)
  }

  const handleChangeAccountProductQty = (accountProductId, delta) => {
    setAccountProducts((prev) =>
      prev
        .map((item) => {
          if (item.id !== accountProductId) return item
          const nextQty = item.quantity + delta
          return nextQty > 0 ? { ...item, quantity: nextQty } : null
        })
        .filter(Boolean)
    )
  }

  const handleRemoveAccountProduct = (accountProductId) => {
    setAccountProducts((prev) =>
      prev.filter((item) => item.id !== accountProductId)
    )
    setPersonAssignments((prev) => {
      const next = {}
      Object.entries(prev).forEach(([pid, data]) => {
        next[pid] = {
          ...data,
          items: (data.items || []).filter(
            (it) => it.productId !== accountProductId
          ),
        }
      })
      return next
    })
  }

  const handleAddExtraItem = (e) => {
    e.preventDefault()
    if (!customItemName.trim() || !customItemPrice) return
    const normalizedPrice = Number(String(customItemPrice).replace(',', '.'))
    if (Number.isNaN(normalizedPrice) || normalizedPrice <= 0) return

    setExtraItems((prev) => {
      const existingIdx = prev.findIndex(
        (ex) =>
          ex.name.toLowerCase() === customItemName.trim().toLowerCase() &&
          Number(ex.price) === normalizedPrice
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
          id: `extra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: customItemName.trim(),
          price: normalizedPrice,
          quantity: 1,
          assignedIds: [],
        },
      ]
    })

    setCustomItemName('')
    setCustomItemPrice('')
  }

  const getTotalAssignedAcrossPeople = (accountProductId) => {
    let totalUsed = 0
    people.forEach((p) => {
      const pItems = personAssignments[p.id]?.items || []
      const match = pItems.find((it) => it.productId === accountProductId)
      if (match) {
        totalUsed += Number(match.quantity) || 0
      }
    })
    return totalUsed
  }

  const getRemainingStock = (accountProduct) => {
    const totalInAccount = Number(accountProduct.quantity) || 0
    const usedTotal = getTotalAssignedAcrossPeople(accountProduct.id)
    return Math.max(0, totalInAccount - usedTotal)
  }

  const updatePersonField = (personId, patch) => {
    setPersonAssignments((prev) => {
      const current = prev[personId] || {
        search: '',
        selectedProductId: '',
        qty: 1,
        items: [],
      }
      return {
        ...prev,
        [personId]: {
          ...current,
          ...patch,
        },
      }
    })
  }

  const handleAssignProductToPerson = (personId, availableProductsForPerson) => {
    const pState = personAssignments[personId] || {
      search: '',
      selectedProductId: '',
      qty: 1,
      items: [],
    }
    const prod = availableProductsForPerson.find(
      (p) => p.id === pState.selectedProductId
    )
    if (!prod || prod.remainingStock <= 0) return

    const qtyToAssign = Math.min(
      prod.remainingStock,
      Math.max(1, Number(pState.qty) || 1)
    )

    setPersonAssignments((prev) => {
      const current = prev[personId] || {
        search: '',
        selectedProductId: '',
        qty: 1,
        items: [],
      }
      const existingIdx = (current.items || []).findIndex(
        (it) => it.productId === prod.id
      )
      const nextItems = [...(current.items || [])]

      if (existingIdx > -1) {
        const currentQty = Number(nextItems[existingIdx].quantity) || 0
        nextItems[existingIdx] = {
          ...nextItems[existingIdx],
          quantity: currentQty + qtyToAssign,
        }
      } else {
        nextItems.push({
          productId: prod.id,
          quantity: qtyToAssign,
        })
      }

      const nextRemaining = Math.max(0, prod.remainingStock - qtyToAssign)
      const nextSelectedId =
        nextRemaining > 0
          ? prod.id
          : availableProductsForPerson.find(
              (p) => p.id !== prod.id && p.remainingStock > 0
            )?.id || ''

      return {
        ...prev,
        [personId]: {
          ...current,
          selectedProductId: nextSelectedId,
          items: nextItems,
          qty: 1,
        },
      }
    })
  }

  const handleChangePersonItemQty = (personId, productId, delta) => {
    const accProd = accountProducts.find((p) => p.id === productId)
    if (!accProd) return

    const currentPersonQty =
      Number(
        (personAssignments[personId]?.items || []).find(
          (it) => it.productId === productId
        )?.quantity
      ) || 0

    const remainingFree = getRemainingStock(accProd)
    const maxAllowedForPerson = currentPersonQty + remainingFree

    setPersonAssignments((prev) => {
      const current = prev[personId]
      if (!current) return prev

      const nextItems = (current.items || [])
        .map((it) => {
          if (it.productId !== productId) return it
          const nextQty = (Number(it.quantity) || 0) + delta
          if (nextQty <= 0) return null
          return {
            ...it,
            quantity: Math.min(maxAllowedForPerson, nextQty),
          }
        })
        .filter(Boolean)

      return {
        ...prev,
        [personId]: {
          ...current,
          items: nextItems,
        },
      }
    })
  }

  const handleRemovePersonItem = (personId, productId) => {
    setPersonAssignments((prev) => {
      const current = prev[personId]
      if (!current) return prev
      return {
        ...prev,
        [personId]: {
          ...current,
          items: (current.items || []).filter(
            (it) => it.productId !== productId
          ),
        },
      }
    })
  }

  const toggleExtraForPerson = (extraId, personId) => {
    setExtraItems((prev) =>
      prev.map((extra) => {
        if (extra.id !== extraId) return extra
        const currentIds = extra.assignedIds || []
        const exists = currentIds.includes(personId)
        const nextIds = exists
          ? currentIds.filter((id) => id !== personId)
          : [...currentIds, personId]
        return {
          ...extra,
          assignedIds: nextIds,
        }
      })
    )
  }

  const totalsByPerson = useMemo(() => {
    const map = {}
    people.forEach((p) => {
      map[p.id] = 0
    })

    people.forEach((person) => {
      const pItems = personAssignments[person.id]?.items || []
      pItems.forEach((pItem) => {
        const accProd = accountProducts.find((a) => a.id === pItem.productId)
        if (!accProd) return
        const unitPrice = Number(accProd.price) || 0
        const qty = Number(pItem.quantity) || 0
        map[person.id] = (map[person.id] || 0) + unitPrice * qty
      })
    })

    extraItems.forEach((extra) => {
      const extraTotal =
        (Number(extra.price) || 0) * (Number(extra.quantity) || 1)
      const activeIds = (extra.assignedIds || []).filter((id) =>
        people.some((p) => p.id === id)
      )
      if (activeIds.length > 0) {
        const share = extraTotal / activeIds.length
        activeIds.forEach((pid) => {
          map[pid] = (map[pid] || 0) + share
        })
      }
    })

    return map
  }, [people, personAssignments, accountProducts, extraItems])

  const grandTotal = useMemo(() => {
    const productsSum = accountProducts.reduce(
      (sum, item) =>
        sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
      0
    )
    const extrasSum = extraItems.reduce(
      (sum, item) =>
        sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
      0
    )
    return productsSum + extrasSum
  }, [accountProducts, extraItems])

  const assignedTotal = useMemo(() => {
    const individualSum = people.reduce((sum, person) => {
      const pItems = personAssignments[person.id]?.items || []
      const personProductsSum = pItems.reduce((acc, pItem) => {
        const accProd = accountProducts.find((a) => a.id === pItem.productId)
        if (!accProd) return acc
        return (
          acc + (Number(accProd.price) || 0) * (Number(pItem.quantity) || 0)
        )
      }, 0)
      return sum + personProductsSum
    }, 0)

    const activeExtrasSum = extraItems.reduce((sum, extra) => {
      const extraTotal =
        (Number(extra.price) || 0) * (Number(extra.quantity) || 1)
      const activeCount = (extra.assignedIds || []).filter((id) =>
        people.some((p) => p.id === id)
      ).length
      return activeCount > 0 ? sum + extraTotal : sum
    }, 0)

    return individualSum + activeExtrasSum
  }, [people, personAssignments, accountProducts, extraItems])

  const remainingToAssign = useMemo(() => {
    return Math.max(0, grandTotal - assignedTotal)
  }, [grandTotal, assignedTotal])

  const paidTotal = useMemo(() => {
    return people.reduce((sum, p) => {
      if (!paidByPersonId[p.id]) return sum
      return sum + (totalsByPerson[p.id] || 0)
    }, 0)
  }, [people, paidByPersonId, totalsByPerson])

  const allPeoplePaid = useMemo(() => {
    return (
      people.length > 0 &&
      people.every((person) => Boolean(paidByPersonId[person.id]))
    )
  }, [people, paidByPersonId])

  const handleCopySummary = async () => {
    const lines = [
      `🧾 *HACER CUENTAS — ${settings?.name || 'VENTIA CATÁLOGO DIGITAL'}*`,
    ]

    people.forEach((person, idx) => {
      const displayName = person.name.trim() || `Participante ${idx + 1}`
      const amount = totalsByPerson[person.id] || 0
      const isPaid = Boolean(paidByPersonId[person.id])

      lines.push('')
      lines.push(`*${displayName}:*`)

      const pItems = personAssignments[person.id]?.items || []
      pItems.forEach((pItem) => {
        const accProd = accountProducts.find((a) => a.id === pItem.productId)
        if (!accProd) return
        const unitPrice = Number(accProd.price) || 0
        const qty = Number(pItem.quantity) || 1
        const lineTotal = unitPrice * qty

        lines.push(
          `- $${formatMoneyAR(lineTotal)} - ${accProd.name} (x${qty}) - c/u $${formatMoneyAR(unitPrice)}`
        )
      })

      extraItems.forEach((extra) => {
        const activeIds = (extra.assignedIds || []).filter((id) =>
          people.some((p) => p.id === id)
        )
        if (!activeIds.includes(person.id)) return
        const extraTotal =
          (Number(extra.price) || 0) * (Number(extra.quantity) || 1)
        const share = extraTotal / activeIds.length
        const qtyLabel = Number(extra.quantity) > 1 ? ` (x${extra.quantity})` : ''
        const splitLabel =
          activeIds.length > 1 ? ` [dividido entre ${activeIds.length}]` : ''

        lines.push(
          `- $${formatMoneyAR(share)} - ${extra.name}${qtyLabel}${splitLabel} - c/u $${formatMoneyAR(extra.price)}`
        )
      })

      const paidSuffix = isPaid ? ' ✅ (Abonó)' : ''
      lines.push(`- _*$${formatMoneyAR(amount)} Total*_${paidSuffix}`)
    })

    lines.push('')
    lines.push(`💰 *Total a pagar:* $${formatMoneyAR(grandTotal)}`)

    if (allPeoplePaid) {
      lines.push('')
      lines.push('💪🤝🎉🙌 ¡Todos abonaron su parte! ¡Qué gran equipo!')
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopiedSummary(true)
      setTimeout(() => setCopiedSummary(false), 2200)
    } catch (err) {
      console.error('Error al copiar resumen:', err)
    }
  }

  const handleResetAllBill = () => {
    setPeople([])
    setPaidByPersonId({})
    setAccountProducts([])
    setExtraItems([])
    setPersonAssignments({})
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(storageKey)
      } catch (err) {
        console.error('Error al limpiar cuenta guardada:', err)
      }
    }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <MenuQrDrawer
          slug={settings?.slug}
          restaurantName={settings?.name}
          variant="public"
          settings={settings}
        />

        <button
          type="button"
          onClick={handleShareLink}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg transition border flex items-center gap-1.5 active:scale-95"
          style={{
            color: headerBtnText,
            borderColor: headerBtnBorder,
            backgroundColor: headerBtnBg,
          }}
          title="Copiar enlace del Catálogo Digital"
        >
          <span>{copiedLink ? '✓ Link copiado' : '🔗 Compartir catálogo'}</span>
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

              {/* 1. Participantes: */}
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

                {/* Botón desplegable Participantes */}
                <div
                  className="rounded-lg border overflow-hidden"
                  style={{
                    backgroundColor: drawerBg,
                    borderColor: textColor + '22',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setShowPeopleDropdown((prev) => !prev)}
                    className="w-full px-3 py-2.5 text-xs font-bold flex items-center justify-between transition"
                    style={{ color: textColor }}
                  >
                    <span>Participantes ({people.length})</span>
                    <span>{showPeopleDropdown ? '▲' : '▼'}</span>
                  </button>

                  {showPeopleDropdown && (
                    <div
                      className="p-2.5 border-t space-y-2"
                      style={{ borderColor: textColor + '18' }}
                    >
                      {people.length === 0 ? (
                        <p
                          className="text-[11px] italic opacity-70"
                          style={{ color: textColor }}
                        >
                          Todavía no agregaste participantes.
                        </p>
                      ) : (
                        people.map((person, index) => (
                          <div
                            key={person.id}
                            className="flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5"
                            style={{
                              backgroundColor: itemBg,
                              borderColor: textColor + '18',
                            }}
                          >
                            <input
                              type="text"
                              value={person.name}
                              onChange={(e) =>
                                handleRenamePerson(person.id, e.target.value)
                              }
                              placeholder={`Participante ${index + 1}`}
                              className="w-full bg-transparent text-xs font-semibold focus:outline-none min-w-0"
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
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Productos de la cuenta: */}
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

                    {/* Cuadro de resultados de la búsqueda + cantidad + agregar */}
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedCatalogProductId}
                        onChange={(e) => {
                          setSelectedCatalogProductId(e.target.value)
                          setCatalogAddQty(1)
                        }}
                        className="flex-1 border rounded-lg p-2.5 text-xs focus:outline-none min-w-0"
                        style={{
                          backgroundColor: drawerBg,
                          borderColor: btnColor + '44',
                          color: textColor,
                        }}
                      >
                        {filteredCatalogProducts.length === 0 ? (
                          <option value="">Sin resultados</option>
                        ) : (
                          filteredCatalogProducts.map((prod) => (
                            <option key={prod.id} value={prod.id}>
                              {prod.name} — ${formatMoneyAR(prod.price)}
                            </option>
                          ))
                        )}
                      </select>

                      <div
                        className="flex items-center gap-1 rounded-lg border px-1.5 py-1 flex-shrink-0"
                        style={{
                          backgroundColor: drawerBg,
                          borderColor: textColor + '22',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setCatalogAddQty((prev) => Math.max(1, prev - 1))
                          }
                          className="w-6 h-6 font-bold rounded flex items-center justify-center text-xs"
                          style={{ color: textColor }}
                        >
                          -
                        </button>
                        <span
                          className="text-xs font-bold w-4 text-center"
                          style={{ color: textColor }}
                        >
                          {catalogAddQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCatalogAddQty((prev) => prev + 1)}
                          className="w-6 h-6 font-bold rounded flex items-center justify-center text-xs"
                          style={{ color: textColor }}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProductSearch('')
                            setCatalogAddQty(1)
                          }}
                          className="text-rose-500 hover:text-rose-400 text-xs font-bold px-0.5"
                          title="Limpiar selección"
                        >
                          🗑
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddCatalogToAccount}
                        disabled={filteredCatalogProducts.length === 0}
                        className="px-3 py-2.5 rounded-lg text-xs font-bold transition active:scale-95 whitespace-nowrap disabled:opacity-40"
                        style={{ backgroundColor: btnColor, color: btnTextColor }}
                      >
                        + Sumar
                      </button>
                    </div>
                  </div>
                )}

                {/* Desplegable Total de productos consumidos */}
                <div
                  className="rounded-lg border overflow-hidden"
                  style={{
                    backgroundColor: drawerBg,
                    borderColor: textColor + '22',
                  }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setShowAccountProductsDropdown((prev) => !prev)
                    }
                    className="w-full px-3 py-2.5 text-xs font-bold flex items-center justify-between transition"
                    style={{ color: textColor }}
                  >
                    <span>
                      Total de productos consumidos ({totalAccountUnits})
                    </span>
                    <span>{showAccountProductsDropdown ? '▲' : '▼'}</span>
                  </button>

                  {showAccountProductsDropdown && (
                    <div
                      className="p-2.5 border-t space-y-2"
                      style={{ borderColor: textColor + '18' }}
                    >
                      {accountProducts.length === 0 ? (
                        <p
                          className="text-[11px] italic opacity-70"
                          style={{ color: textColor }}
                        >
                          Aún no sumaste productos a la cuenta.
                        </p>
                      ) : (
                        accountProducts.map((accItem) => (
                          <div
                            key={accItem.id}
                            className="flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2"
                            style={{
                              backgroundColor: itemBg,
                              borderColor: textColor + '18',
                            }}
                          >
                            <div className="min-w-0">
                              <p
                                className="text-xs font-bold truncate"
                                style={{ color: textColor }}
                              >
                                {accItem.name}
                              </p>
                              <p
                                className="text-[11px] font-semibold"
                                style={{ color: priceColor }}
                              >
                                $
                                {formatMoneyAR(
                                  Number(accItem.price) *
                                    Number(accItem.quantity)
                                )}{' '}
                                <span
                                  className="font-normal opacity-75"
                                  style={{ color: textColor }}
                                >
                                  (${formatMoneyAR(accItem.price)} c/u)
                                </span>
                              </p>
                            </div>

                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  handleChangeAccountProductQty(accItem.id, -1)
                                }
                                className="w-6 h-6 font-bold rounded flex items-center justify-center text-xs"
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
                                {accItem.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleChangeAccountProductQty(accItem.id, 1)
                                }
                                className="w-6 h-6 font-bold rounded flex items-center justify-center text-xs"
                                style={{
                                  backgroundColor: drawerBg,
                                  color: textColor,
                                }}
                              >
                                +
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveAccountProduct(accItem.id)
                                }
                                className="text-rose-500 hover:text-rose-400 ml-1 text-xs font-bold"
                                title="Quitar producto de la cuenta"
                              >
                                🗑
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Otro consumo (Ej: Propina) */}
                <form onSubmit={handleAddExtraItem} className="flex gap-2">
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

                <p
                  className="text-[11px] leading-relaxed opacity-75 pt-0.5"
                  style={{ color: textColor }}
                >
                  (*En caso de compartir el gasto de uno o más productos,
                  agregarlo aquí manualmente, para poder realizar el cálculo
                  correspondiente.)
                </p>
              </div>

              {/* 3. Bloques por Participante */}
              {people.length > 0 && (
                <div className="space-y-3.5">
                  {people.map((person, index) => {
                    const displayName =
                      person.name.trim() || `Participante ${index + 1}`
                    const isPaid = Boolean(paidByPersonId[person.id])
                    const personTotal = totalsByPerson[person.id] || 0

                    const pState = personAssignments[person.id] || {
                      search: '',
                      selectedProductId: '',
                      qty: 1,
                      items: [],
                    }

                    const availableProductsForPerson = accountProducts
                      .map((accProd) => {
                        const remaining = getRemainingStock(accProd)
                        return {
                          ...accProd,
                          remainingStock: remaining,
                        }
                      })
                      .filter((p) => {
                        if (p.remainingStock <= 0) return false
                        const q = (pState.search || '').trim().toLowerCase()
                        if (!q) return true
                        return (
                          p.name.toLowerCase().includes(q) ||
                          (p.description || '').toLowerCase().includes(q)
                        )
                      })

                    const activeSelectedProd =
                      availableProductsForPerson.find(
                        (p) => p.id === pState.selectedProductId
                      ) || availableProductsForPerson[0]

                    const maxSelectableQty = activeSelectedProd
                      ? activeSelectedProd.remainingStock
                      : 1
                    const currentPickQty = Math.min(
                      Math.max(1, Number(pState.qty) || 1),
                      Math.max(1, maxSelectableQty)
                    )

                    return (
                      <div
                        key={person.id}
                        className={`rounded-xl border p-3.5 space-y-3 transition ${
                          isPaid ? 'opacity-70' : ''
                        }`}
                        style={{
                          backgroundColor: itemBg,
                          borderColor: isPaid ? '#22c55e66' : btnColor + '33',
                        }}
                      >
                        <div
                          className="flex items-center justify-between gap-2 pb-2 border-b"
                          style={{ borderColor: textColor + '18' }}
                        >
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

                        {/* Buscador/selector de productos precargados + cantidad + sumar */}
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={pState.search || ''}
                            onChange={(e) =>
                              updatePersonField(person.id, {
                                search: e.target.value,
                              })
                            }
                            placeholder="Buscar productos..."
                            className="w-full border rounded-lg px-3 py-2 text-xs focus:outline-none"
                            style={{
                              backgroundColor: drawerBg,
                              borderColor: btnColor + '44',
                              color: textColor,
                            }}
                          />

                          <div className="flex items-center gap-2">
                            <select
                              value={activeSelectedProd?.id || ''}
                              onChange={(e) =>
                                updatePersonField(person.id, {
                                  selectedProductId: e.target.value,
                                  qty: 1,
                                })
                              }
                              className="flex-1 border rounded-lg p-2 text-xs focus:outline-none min-w-0"
                              style={{
                                backgroundColor: drawerBg,
                                borderColor: btnColor + '44',
                                color: textColor,
                              }}
                            >
                              {availableProductsForPerson.length === 0 ? (
                                <option value="">
                                  Sin productos disponibles
                                </option>
                              ) : (
                                availableProductsForPerson.map((prod) => (
                                  <option key={prod.id} value={prod.id}>
                                    {prod.name} (Disp: {prod.remainingStock}) — $
                                    {formatMoneyAR(prod.price)}
                                  </option>
                                ))
                              )}
                            </select>

                            <div
                              className="flex items-center gap-1 rounded-lg border px-1.5 py-1 flex-shrink-0"
                              style={{
                                backgroundColor: drawerBg,
                                borderColor: textColor + '22',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  updatePersonField(person.id, {
                                    qty: Math.max(1, currentPickQty - 1),
                                  })
                                }
                                className="w-6 h-6 font-bold rounded flex items-center justify-center text-xs"
                                style={{ color: textColor }}
                              >
                                -
                              </button>
                              <span
                                className="text-xs font-bold w-4 text-center"
                                style={{ color: textColor }}
                              >
                                {currentPickQty}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updatePersonField(person.id, {
                                    qty: Math.min(
                                      maxSelectableQty,
                                      currentPickQty + 1
                                    ),
                                  })
                                }
                                className="w-6 h-6 font-bold rounded flex items-center justify-center text-xs"
                                style={{ color: textColor }}
                              >
                                +
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updatePersonField(person.id, {
                                    search: '',
                                    qty: 1,
                                  })
                                }
                                className="text-rose-500 hover:text-rose-400 text-xs font-bold px-0.5"
                                title="Resetear selección"
                              >
                                🗑
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const stateWithActive = {
                                  ...pState,
                                  selectedProductId:
                                    activeSelectedProd?.id || '',
                                  qty: currentPickQty,
                                }
                                setPersonAssignments((prev) => ({
                                  ...prev,
                                  [person.id]: stateWithActive,
                                }))
                                handleAssignProductToPerson(
                                  person.id,
                                  availableProductsForPerson
                                )
                              }}
                              disabled={!activeSelectedProd}
                              className="px-3 py-2 rounded-lg text-xs font-bold transition active:scale-95 whitespace-nowrap disabled:opacity-40"
                              style={{
                                backgroundColor: btnColor,
                                color: btnTextColor,
                              }}
                            >
                              + Sumar
                            </button>
                          </div>
                        </div>

                        {/* Productos elegidos por este participante en columna */}
                        {(pState.items || []).length > 0 && (
                          <div className="space-y-2 pt-1">
                            {(pState.items || []).map((pItem) => {
                              const accProd = accountProducts.find(
                                (a) => a.id === pItem.productId
                              )
                              if (!accProd) return null
                              const unitPrice = Number(accProd.price) || 0
                              const qty = Number(pItem.quantity) || 1
                              const subtotal = unitPrice * qty

                              return (
                                <div
                                  key={pItem.productId}
                                  className="rounded-lg border px-3 py-2 flex items-center justify-between gap-2"
                                  style={{
                                    backgroundColor: drawerBg,
                                    borderColor: textColor + '18',
                                  }}
                                >
                                  <div className="min-w-0">
                                    <p
                                      className="text-xs font-bold truncate"
                                      style={{ color: textColor }}
                                    >
                                      {qty}x {accProd.name}
                                    </p>
                                    <p
                                      className="text-[11px] font-semibold mt-0.5"
                                      style={{ color: priceColor }}
                                    >
                                      ${formatMoneyAR(subtotal)}{' '}
                                      <span
                                        className="font-normal opacity-75"
                                        style={{ color: textColor }}
                                      >
                                        (${formatMoneyAR(unitPrice)} c/u)
                                      </span>
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1 flex-shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleChangePersonItemQty(
                                          person.id,
                                          pItem.productId,
                                          -1
                                        )
                                      }
                                      className="w-6 h-6 font-bold rounded flex items-center justify-center text-xs"
                                      style={{
                                        backgroundColor: itemBg,
                                        color: textColor,
                                      }}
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
                                        handleChangePersonItemQty(
                                          person.id,
                                          pItem.productId,
                                          1
                                        )
                                      }
                                      className="w-6 h-6 font-bold rounded flex items-center justify-center text-xs"
                                      style={{
                                        backgroundColor: itemBg,
                                        color: textColor,
                                      }}
                                    >
                                      +
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRemovePersonItem(
                                          person.id,
                                          pItem.productId
                                        )
                                      }
                                      className="text-rose-500 hover:text-rose-400 ml-1 text-xs font-bold"
                                      title="Quitar consumo de este participante"
                                    >
                                      🗑
                                    </button>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}

                        {/* Otros consumos en columna con nombres entre corchetes */}
                        {extraItems.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            <p
                              className="text-[10px] font-bold uppercase tracking-wider opacity-70"
                              style={{ color: textColor }}
                            >
                              Otros consumos:
                            </p>
                            <div className="flex flex-col gap-1.5">
                              {extraItems.map((extra) => {
                                const unitPrice = Number(extra.price) || 0
                                const qty = Number(extra.quantity) || 1
                                const extraTotal = unitPrice * qty
                                const activePeople = people.filter((p) =>
                                  (extra.assignedIds || []).includes(p.id)
                                )
                                const isActive = activePeople.some(
                                  (p) => p.id === person.id
                                )
                                const count = activePeople.length
                                const splitShare =
                                  count > 0 ? extraTotal / count : extraTotal
                                const namesBracket = activePeople
                                  .map(
                                    (p, i) =>
                                      p.name.trim() || `Participante ${i + 1}`
                                  )
                                  .join(', ')

                                return (
                                  <button
                                    key={extra.id}
                                    type="button"
                                    onClick={() =>
                                      toggleExtraForPerson(extra.id, person.id)
                                    }
                                    className="w-full px-3 py-2 rounded-lg text-[11px] font-bold border transition active:scale-95 text-left"
                                    style={{
                                      backgroundColor: isActive
                                        ? btnColor
                                        : drawerBg,
                                      color: isActive
                                        ? btnTextColor
                                        : textColor,
                                      borderColor: isActive
                                        ? btnColor
                                        : textColor + '33',
                                      opacity: isActive ? 1 : 0.75,
                                    }}
                                  >
                                    <div>
                                      {extra.name} — ${formatMoneyAR(unitPrice)}{' '}
                                      c/u
                                      {qty > 1 &&
                                        ` (Total: $${formatMoneyAR(extraTotal)})`}
                                    </div>
                                    {count > 0 && (
                                      <div className="text-[10px] font-extrabold mt-0.5">
                                        [{namesBracket}] • $
                                        {formatMoneyAR(splitShare)} c/u
                                      </div>
                                    )}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {/* Pie de tarjeta: Marcar pago a la izquierda y TOTAL [NOMBRE] a la derecha */}
                        <div
                          className="pt-2.5 border-t flex items-center justify-between gap-2"
                          style={{ borderColor: textColor + '18' }}
                        >
                          <button
                            type="button"
                            onClick={() => togglePersonPaid(person.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold border transition active:scale-95"
                            style={{
                              backgroundColor: isPaid ? '#16a34a' : drawerBg,
                              color: isPaid ? '#ffffff' : textColor,
                              borderColor: isPaid
                                ? '#16a34a'
                                : textColor + '33',
                            }}
                          >
                            {isPaid ? '✓ Abonó' : 'Marcar pago'}
                          </button>

                          <div className="text-right">
                            <span
                              className="block text-[10px] font-bold uppercase tracking-wider opacity-75"
                              style={{ color: textColor }}
                            >
                              TOTAL {displayName.toUpperCase()}
                            </span>
                            <span
                              className="text-sm font-black"
                              style={{ color: priceColor }}
                            >
                              ${formatMoneyAR(personTotal)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Resumen final por persona, resto por repartir y total a pagar */}
              {(people.length > 0 || grandTotal > 0) && (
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
                    const personAmount = totalsByPerson[person.id] || 0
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
                          ${formatMoneyAR(personAmount)}
                        </span>
                      </div>
                    )
                  })}

                  {paidTotal > 0 && (
                    <div
                      className="pt-1 flex items-center justify-between text-xs"
                      style={{ color: textColor }}
                    >
                      <span className="opacity-80">Abonado hasta ahora:</span>
                      <span className="font-bold text-emerald-400">
                        ${formatMoneyAR(paidTotal)}
                      </span>
                    </div>
                  )}

                  <div
                    className="pt-2 border-t flex items-center justify-between text-xs"
                    style={{
                      borderColor: textColor + '18',
                      color: textColor,
                    }}
                  >
                    <span className="font-bold uppercase tracking-wider opacity-80">
                      Resto por repartir
                    </span>
                    <span
                      className="font-black"
                      style={{
                        color: remainingToAssign > 0 ? '#f87171' : '#4ade80',
                      }}
                    >
                      ${formatMoneyAR(remainingToAssign)}
                    </span>
                  </div>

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
                      ${formatMoneyAR(grandTotal)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {(people.length > 0 || grandTotal > 0) && (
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
                  onClick={handleResetAllBill}
                  className="w-full py-2 rounded-xl font-bold text-xs border transition opacity-80 hover:opacity-100"
                  style={{
                    borderColor: textColor + '22',
                    color: textColor,
                  }}
                >
                  Limpiar consumos y cuenta
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
