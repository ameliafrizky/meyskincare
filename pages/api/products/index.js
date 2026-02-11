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
  if (req.method === "GET") {
    try {
      const products = await prisma.product.findMany({
        orderBy: { createdAt: "desc" }
      })
      return res.status(200).json(products)
    } catch (e) {
      return res.status(500).json({ error: "Gagal ambil data produk" })
    }
  }

  const session = await getServerSession(req, res, authOptions)
  if (!session || session.user.role !== "admin") {
    return res.status(401).json({ message: "Unauthorized" })
  }

  if (req.method === "POST") {
    const uploadDir = path.join(process.cwd(), "public/uploads")
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }

    const form = formidable({
      uploadDir,
      keepExtensions: true,
      multiples: false
    })

    form.parse(req, async (err, fields, files) => {
      if (err) {
        return res.status(500).json({ error: "Gagal upload file" })
      }

      try {
        let imageFile = files.image || null
        if (Array.isArray(imageFile)) imageFile = imageFile[0]
        
        const imageName = imageFile?.filepath 
          ? `/uploads/${path.basename(imageFile.filepath)}` 
          : null

        const product = await prisma.product.create({
          data: {
            name: fields.name ? (Array.isArray(fields.name) ? fields.name[0] : fields.name) : "",
            description: fields.description ? (Array.isArray(fields.description) ? fields.description[0] : fields.description) : "",
            price: fields.price ? Number(fields.price) : 0,
            stock: fields.stock ? Number(fields.stock) : 0,
            category: fields.category ? (Array.isArray(fields.category) ? fields.category[0] : fields.category) : "",
            image: imageName
          }
        })
        
        return res.status(200).json(product)
      } catch (e) {
        return res.status(500).json({ error: "Gagal simpan ke database" })
      }
    })
    return
  }

  res.setHeader("Allow", ["GET", "POST"])
  return res.status(405).end(`Method ${req.method} Not Allowed`)
}