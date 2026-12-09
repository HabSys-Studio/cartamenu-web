'use server'

import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

async function requireSuperadmin() {
  const session = await auth()
  if (!session?.user?.id || session.user.role !== 'SUPERADMIN') {
    throw new Error('Acceso no autorizado')
  }
  return session.user
}

export async function updateRestaurantSuperadminAction(formData) {
  try {
    await requireSuperadmin()

    const restaurantId = String(formData.get('restaurantId') || '').trim()
    const ownerId = String(formData.get('ownerId') || '').trim()
    const restaurantName = String(formData.get('restaurantName') || '').trim()
    const ownerEmail = String(formData.get('ownerEmail') || '')
      .trim()
      .toLowerCase()
    const newPassword = String(formData.get('newPassword') || '')
    const whatsappPhone = String(formData.get('whatsappPhone') || '').trim()
    const isActive = formData.get('isActive') === 'true'
    const rawStatusLabel = String(formData.get('statusLabel') || '').trim()

    if (!restaurantId) {
      return { error: 'Falta el ID del restaurante.' }
    }

    if (!restaurantName) {
      return { error: 'El nombre del local no puede estar vacío.' }
    }

    const computedStatusLabel =
      rawStatusLabel || (isActive ? 'Activo' : 'Desactivado')

    await prisma.$transaction(async (tx) => {
      await tx.restaurant.update({
        where: { id: restaurantId },
        data: {
          name: restaurantName,
          whatsappPhone: whatsappPhone || null,
          isActive,
          statusLabel: computedStatusLabel,
        },
      })

      if (ownerId) {
        const userUpdateData = {
          isActive,
        }

        if (ownerEmail) {
          userUpdateData.email = ownerEmail
        }

        if (newPassword.trim().length > 0) {
          if (newPassword.trim().length < 6) {
            throw new Error('La nueva contraseña debe tener al menos 6 caracteres.')
          }
          userUpdateData.password = await bcrypt.hash(newPassword.trim(), 10)
        }

        await tx.user.update({
          where: { id: ownerId },
          data: userUpdateData,
        })
      }
    })

    revalidatePath('/superadmin')
    revalidatePath(`/admin/manage/${restaurantId}`)
    return { success: 'Cambios guardados correctamente.' }
  } catch (err) {
    console.error('Error en updateRestaurantSuperadminAction:', err)
    return {
      error: err?.message || 'No se pudieron guardar los cambios.',
    }
  }
}