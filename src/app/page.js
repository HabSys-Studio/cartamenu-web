import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-6">
      <div className="max-w-xl w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-8 sm:p-10 text-center space-y-6 shadow-2xl">
        <p className="text-xs font-black uppercase tracking-widest text-amber-400">
          VENTIA • Así de simple
        </p>
        <h1 className="text-3xl sm:text-4xl font-black text-amber-500 tracking-tight">
          Catálogo Digital para tu comercio
        </h1>
        <p className="text-sm text-neutral-400 leading-relaxed">
          Mostrá tus productos, actualizá precios al instante y compartí tu enlace o QR con clientes. Ideal para gastronomía, kioscos, vinotecas, panaderías y negocios en crecimiento.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/register"
            className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold px-6 py-3.5 rounded-xl text-sm transition"
          >
            Crear cuenta gratis
          </Link>
          <Link
            href="/login"
            className="bg-neutral-950 hover:bg-neutral-800 text-neutral-100 border border-neutral-700 font-bold px-6 py-3.5 rounded-xl text-sm transition"
          >
            Iniciar sesión
          </Link>
        </div>
      </div>
    </main>
  )
}
