import prisma from "../../../lib/prisma"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../auth/[...nextauth]"
import formidable from "formidable"
import fs from "fs"
import path from "path"

export const config = {
  api: { bodyParser: false }
}

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  const { id } = req.query

  if (req.method === "GET") {
    try {
      const product = await prisma.product.findUnique({ where: { id } })
      if (!product) return res.status(404).json({ error: "Produk tidak ditemukan" })
      return res.status(200).json(product)
    } catch (e) {
      return res.status(500).json({ error: "Gagal ambil data produk" })
    }
  }

  if (!session || session.user.role !== "admin") {
    return res.status(401).json({ message: "Unauthorized" })
  }

  if (req.method === "PUT") {
    const uploadDir = path.join(process.cwd(), "public/uploads")
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

    const form = formidable({
      uploadDir,
      keepExtensions: true,
      multiples: false
    })

    form.parse(req, async (err, fields, files) => {
      if (err) return res.status(500).json({ error: "Gagal upload file" })

      try {
        const existingProduct = await prisma.product.findUnique({ where: { id } })
        if (!existingProduct) return res.status(404).json({ error: "Produk tidak ditemukan" })

        let imageName = existingProduct.image
        let imageFile = files.image || null
        if (imageFile) {
          if (Array.isArray(imageFile)) imageFile = imageFile[0]
          if (imageFile?.filepath) {
            imageName = `/uploads/${path.basename(imageFile.filepath)}`
            if (existingProduct?.image) {
              const oldImagePath = path.join(process.cwd(), "public", existingProduct.image)
              if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath)
            }
          }
        }

        const updateData = {
          name: fields.name ? (Array.isArray(fields.name) ? fields.name[0] : fields.name) : existingProduct.name,
          description: fields.description ? (Array.isArray(fields.description) ? fields.description[0] : fields.description) : existingProduct.description,
          price: fields.price ? Number(fields.price) : existingProduct.price,
          stock: fields.stock ? Number(fields.stock) : existingProduct.stock,
          category: fields.category ? (Array.isArray(fields.category) ? fields.category[0] : fields.category) : existingProduct.category,
          image: imageName
        }

        const product = await prisma.product.update({
          where: { id },
          data: updateData
        })
        
        return res.status(200).json(product)
      } catch (e) {
        return res.status(500).json({ error: "Gagal update produk" })
      }
    })
    return
  }

  if (req.method === "DELETE") {
    try {
      const product = await prisma.product.findUnique({ where: { id } })
      if (!product) return res.status(404).json({ error: "Produk tidak ditemukan" })
      
      // VALIDASI: Cek apakah stok masih banyak
      if (product.stock > 0) {
        return res.status(400).json({ 
          error: `Produk "${product.name}" tidak bisa dihapus karena stok masih ${product.stock} unit. Ubah stok menjadi 0 terlebih dahulu.` 
        })
      }
      
      if (product?.image) {
        const imagePath = path.join(process.cwd(), "public", product.image)
        if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath)
      }

      await prisma.product.delete({ where: { id } })
      return res.status(200).json({ message: "Produk berhasil dihapus" })
    } catch (e) {
      return res.status(500).json({ error: "Gagal hapus produk" })
    }
  }

  res.setHeader("Allow", ["GET", "PUT", "DELETE"])
  return res.status(405).end(`Method ${req.method} Not Allowed`)
}