'use server'

import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { auth, signOut } from '@/auth'
import { prisma } from '@/lib/prisma'
import { slugifyRestaurantName } from '@/lib/slug'

async function requireSuperadmin() {
  const session = await auth()
  if (!session?.user?.id || session.user.role !== 'SUPERADMIN') {
    throw new Error('Acceso no autorizado')
  }
  return session.user
}

async function resolveSlugForUpdatedName(currentRestaurant, nextName) {
  const nameChanged =
    String(currentRestaurant.name || '').trim() !== String(nextName || '').trim()

  if (!nameChanged && currentRestaurant.slug) {
    return currentRestaurant.slug
  }

  const baseSlug = slugifyRestaurantName(nextName)
  let candidate = baseSlug
  let counter = 2

  while (true) {
    const existing = await prisma.restaurant.findUnique({
      where: { slug: candidate },
      select: { id: true },
    })

    if (!existing || existing.id === currentRestaurant.id) {
      return candidate
    }

    candidate = `${baseSlug}-${counter}`
    counter += 1
  }
}

export async function logoutSuperadminAction() {
  await signOut({ redirectTo: '/superadmin/login' })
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
    const ownerPhone = String(formData.get('ownerPhone') || '').trim()
    const newPassword = String(formData.get('newPassword') || '')
    const whatsappPhone = String(formData.get('whatsappPhone') || '').trim()
    const cartEnabled = String(formData.get('cartEnabled') || 'false') === 'true'
    const statusMode = String(formData.get('statusMode') || 'ACTIVE').trim()
    const rawStatusLabel = String(formData.get('statusLabel') || '').trim()

    if (!restaurantId) {
      return { error: 'Falta el ID del restaurante.' }
    }

    if (!restaurantName) {
      return { error: 'El nombre del local no puede estar vacío.' }
    }

    const currentRestaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { id: true, name: true, slug: true },
    })

    if (!currentRestaurant) {
      return { error: 'El restaurante no existe.' }
    }

    const nextSlug = await resolveSlugForUpdatedName(
      currentRestaurant,
      restaurantName
    )

    const isActive = statusMode !== 'DISABLED'
    const defaultLabel =
      statusMode === 'EXTENSION'
        ? 'PRÓRROGA'
        : statusMode === 'DISABLED'
          ? 'Desactivado'
          : 'Activo'
    const computedStatusLabel = rawStatusLabel || defaultLabel

    await prisma.$transaction(async (tx) => {
      await tx.restaurant.update({
        where: { id: restaurantId },
        data: {
          name: restaurantName,
          slug: nextSlug,
          whatsappPhone: whatsappPhone || null,
          cartEnabled,
          isActive,
          statusLabel: computedStatusLabel,
        },
      })

      if (ownerId) {
        const userUpdateData = {
          isActive,
          phone: ownerPhone || null,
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
    revalidatePath(`/superadmin/${restaurantId}`)
    revalidatePath(`/admin/manage/${restaurantId}`)
    revalidatePath(`/${currentRestaurant.slug}`)
    revalidatePath(`/${nextSlug}`)
    return {
      success:
        nextSlug !== currentRestaurant.slug
          ? `Cambios guardados. Nueva URL: /${nextSlug} (recordá reimprimir el QR si ya estaba impreso).`
          : 'Cambios guardados correctamente.',
    }
  } catch (err) {
    console.error('Error en updateRestaurantSuperadminAction:', err)
    return {
      error: err?.message || 'No se pudieron guardar los cambios.',
    }
  }
}

export async function deleteRestaurantSuperadminAction(restaurantId) {
  try {
    await requireSuperadmin()

    const id = String(restaurantId || '').trim()
    if (!id) {
      return { error: 'Falta el ID del restaurante.' }
    }

    const existing = await prisma.restaurant.findUnique({
      where: { id },
      select: { id: true, isActive: true },
    })

    if (!existing) {
      return { error: 'El restaurante no existe.' }
    }

    if (existing.isActive) {
      return {
        error:
          'Solo podés eliminar un restaurante después de colocarlo como Desactivado.',
      }
    }

    await prisma.restaurant.delete({
      where: { id },
    })

    revalidatePath('/superadmin')
    redirect('/superadmin')
  } catch (err) {
    if (err?.digest?.startsWith('NEXT_REDIRECT')) {
      throw err
    }
    console.error('Error en deleteRestaurantSuperadminAction:', err)
    return {
      error: err?.message || 'No se pudo eliminar el restaurante.',
    }
  }
}