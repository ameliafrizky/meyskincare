import prisma from "../../../lib/prisma"
import bcrypt from "bcryptjs"

export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ message: "Method tidak diizinkan" })

  const { email, password } = req.body

  try {
    const user = await prisma.user.findUnique({ where: { email } })

    if (!user) return res.status(404).json({ message: "User tidak ditemukan" })

    const valid = await bcrypt.compare(password, user.password)

    if (!valid) return res.status(401).json({ message: "Password salah" })

    return res.status(200).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    })
  } catch (err) {
    return res.status(500).json({ message: "Login gagal" })
  }
}
