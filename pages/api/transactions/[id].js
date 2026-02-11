import prisma from '../../../lib/prisma'
import { getSession } from 'next-auth/react'

export default async function handler(req, res) {
  const session = await getSession({ req })
  if (!session) return res.status(401).json({ message: 'Unauthorized' })

  const { id } = req.query

  if (req.method === 'GET') {
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: { product: true, user: true }
    })

    if (!transaction) return res.status(404).json({ message: 'Not found' })

    if (
      session.user.role !== 'admin' &&
      transaction.userId !== session.user.id
    ) {
      return res.status(403).json({ message: 'Forbidden' })
    }

    return res.status(200).json(transaction)
  }

  if (req.method === 'PUT') {
    if (session.user.role !== 'admin')
      return res.status(403).json({ message: 'Admin only' })

    const { status } = req.body
    if (!['pending', 'completed', 'cancelled'].includes(status))
      return res.status(400).json({ message: 'Invalid status' })

    const updated = await prisma.transaction.update({
      where: { id },
      data: { status }
    })

    return res.status(200).json(updated)
  }

  res.status(405).end()
}
