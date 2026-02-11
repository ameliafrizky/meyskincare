import { useState } from "react"
import { useRouter } from "next/router"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../api/auth/[...nextauth]"

export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions)
  if (!session || session.user.role !== "admin") {
    return { redirect: { destination: "/login", permanent: false } }
  }
  return { props: {} }
}

export default function CreateProduct() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: "", price: "", stock: "", category: "", description: ""
  })
  const [image, setImage] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState(null)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImage(file)
      const reader = new FileReader()
      reader.onloadend = () => setImagePreview(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    const fd = new FormData()
    Object.keys(form).forEach(k => fd.append(k, form[k]))
    if (image) fd.append("image", image)

    try {
      const res = await fetch("/api/products", { method: "POST", body: fd })
      if (res.ok) {
        alert("Produk berhasil ditambahkan!")
        router.push("/dashboard/admin")
      } else {
        const data = await res.json()
        alert(data.error || "Gagal menambahkan produk")
      }
    } catch (error) {
      alert("Terjadi kesalahan jaringan")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="create-layout">
      <main className="container">
        <div className="header-section">
          <h1>➕ Tambah Produk Baru</h1>
          <button className="back-btn" onClick={() => router.push("/dashboard/admin")}>
            ← Kembali ke Dashboard
          </button>
        </div>

        <form onSubmit={submit} className="create-form">
          <div className="form-grid">
            <div className="form-left">
              <div className="input-group">
                <label>Nama Produk *</label>
                <input 
                  placeholder="Contoh: Baju Kemeja Flanel"
                  value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="input-row">
                <div className="input-group">
                  <label>Harga *</label>
                  <input 
                    type="number"
                    placeholder="Harga"
                    value={form.price}
                    onChange={e => setForm({...form, price: e.target.value})}
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className="input-group">
                  <label>Stok *</label>
                  <input 
                    type="number"
                    placeholder="Jumlah stok"
                    value={form.stock}
                    onChange={e => setForm({...form, stock: e.target.value})}
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Kategori</label>
                <input 
                  placeholder="Contoh: Pakaian, Elektronik, Makanan"
                  value={form.category}
                  onChange={e => setForm({...form, category: e.target.value})}
                  disabled={isLoading}
                />
              </div>

              <div className="input-group">
                <label>Deskripsi Produk</label>
                <textarea 
                  placeholder="Deskripsi lengkap produk..."
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  rows="4"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-right">
              <div className="image-upload-section">
                <label>Upload Gambar Produk</label>
                <div className="upload-area">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageChange}
                    id="imageUpload"
                    disabled={isLoading}
                  />
                  <label htmlFor="imageUpload" className="upload-label">
                    <div className="upload-icon">📷</div>
                    <p>Klik untuk memilih gambar</p>
                    <p className="upload-hint">Format: JPG, PNG, JPEG</p>
                  </label>
                </div>

                {imagePreview && (
                  <div className="preview-section">
                    <p>Preview Gambar:</p>
                    <div className="preview-image">
                      <img src={imagePreview} alt="Preview" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={() => router.push("/dashboard/admin")} disabled={isLoading}>
              Batal
            </button>
            <button type="submit" className="submit-btn" disabled={isLoading}>
              {isLoading ? "⏳ Menyimpan..." : "💾 Simpan Produk"}
            </button>
          </div>
        </form>
      </main>

      <style jsx>{`
        .create-layout {
          min-height: 100vh;
          background: linear-gradient(135deg, #fff5f7 0%, #fff 100%);
          padding: 20px;
        }
        .container {
          max-width: 1200px;
          margin: 0 auto;
        }
        .header-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding: 1.5rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 12px rgba(255, 182, 193, 0.15);
          border-bottom: 2px solid #ffc0cb;
        }
        .header-section h1 {
          color: #ff1493;
          margin: 0;
          font-size: 1.5rem;
        }
        .back-btn {
          padding: 0.5rem 1rem;
          background: #ffb6c1;
          color: #333;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }
        .create-form {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          box-shadow: 0 2px 12px rgba(255, 182, 193, 0.15);
        }
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 2rem;
          margin-bottom: 2rem;
        }
        @media (max-width: 900px) {
          .form-grid { grid-template-columns: 1fr; }
        }
        .input-group {
          margin-bottom: 1.2rem;
        }
        .input-group label {
          display: block;
          margin-bottom: 0.5rem;
          color: #ff1493;
          font-weight: 600;
        }
        .input-group input, .input-group textarea {
          width: 100%;
          padding: 0.7rem;
          border: 1px solid #ffc0cb;
          border-radius: 8px;
        }
        .image-upload-section {
          background: #f8f8f8;
          padding: 1.5rem;
          border-radius: 10px;
          border: 2px dashed #ffc0cb;
        }
        #imageUpload { display: none; }
        .upload-label {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 2rem;
          background: white;
          border-radius: 8px;
          cursor: pointer;
        }
        .preview-image {
          width: 100%;
          height: 200px;
          overflow: hidden;
          border-radius: 8px;
        }
        .preview-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          padding-top: 1.5rem;
        }
        .cancel-btn, .submit-btn {
          padding: 0.7rem 1.5rem;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        }
        .cancel-btn {
          background: #f5f5f5;
          color: #333;
        }
        .submit-btn {
          background: linear-gradient(135deg, #ff69b4, #ff1493);
          color: white;
        }
      `}</style>
    </div>
  )
}