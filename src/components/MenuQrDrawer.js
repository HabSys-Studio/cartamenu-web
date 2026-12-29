'use client'

import { useState, useEffect, useCallback } from 'react'
import QRCode from 'qrcode'

export default function MenuQrDrawer({
  slug = '',
  restaurantName = 'VENTIA',
  variant = 'public', // 'public' | 'admin'
  settings = {},
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [publicUrl, setPublicUrl] = useState('')
  const [copiedUrl, setCopiedUrl] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const cleanSlug = String(slug || '').replace(/^\/+/, '')
    const fullUrl = cleanSlug
      ? `${window.location.origin}/${cleanSlug}`
      : window.location.href
    setPublicUrl(fullUrl)
  }, [slug])

  useEffect(() => {
    if (!isOpen || !publicUrl) return

    let active = true
    QRCode.toDataURL(publicUrl, {
      width: 600,
      margin: 2,
      color: {
        dark: '#0a0a0a',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url)
      })
      .catch((err) => {
        console.error('Error al generar código QR:', err)
      })

    return () => {
      active = false
    }
  }, [isOpen, publicUrl])

  const handleDownloadQr = useCallback(() => {
    if (!qrDataUrl) return
    const safeSlug =
      String(slug || restaurantName || 'ventia-catalogo')
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'ventia-catalogo'

    const link = document.createElement('a')
    link.href = qrDataUrl
    link.download = `qr-${safeSlug}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [qrDataUrl, slug, restaurantName])

  const handleCopyUrl = async () => {
    if (!publicUrl) return
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(publicUrl)
      } else {
        const tempInput = document.createElement('input')
        tempInput.value = publicUrl
        document.body.appendChild(tempInput)
        tempInput.select()
        document.execCommand('copy')
        document.body.removeChild(tempInput)
      }
      setCopiedUrl(true)
      setTimeout(() => setCopiedUrl(false), 2000)
    } catch (err) {
      console.error('Error al copiar URL del QR:', err)
    }
  }

  const isAdmin = variant === 'admin'

  const drawerBg = isAdmin
    ? '#171717'
    : settings?.cartBgColor || settings?.searchBgColor || '#171717'
  const textColor = isAdmin
    ? '#ededed'
    : settings?.cartTextColor || settings?.cardTitleColor || '#ededed'
  const accentColor = isAdmin
    ? '#f59e0b'
    : settings?.menuTitleColor || '#f59e0b'
  const btnColor = isAdmin
    ? '#f59e0b'
    : settings?.cartBtnColor || settings?.cardBtnColor || '#f59e0b'
  const btnTextColor = isAdmin
    ? '#0a0a0a'
    : settings?.cartBtnTextColor || settings?.cardBtnTextColor || '#0a0a0a'
  const itemBg = isAdmin ? '#0a0a0a' : settings?.bgColor || '#0a0a0a'

  const triggerClass = isAdmin
    ? 'text-xs font-bold text-neutral-300 bg-neutral-900 border border-neutral-800 hover:border-neutral-700 px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 active:scale-95 whitespace-nowrap'
    : 'text-xs font-semibold px-3 py-1.5 rounded-lg transition border flex items-center gap-1.5 active:scale-95 whitespace-nowrap'

  const triggerStyle = isAdmin
    ? undefined
    : {
        color: settings?.searchBtnTextColor || '#ededed',
        borderColor: settings?.searchBgColor || '#262626',
        backgroundColor: settings?.searchBtnColor || '#171717',
      }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={triggerClass}
        style={triggerStyle}
        title="Ver y descargar código QR del Catálogo Digital"
      >
        <span>QR</span>
      </button>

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
                <div>
                  <h2
                    className="text-xl font-bold"
                    style={{ color: accentColor }}
                  >
                    Código QR del Catálogo Digital
                  </h2>
                  <p
                    className="text-xs opacity-75 mt-0.5 truncate"
                    style={{ color: textColor }}
                  >
                    {restaurantName}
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

              {/* Tarjeta del QR */}
              <div
                className="rounded-xl border p-5 flex flex-col items-center text-center space-y-4"
                style={{
                  backgroundColor: itemBg,
                  borderColor: btnColor + '33',
                }}
              >
                <p
                  className="text-xs font-semibold opacity-85"
                  style={{ color: textColor }}
                >
                  Escaneá este código para abrir el Catálogo Digital en vivo
                  desde el celular:
                </p>

                <div className="bg-white p-3.5 rounded-xl shadow-lg w-60 h-60 flex items-center justify-center">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`Código QR de ${restaurantName}`}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-neutral-600">
                      Generando QR...
                    </span>
                  )}
                </div>

                {publicUrl && (
                  <div className="w-full space-y-2 pt-1">
                    <div
                      className="w-full rounded-lg border px-3 py-2 text-[11px] truncate opacity-80"
                      style={{
                        backgroundColor: drawerBg,
                        borderColor: textColor + '22',
                        color: textColor,
                      }}
                    >
                      {publicUrl}
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="w-full py-2 rounded-lg text-xs font-bold border transition active:scale-95"
                      style={{
                        backgroundColor: drawerBg,
                        borderColor: textColor + '33',
                        color: textColor,
                      }}
                    >
                      {copiedUrl
                        ? '✓ Enlace copiado'
                        : 'Copiar enlace del Catálogo Digital'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Acciones inferiores */}
            <div className="pt-4 space-y-2">
              <button
                type="button"
                onClick={handleDownloadQr}
                disabled={!qrDataUrl}
                className="w-full py-3 rounded-xl font-black text-xs transition shadow-lg active:scale-95 disabled:opacity-40"
                style={{ backgroundColor: btnColor, color: btnTextColor }}
              >
                Descargar QR
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full py-2 rounded-xl font-bold text-xs border transition opacity-80 hover:opacity-100"
                style={{
                  borderColor: textColor + '22',
                  color: textColor,
                }}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
