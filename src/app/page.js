import Link from 'next/link'

const FEATURES = [
  {
    title: 'Catálogo siempre al día',
    description:
      'Cambiá precios, descripciones o stock en segundos desde el panel sin reimprimir folletos ni depender de terceros.',
    imgUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    imgAlt: 'Panel digital para actualizar precios y stock',
  },
  {
    title: 'QR y enlace listos para compartir',
    description:
      'Cada comercio tiene su URL pública y su código QR descargable para mostradores, vidrieras, redes y WhatsApp.',
    imgUrl:
      'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&w=800&q=80',
    imgAlt: 'Escaneo de código QR desde el celular',
  },
  {
    title: 'Pedidos por WhatsApp opcionales',
    description:
      'Activá o desactivá el carrito según tu rubro para recibir consultas o pedidos directos sin comisiones por venta.',
    imgUrl:
      'https://images.unsplash.com/photo-1611746872915-64382b5c76da?auto=format&fit=crop&w=800&q=80',
    imgAlt: 'Mensajería y pedidos directos en smartphone',
  },
  {
    title: 'División de cuenta en vivo',
    description:
      'Incluye herramienta para armar y repartir consumos entre participantes con resumen listo para copiar.',
    imgUrl:
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
    imgAlt: 'Cobro y organización de cuenta en el local',
  },
  {
    title: 'Identidad visual a medida',
    description:
      'Personalizá colores de fondo, botones, títulos y tarjetas para que el catálogo se vea como tu marca.',
    imgUrl:
      'https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=800&q=80',
    imgAlt: 'Estética y ambientación de marca en el local',
  },
  {
    title: 'Multi-comercio y control total',
    description:
      'Administrá uno o varios locales desde el panel con estados claros, métricas de apertura y soporte directo.',
    imgUrl:
      'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80',
    imgAlt: 'Gestión operativa de locales y mesas',
  },
]

const STEPS = [
  {
    number: '01',
    title: 'Creá tu cuenta',
    description:
      'Completá los datos de tu comercio y solicitá la activación en minutos.',
    imgUrl:
      'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=600&q=80',
  },
  {
    number: '02',
    title: 'Cargá categorías y productos',
    description:
      'Ordená tu catálogo, definí precios y elegí la paleta de colores de tu local.',
    imgUrl:
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80',
  },
  {
    number: '03',
    title: 'Compartí tu QR o link',
    description:
      'Publicá en WhatsApp, Instagram o en el local para que tus clientes miren y pidan.',
    imgUrl:
      'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&w=600&q=80',
  },
]

const AUDIENCES = [
  'Bares y restaurantes',
  'Cafeterías y panaderías',
  'Kioscos y almacenes',
  'Vinotecas y bebidas',
  'Tiendas e indumentaria',
  'Emprendimientos y servicios',
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      {/* Barra superior */}
      <header className="sticky top-0 z-30 bg-neutral-950/90 backdrop-blur border-b border-neutral-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-baseline gap-2.5">
            <span className="text-xl font-black tracking-tight text-amber-500">
              VENTIA
            </span>
            <span className="hidden sm:inline text-xs font-semibold text-neutral-400">
              Así de simple
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="text-xs sm:text-sm font-bold text-neutral-200 hover:text-amber-400 px-3 py-2 rounded-xl transition"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/register"
              className="text-xs sm:text-sm font-extrabold bg-amber-500 hover:bg-amber-400 text-neutral-950 px-4 py-2 rounded-xl transition shadow-lg"
            >
              Crear cuenta
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero principal con imagen de fondo ambiental */}
        <section className="relative overflow-hidden border-b border-neutral-900 min-h-[80vh] flex items-center">
          {/* Imagen de fondo tipo bar/local */}
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1920&q=80"
              alt="Ambiente de restaurante y bar gastronómico"
              className="w-full h-full object-cover opacity-15 filter brightness-75 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/95 to-neutral-950/60" />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-extrabold uppercase tracking-wider">
                VENTIA • Así de simple
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] text-white">
                Tu <span className="text-amber-500">Catálogo Digital</span> listo
                para vender más
              </h1>

              <p className="text-base sm:text-lg text-neutral-400 max-w-2xl leading-relaxed">
                Centralizá tus productos, actualizá precios al instante y compartí
                un enlace o código QR con tus clientes. Pensado para comercios
                locales que quieren agilidad sin comisiones por venta.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black px-7 py-4 rounded-xl text-sm transition shadow-xl"
                >
                  Empezar gratis
                </Link>
                <a
                  href="#como-funciona"
                  className="inline-flex items-center justify-center bg-neutral-900 hover:bg-neutral-800 text-neutral-100 border border-neutral-800 font-bold px-7 py-4 rounded-xl text-sm transition"
                >
                  Ver cómo funciona
                </a>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {AUDIENCES.map((item) => (
                  <span
                    key={item}
                    className="text-xs font-semibold text-neutral-300 bg-neutral-900/90 border border-neutral-800 px-3 py-1.5 rounded-lg"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Vista previa con foto del cliente usando el catálogo */}
            <div className="lg:col-span-5">
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
                <div className="relative h-56 sm:h-64">
                  <img
                    src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80"
                    alt="Cliente escaneando menú QR en mesa de restaurante"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/40 to-transparent" />
                  <div className="absolute top-4 right-4 bg-emerald-950/80 border border-emerald-500/50 text-emerald-400 text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg backdrop-blur-sm">
                    En vivo • ventia.app
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        Vista previa del comercio
                      </p>
                      <p className="text-base font-black text-white">
                        ventia.app/tu-comercio
                      </p>
                    </div>
                    <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30">
                      QR Disponible
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-neutral-100">
                          Catálogo interactivo en mesa
                        </p>
                        <p className="text-xs text-neutral-400">
                          Precios y stock siempre sincronizados
                        </p>
                      </div>
                      <span className="text-xs font-black text-amber-400">
                        Mesa lista
                      </span>
                    </div>

                    <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-neutral-100">
                          Pedidos directos a WhatsApp
                        </p>
                        <p className="text-xs text-neutral-400">
                          Activá o desactivá según tu necesidad
                        </p>
                      </div>
                      <span className="text-xs font-black text-emerald-400">
                        Sin comisiones
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3">
                      <p className="text-lg font-black text-amber-500">24/7</p>
                      <p className="text-[11px] text-neutral-400">Disponible</p>
                    </div>
                    <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3">
                      <p className="text-lg font-black text-white">QR</p>
                      <p className="text-[11px] text-neutral-400">Descargable</p>
                    </div>
                    <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3">
                      <p className="text-lg font-black text-emerald-400">Web</p>
                      <p className="text-[11px] text-neutral-400">Sin apps</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Beneficios */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-black uppercase tracking-widest text-amber-400">
              Funciones clave
            </p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Todo lo que necesitás para mostrar y vender
            </h2>
            <p className="text-sm sm:text-base text-neutral-400">
              Diseñado para que el dueño del local administre su catálogo sin
              fricción y el cliente encuentre lo que busca en segundos.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="group bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden flex flex-col hover:border-amber-500/30 transition-colors"
              >
                <div className="relative h-32 w-full overflow-hidden bg-neutral-950 border-b border-neutral-800/80">
                  <img
                    src={feature.imgUrl}
                    alt={feature.imgAlt}
                    className="w-full h-full object-cover brightness-75 group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/30 to-transparent" />
                </div>

                <div className="p-6 space-y-2.5 flex-1">
                  <h3 className="text-lg font-extrabold text-amber-400">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-neutral-300 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Cómo funciona con fotos de proceso */}
        <section
          id="como-funciona"
          className="bg-neutral-900/60 border-y border-neutral-900"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-black uppercase tracking-widest text-amber-400">
                Puesta en marcha
              </p>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                En marcha en tres pasos
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {STEPS.map((step) => (
                <div
                  key={step.number}
                  className="bg-neutral-950 border border-neutral-800 rounded-2xl overflow-hidden flex flex-col h-full"
                >
                  <div className="h-44 overflow-hidden relative">
                    <img
                      src={step.imgUrl}
                      alt={step.title}
                      className="w-full h-full object-cover filter brightness-90 hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent" />
                    <span className="absolute top-4 left-4 text-xs font-black px-2.5 py-1 rounded-lg bg-amber-500 text-neutral-950">
                      PASO {step.number}
                    </span>
                  </div>
                  <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-white mb-1.5">
                        {step.title}
                      </h3>
                      <p className="text-xs text-neutral-400 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Cierre / CTA con fondo ambiental cálido */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="relative overflow-hidden bg-neutral-900 border border-amber-500/30 rounded-3xl p-8 sm:p-12 shadow-2xl">
            {/* Sutil textura de fondo */}
            <div className="absolute inset-0 z-0">
              <img
                src="https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=1200&q=80"
                alt="Detalle de barra de café y restaurante"
                className="w-full h-full object-cover opacity-[0.06] filter grayscale"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-neutral-900 via-neutral-900/90 to-transparent" />
            </div>

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-black uppercase tracking-widest text-amber-400">
                  VENTIA • Así de simple
                </p>
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  ¿Listo para llevar tu comercio al Catálogo Digital?
                </h2>
                <p className="text-sm text-neutral-400">
                  Creá tu cuenta, coordiná la activación y empezá a compartir tu
                  enlace hoy mismo.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black px-6 py-3.5 rounded-xl text-sm transition shadow-lg"
                >
                  Crear cuenta
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center bg-neutral-950 hover:bg-neutral-800 text-neutral-100 border border-neutral-700 font-bold px-6 py-3.5 rounded-xl text-sm transition"
                >
                  Ya tengo cuenta
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-900 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>
            <span className="font-bold text-neutral-300">VENTIA</span> — Catálogo
            Digital • Así de simple
          </p>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-neutral-300 transition">
              Admin
            </Link>
            <Link
              href="/superadmin/login"
              className="hover:text-neutral-300 transition"
            >
              Superadmin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
