import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Hapus user biasa (opsional)
  await prisma.user.deleteMany({ where: { role: "user" } })

  // Cek apakah admin sudah ada
  const adminExist = await prisma.user.findUnique({
    where: { email: 'admin@meyskincare.com' },
  })

  if (!adminExist) {
    const adminPassword = await bcrypt.hash('admin123', 10)
    await prisma.user.create({
      data: {
        email: 'admin@meyskincare.com',
        name: 'Admin Mey',
        password: adminPassword,
        role: 'admin',
      },
    })
    console.log('Admin dibuat: admin@meyskincare.com / admin123')
  } else {
    console.log('Admin sudah ada, tidak perlu dibuat ulang')
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect())
