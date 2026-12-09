'use server'

import { AuthError } from 'next-auth'
import { signIn } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function superadminLoginAction(formData) {
  try {
    const superadminName = String(formData.get('adminName') || '').trim()
    const email = String(formData.get('email') || '').trim().toLowerCase()
    const password = String(formData.get('password') || '')

    if (!superadminName || !email || !password) {
      return { error: 'Completá Nombre de Admin, Email y Contraseña.' }
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: { name: true, role: true, isActive: true },
    })

    if (!user || user.role !== 'SUPERADMIN') {
      return { error: 'Credenciales de Superadmin inválidas.' }
    }

    if (user.isActive === false) {
      return { error: 'La cuenta de Superadmin está desactivada.' }
    }

    const expectedName = String(
      process.env.SUPERADMIN_NAME || user.name || ''
    ).trim()

    if (
      !expectedName ||
      superadminName.toLowerCase() !== expectedName.toLowerCase()
    ) {
      return { error: 'El Nombre de Admin no coincide con la cuenta.' }
    }

    await signIn('credentials', {
      email,
      password,
      superadminName,
      redirect: false,
    })

    return { success: true }
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: 'Credenciales de Superadmin inválidas.' }
    }
    console.error('Error en superadminLoginAction:', err)
    return { error: 'No se pudo iniciar sesión como Superadmin.' }
  }
}