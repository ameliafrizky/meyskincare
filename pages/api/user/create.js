import prisma from "../../../lib/prisma"
import bcrypt from "bcryptjs"

export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ message: "Method tidak diizinkan" })

  const { name, email, password } = req.body

  if (!name || !email || !password)
    return res.status(400).json({ message: "Data tidak lengkap" })

  try {
    const hashed = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        role: "user" // user ga bisa CRUD
      }
    })

    return res.status(201).json(user)
  } catch (err) {
    return res.status(500).json({ message: "Register gagal" })
  }
}
