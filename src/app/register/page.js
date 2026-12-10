'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { registerUser } from './actions'

function InfoTooltip({ text }) {
  const [open, setOpen] = useState(false)

  return (
    <span className="relative inline-flex items-center ml-1.5 align-middle">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label="Más información"
        className="w-4 h-4 rounded-full border border-neutral-500 text-[10px] font-black text-neutral-300 hover:border-amber-400 hover:text-amber-400 flex items-center justify-center leading-none transition focus:outline-none"
      >
        i
      </button>

      {open && (
        <span
          role="tooltip"
          className="fixed sm:absolute z-50 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 bottom-6 sm:bottom-full sm:mb-2 w-auto sm:w-72 p-3 rounded-xl bg-neutral-950 border border-amber-500/50 text-[11px] font-normal normal-case tracking-normal text-neutral-200 shadow-2xl leading-relaxed"
        >
          {text}
        </span>
      )}
    </span>
  )
}

function PasswordInput({ name, label, infoText, placeholder, defaultValue }) {
  const [show, setShow] = useState(false)

  return (
    <div>
      <label className="flex items-center text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
        <span>{label}</span>
        {infoText && <InfoTooltip text={infoText} />}
      </label>
      <div className="relative">
        <input
          name={name}
          type={show ? 'text' : 'password'}
          required
          defaultValue={defaultValue ?? ''}
          placeholder={placeholder}
          className="w-full pr-10 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-100 focus:border-amber-500 outline-none transition"
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-200 focus:outline-none"
          aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          {show ? '🙈' : '👁️'}
        </button>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  const [state, formAction, isPending] = useActionState(registerUser, {
    error: null,
    success: false,
    emailWarnings: null,
    formValues: null,
  })

  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-black text-amber-500 tracking-tight mb-2">
            Crear tu Cuenta
          </h1>
          <p className="text-xs text-neutral-400">
            Registrate en Carta Menú. El administrador de la plataforma te asignará tu restaurante.
          </p>
        </div>

        <div className="mb-5 p-3.5 bg-amber-950/35 border border-amber-700/60 rounded-xl text-amber-200 text-xs leading-relaxed space-y-1">
          <p className="font-bold text-amber-400">
            Aviso sobre el nombre del local y su enlace:
          </p>
          <p>
            El enlace público se genera con el nombre elegido (por ejemplo,{' '}
            <strong>Yaya Bar</strong> → <strong>/yaya-bar</strong>). Si en el
            futuro se decide cambiar el nombre del local, cambiará el enlace y
            deberán reimprimirse los códigos QR. Al abrir un nuevo cliente, desde
            soporte técnico te acompañaremos coordinando juntos este punto y si
            luego necesita actualizar el nombre estaremos ayudandote.
          </p>
        </div>

        {state?.error && (
          <div className="mb-4 p-3 bg-rose-950/50 border border-rose-800/80 rounded-xl text-rose-300 text-sm font-medium text-center">
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div>
            <label className="flex items-center text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              <span>Nombre de Local o Negocio</span>
              <InfoTooltip text="Nombre con el que se mostrará la carta al público. El enlace se genera con el nombre elegido (por ejemplo, Yaya Bar → /yaya-bar). Si en el futuro se decide cambiar el nombre del local, cambiará el enlace y deberán reimprimirse los códigos QR. Al abrir un nuevo cliente, desde soporte técnico te acompañaremos coordinando juntos este punto y si luego necesita actualizar el nombre estaremos ayudandote" />
            </label>
            <input
              name="businessName"
              type="text"
              required
              defaultValue={state?.formValues?.businessName ?? ''}
              placeholder="Ej: Yaya Bar"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-100 focus:border-amber-500 outline-none transition"
            />
          </div>

          <div>
            <label className="flex items-center text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              <span>Contacto de WhatsApp</span>
              <InfoTooltip text="Teléfono de contacto del titular para comunicación y soporte técnico directo con el administrador de la plataforma." />
            </label>
            <input
              name="whatsapp"
              type="tel"
              required
              defaultValue={state?.formValues?.whatsapp ?? ''}
              placeholder="Ej: +54 9 383 4000000"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-100 focus:border-amber-500 outline-none transition"
            />
          </div>

          <div>
            <label className="flex items-center text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              <span>Nombre y Apellido</span>
              <InfoTooltip text="Nombre completo del titular" />
            </label>
            <input
              name="name"
              type="text"
              required
              defaultValue={state?.formValues?.name ?? ''}
              placeholder="Ej: Juan Pérez"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-100 focus:border-amber-500 outline-none transition"
            />
          </div>

          <div>
            <label className="flex items-center text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              <span>Correo Administrador</span>
              <InfoTooltip text="E-mail administrativo, para recibir novedades o realizar operaciones administrativas de la cuenta" />
            </label>
            <input
              name="email"
              type="email"
              required
              defaultValue={state?.formValues?.email ?? ''}
              placeholder="admin@tu-restaurante.com"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-100 focus:border-amber-500 outline-none transition"
            />
          </div>

          <div>
            <label className="flex items-center text-xs font-bold text-neutral-300 mb-1.5 uppercase tracking-wider">
              <span>Confirmar Correo</span>
              <InfoTooltip text="Repetir correo electronico" />
            </label>
            <input
              name="confirmEmail"
              type="email"
              required
              defaultValue={state?.formValues?.confirmEmail ?? ''}
              placeholder="admin@tu-restaurante.com"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-neutral-100 focus:border-amber-500 outline-none transition"
            />
          </div>

          <PasswordInput
            name="password"
            label="Contraseña"
            infoText="Contraseña de la cuenta"
            placeholder="••••••••"
            defaultValue={state?.formValues?.password ?? ''}
          />

          <PasswordInput
            name="confirmPassword"
            label="Confirmar Contraseña"
            infoText="Repetir contraseña"
            placeholder="••••••••"
            defaultValue={state?.formValues?.confirmPassword ?? ''}
          />

          <button
            type="submit"
            disabled={isPending}
            className={`w-full py-3.5 rounded-xl text-sm font-extrabold transition mt-2 disabled:opacity-50 disabled:cursor-not-allowed ${
              isPending
                ? 'bg-neutral-600 text-neutral-400'
                : 'bg-amber-500 hover:bg-amber-400 text-neutral-950'
            }`}
          >
            {isPending ? 'Creando cuenta...' : 'Crear Cuenta'}
          </button>
        </form>

        {state?.success && (
          <div className="mt-4 p-4 bg-emerald-950/50 border border-emerald-800/80 rounded-xl text-center">
            <div className="text-emerald-400 text-2xl mb-2">✅</div>
            <h3 className="text-emerald-300 font-bold mb-2">¡Cuenta creada con éxito!</h3>
            <p className="text-emerald-200 text-sm mb-3">
              Tu cuenta de usuario ha sido creada correctamente.
            </p>
            <p className="text-emerald-200 text-sm mb-3">
              El administrador de la plataforma te asignará un restaurante. Una vez asignado, podrás iniciar sesión y administrarlo.
            </p>
            {state?.emailWarnings && (
              <div className="mb-3 p-3 bg-amber-950/50 border border-amber-800/80 rounded-xl text-amber-300 text-xs text-center">
                {state.emailWarnings.map((w, i) => (
                  <div key={i}>⚠️ {w}</div>
                ))}
              </div>
            )}
            <p className="text-emerald-200 text-sm mb-3">
              Te enviamos un correo de verificación a tu bandeja de entrada. Si no lo ves allí, revisá la carpeta de spam o correo no deseado.
            </p>
            <Link
              href="/login"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold py-2.5 rounded-lg transition block"
            >
              Ir a Iniciar Sesión
            </Link>
          </div>
        )}

        <div className="mt-6 text-center">
          <p className="text-xs text-neutral-500">
            ¿Ya tenés cuenta?{' '}
            <Link
              href="/login"
              className="text-amber-400 hover:text-amber-300 font-semibold"
            >
              Iniciar sesión
            </Link>
          </p>
        </div>

        <div className="mt-4 text-center">
          <Link
            href="/"
            className="text-xs text-neutral-400 hover:text-neutral-200 transition underline"
          >
            ← Volver al menú principal
          </Link>
        </div>
      </div>
    </div>
  )
}