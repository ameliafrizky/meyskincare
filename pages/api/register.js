import prisma from "../../lib/prisma"
import bcrypt from "bcryptjs"

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end()

  const { name, email, password } = req.body
  const hashed = await bcrypt.hash(password, 10)

  try {
    await prisma.user.create({
      data: { name, email, password: hashed }
    })
    res.status(201).json({ message: "User created" })
  } catch {
    res.status(400).json({ message: "Email already used" })
  }
}
