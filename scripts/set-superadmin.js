import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const name = 'Yoel'
  const email = 'beatyoi1990@gmail.com'
  const plainPassword = 'superadminshen1990$'

  const cleanEmail = email.trim().toLowerCase()
  const hashedPassword = await bcrypt.hash(plainPassword, 10)

  const user = await prisma.user.upsert({
    where: { email: cleanEmail },
    update: {
      name,
      password: hashedPassword,
      role: 'SUPERADMIN',
      isActive: true,
      emailVerified: true,
    },
    create: {
      name,
      email: cleanEmail,
      password: hashedPassword,
      role: 'SUPERADMIN',
      isActive: true,
      emailVerified: true,
    },
  })

  console.log('Superadmin listo:', {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  })
}

main()
  .catch((err) => {
    console.error('Error al configurar Superadmin:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })