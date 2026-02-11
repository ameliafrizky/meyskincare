import prisma from '../../../lib/prisma'
import { getSession } from 'next-auth/react'

export default async function handler(req, res) {
  const session = await getSession({ req })
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  if (req.method === 'GET') {
    try {
      const where =
        session.user.role === 'admin'
          ? {}
          : { userId: session.user.id }

      const transactions = await prisma.transaction.findMany({
        where,
        include: {
          product: true,
          user: session.user.role === 'admin'
            ? { select: { name: true, email: true } }
            : false
        },
        orderBy: { createdAt: 'desc' }
      })

      return res.status(200).json(transactions)
    } catch (err) {
      return res.status(500).json({ message: err.message })
    }
  }

  if (req.method === 'POST') {
    try {
      const { productId, quantity } = req.body
      const qty = Number(quantity)

      if (!productId || qty < 1) {
        return res.status(400).json({ message: 'Invalid input' })
      }

      const product = await prisma.product.findUnique({ where: { id: productId } })
      if (!product) return res.status(404).json({ message: 'Product not found' })
      if (product.stock < qty) return res.status(400).json({ message: 'Stock not enough' })

      const transaction = await prisma.$transaction(async (tx) => {
        const t = await tx.transaction.create({
          data: {
            userId: session.user.id,
            productId,
            quantity: qty,
            totalPrice: product.price * qty,
            status: 'pending'
          }
        })

        await tx.product.update({
          where: { id: productId },
          data: { stock: product.stock - qty }
        })

        return t
      })

      return res.status(201).json(transaction)
    } catch (err) {
      return res.status(500).json({ message: err.message })
    }
  }

  res.status(405).end()
}
