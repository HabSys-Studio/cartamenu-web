'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { getUserRestaurantAccess } from '@/lib/restaurant'

async function getRestaurantFromSession(userId, restaurantId) {
  if (!restaurantId) {
    throw new Error('No se ha especificado un restaurante.')
  }
  const restaurant = await getUserRestaurantAccess(userId, restaurantId)
  if (!restaurant) {
    throw new Error('No tienes acceso a este restaurante.')
  }
  return restaurant
}

const fallbackTheme = {
  bgColor: '#0a0a0a',
  menuTitleColor: '#f59e0b',
  searchBgColor: '#171717',
  searchBtnColor: '#262626',
  searchBtnTextColor: '#ededed',
  cardBgColor: '#171717',
  cardTitleColor: '#ededed',
  cardDescColor: '#a3a3a3',
  cardPriceColor: '#f59e0b',
  cardBtnColor: '#f59e0b',
  cardBtnTextColor: '#0a0a0a',
  cartBgColor: '#171717',
  cartTextColor: '#ededed',
  cartPriceColor: '#f59e0b',
  cartBtnColor: '#f59e0b',
  cartBtnTextColor: '#0a0a0a',
}

function readTheme(formData) {
  return {
    bgColor: formData.get('bgColor') || fallbackTheme.bgColor,
    menuTitleColor: formData.get('menuTitleColor') || fallbackTheme.menuTitleColor,
    searchBgColor: formData.get('searchBgColor') || fallbackTheme.searchBgColor,
    searchBtnColor: formData.get('searchBtnColor') || fallbackTheme.searchBtnColor,
    searchBtnTextColor: formData.get('searchBtnTextColor') || fallbackTheme.searchBtnTextColor,
    cardBgColor: formData.get('cardBgColor') || fallbackTheme.cardBgColor,
    cardTitleColor: formData.get('cardTitleColor') || fallbackTheme.cardTitleColor,
    cardDescColor: formData.get('cardDescColor') || fallbackTheme.cardDescColor,
    cardPriceColor: formData.get('cardPriceColor') || fallbackTheme.cardPriceColor,
    cardBtnColor: formData.get('cardBtnColor') || fallbackTheme.cardBtnColor,
    cardBtnTextColor: formData.get('cardBtnTextColor') || fallbackTheme.cardBtnTextColor,
    cartBgColor: formData.get('cartBgColor') || fallbackTheme.cartBgColor,
    cartTextColor: formData.get('cartTextColor') || fallbackTheme.cartTextColor,
    cartPriceColor: formData.get('cartPriceColor') || fallbackTheme.cartPriceColor,
    cartBtnColor: formData.get('cartBtnColor') || fallbackTheme.cartBtnColor,
    cartBtnTextColor: formData.get('cartBtnTextColor') || fallbackTheme.cartBtnTextColor,
  }
}

export async function getStoreSettings(restaurantId) {
  try {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId) {
      return fallbackTheme
    }
    return await getRestaurantFromSession(userId, restaurantId)
  } catch (error) {
    console.error('Error al obtener la configuración de la tienda:', error)
    return fallbackTheme
  }
}

export async function updateStoreSettings(formData, restaurantId) {
  try {
    const session = await auth()
    const userId = session?.user?.id
    if (!userId) {
      return { success: false, error: 'No hay sesión de administrador activa.' }
    }

    const restaurant = await getRestaurantFromSession(userId, restaurantId)

    await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: readTheme(formData),
    })

    revalidatePath('/')
    revalidatePath('/admin')
    revalidatePath(`/admin/manage/${restaurant.id}`)
    if (restaurant.slug) {
      revalidatePath(`/${restaurant.slug}`)
    }

    return { success: true }
  } catch (error) {
    console.error('Error al actualizar la configuración:', error)
    return {
      success: false,
      error: 'No se pudo guardar la configuración de colores.',
    }
  }
}