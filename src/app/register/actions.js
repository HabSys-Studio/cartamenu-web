'use server'

import { prisma } from '@/lib/prisma'
import { slugifyRestaurantName } from '@/lib/slug'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import crypto from 'crypto'
import { sendEmailVerificationEmail } from '@/lib/email'

async function generateUniqueCleanSlug(baseInput) {
  const baseSlug = slugifyRestaurantName(baseInput)
  let candidate = baseSlug
  let counter = 2

  while (true) {
    const existing = await prisma.restaurant.findUnique({
      where: { slug: candidate },
      select: { id: true },
    })

    if (!existing) {
      return candidate
    }

    candidate = `${baseSlug}-${counter}`
    counter += 1
  }
}

export async function registerUser(prevState, formData) {
  const rawBusinessName = formData.get('businessName')
  const rawWhatsapp = formData.get('whatsapp')
  const rawName = formData.get('name')
  const rawEmail = formData.get('email')
  const rawConfirmEmail = formData.get('confirmEmail')
  const rawPassword = formData.get('password')
  const rawConfirmPassword = formData.get('confirmPassword')

  const businessName =
    typeof rawBusinessName === 'string' ? rawBusinessName.trim() : ''
  const whatsapp = typeof rawWhatsapp === 'string' ? rawWhatsapp.trim() : ''
  const name = typeof rawName === 'string' ? rawName.trim() : ''
  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : ''
  const confirmEmail =
    typeof rawConfirmEmail === 'string' ? rawConfirmEmail.trim().toLowerCase() : ''
  const password = typeof rawPassword === 'string' ? rawPassword : ''
  const confirmPassword =
    typeof rawConfirmPassword === 'string' ? rawConfirmPassword : ''

  const formValues = {
    businessName,
    whatsapp,
    name,
    email,
    confirmEmail,
    password,
    confirmPassword,
  }

  if (
    !businessName ||
    !whatsapp ||
    !name ||
    !email ||
    !confirmEmail ||
    !password ||
    !confirmPassword
  ) {
    return {
      success: false,
      error: 'Todos los campos son requeridos.',
      formValues,
    }
  }

  if (email !== confirmEmail) {
    return {
      success: false,
      error: 'Los correos electrónicos no coinciden. Verificá ambos campos.',
      formValues,
    }
  }

  if (password.length < 6) {
    return {
      success: false,
      error: 'La contraseña debe tener al menos 6 caracteres.',
      formValues,
    }
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      error: 'Las contraseñas no coinciden. Verificá ambos campos.',
      formValues,
    }
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    return {
      success: false,
      error: 'Este correo electrónico ya está registrado.',
      formValues,
    }
  }

  const hashedPassword = await bcrypt.hash(password, 12)
  const verificationToken = crypto.randomBytes(32).toString('hex')
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000)
  const restaurantSlug = await generateUniqueCleanSlug(businessName)

  try {
    await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          name,
          email,
          phone: whatsapp,
          password: hashedPassword,
          role: 'USER',
          plan: 'FREE',
          maxRestaurants: 1,
          emailVerified: false,
        },
      })

      const createdRestaurant = await tx.restaurant.create({
        data: {
          name: businessName,
          slug: restaurantSlug,
          ownerId: createdUser.id,
          cartEnabled: false,
        },
      })

      await tx.userRestaurant.create({
        data: {
          userId: createdUser.id,
          restaurantId: createdRestaurant.id,
          role: 'OWNER',
        },
      })

      await tx.verificationToken.create({
        data: {
          email,
          token: verificationToken,
          expires,
          userId: createdUser.id,
        },
      })
    })

    const emailWarnings = []
    const mailResult = await sendEmailVerificationEmail(email, verificationToken)
    if (!mailResult.success) {
      emailWarnings.push('No se pudo enviar el correo de verificación.')
    }

    revalidatePath('/')
    revalidatePath('/admin')
    revalidatePath('/superadmin')

    return {
      success: true,
      formValues: null,
      emailWarnings: emailWarnings.length > 0 ? emailWarnings : null,
    }
  } catch (error) {
    console.error('Error registering user:', error)
    return {
      success: false,
      error: 'No se pudo crear la cuenta. Intentá de nuevo.',
      formValues,
    }
  }
}
