'use server'

import { AuthError } from 'next-auth'
import { signIn } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function loginAction(formData) {
  try {
    const email = String(formData.get('email') || '').trim().toLowerCase()
    const password = String(formData.get('password') || '')

    if (!email || !password) {
      return { error: 'Todos los campos son requeridos.' }
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { isActive: true },
    })

    if (existingUser && existingUser.isActive === false) {
      return { error: 'Esta cuenta se encuentra desactivada.' }
    }

    await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    return { success: true }
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: 'Credenciales inválidas.' }
    }
    console.error('Error en loginAction:', err)
    return { error: 'Ocurrió un error al iniciar sesión.' }
  }
}