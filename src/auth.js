import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

async function getUserRestaurants(userId) {
  const memberships = await prisma.userRestaurant.findMany({
    where: { userId },
    include: {
      restaurant: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: {
      createdAt: 'asc',
    },
  })

  return memberships.map((m) => ({
    id: m.restaurant.id,
    name: m.restaurant.name,
    slug: m.restaurant.slug,
    role: m.role,
  }))
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: 'jwt',
  },
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/login',
  },
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Contraseña', type: 'password' },
        superadminName: { label: 'Nombre de Admin', type: 'text' },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === 'string'
            ? credentials.email.trim().toLowerCase()
            : ''
        const password =
          typeof credentials?.password === 'string' ? credentials.password : ''
        const superadminName =
          typeof credentials?.superadminName === 'string'
            ? credentials.superadminName.trim()
            : ''

        if (!email || !password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            name: true,
            email: true,
            password: true,
            role: true,
            isActive: true,
            emailVerified: true,
          },
        })

        if (!user || !user.password) {
          return null
        }

        if (user.isActive === false) {
          return null
        }

        const isValidPassword = await bcrypt.compare(password, user.password)
        if (!isValidPassword) {
          return null
        }

        if (superadminName) {
          if (user.role !== 'SUPERADMIN') {
            return null
          }
          const expectedName = String(
            process.env.SUPERADMIN_NAME || user.name || ''
          ).trim()

          if (
            !expectedName ||
            superadminName.toLowerCase() !== expectedName.toLowerCase()
          ) {
            return null
          }
        }

        const restaurants = await getUserRestaurants(user.id)
        const activeRestaurantId = restaurants[0]?.id ?? null

        return {
          id: user.id,
          name: user.name ?? user.email,
          email: user.email,
          role: user.role ?? 'USER',
          emailVerified: user.emailVerified ?? false,
          restaurants,
          activeRestaurantId,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.emailVerified = user.emailVerified ?? false
        token.restaurants = user.restaurants ?? []
        token.activeRestaurantId = user.activeRestaurantId ?? null
      }

      if (trigger === 'update' && session) {
        if (typeof session.activeRestaurantId !== 'undefined') {
          token.activeRestaurantId = session.activeRestaurantId
        }
        if (Array.isArray(session.restaurants)) {
          token.restaurants = session.restaurants
        }
        if (typeof session.name === 'string') {
          token.name = session.name
        }
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id
        session.user.role = token.role ?? 'USER'
        session.user.emailVerified = token.emailVerified ?? false
        session.user.restaurants = Array.isArray(token.restaurants)
          ? token.restaurants
          : []
        session.user.activeRestaurantId = token.activeRestaurantId ?? null
      }

      return session
    },
  },
})