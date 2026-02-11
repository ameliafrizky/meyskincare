import { getServerSession } from "next-auth/next"
import { authOptions } from "../../api/auth/[...nextauth]"
import { useState } from "react"
import { useRouter } from "next/router"
import { signOut } from "next-auth/react"

export async function getServerSideProps(context) {
  const session = await getServerSession(
    context.req,
    context.res,
    authOptions
  )

  if (!session || session.user.role !== "admin") {
    return {
      redirect: {
        destination: "/login",
        permanent: false
      }
    }
  }

  const res = await fetch(`${process.env.NEXTAUTH_URL}/api/products`)
  let products = []

  if (res.ok) {
    products = await res.json()
  }

  return {
    props: {
      products,
      user: {
        ...session.user,
        image: session.user.image || null
      }
    }
  }
}

export default function AdminDashboard({ products: initialProducts, user }) {
  const router = useRouter()
  const [products, setProducts] = useState(initialProducts)

  const handleDelete = async (id) => {
    // Cari produk yang akan dihapus
    const productToDelete = products.find(p => p.id === id)
    
    if (!productToDelete) return
    
    // Tampilkan konfirmasi dengan nama produk
    if (!confirm(`Yakin hapus produk "${productToDelete.name}"?`)) return

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE"
      })

      if (res.ok) {
        setProducts(products.filter(p => p.id !== id))
        alert("✅ Produk berhasil dihapus")
      } else {
        const data = await res.json()
        alert(`❌ ${data.error || "Gagal menghapus produk"}`)
      }
    } catch (error) {
      console.error("Delete error:", error)
      alert("❌ Terjadi kesalahan saat menghapus produk")
    }
  }

  // Fungsi untuk reset stok ke 0 (optional)
  const handleResetStock = async (id) => {
    const product = products.find(p => p.id === id)
    if (!product) return
    
    if (confirm(`Reset stok "${product.name}" dari ${product.stock} menjadi 0?`)) {
      try {
        const res = await fetch(`/api/products/${id}`, {
          method: "PUT",
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            ...product, 
            stock: 0,
            price: product.price,
            category: product.category,
            description: product.description
          })
        })
        
        if (res.ok) {
          const updatedProduct = await res.json()
          setProducts(products.map(p => p.id === id ? updatedProduct : p))
          alert(`✅ Stok "${product.name}" berhasil direset menjadi 0`)
        } else {
          const data = await res.json()
          alert(`❌ ${data.error || "Gagal reset stok"}`)
        }
      } catch (error) {
        console.error("Reset stock error:", error)
        alert("❌ Gagal reset stok")
      }
    }
  }

  // Fungsi untuk membuka WhatsApp
  const openWhatsApp = () => {
    const phoneNumber = "6288225698608"
    const message = "Halo Bu Ameliaa, saya butuh bantuan terkait dashboard admin"
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  return (
    <div className="admin-layout">
      <main className="container">
        <div className="header-section">
          <h1>🌸 Admin Dashboard</h1>
          <div className="user-info">
            <span>Welcome, {user?.name || "Admin"}!</span>
            <button
              className="logout-btn"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              Logout
            </button>
          </div>
        </div>

        <div className="action-buttons">
          <button
            className="add-product-btn"
            onClick={() => router.push("/dashboard/admin/create")}
          >
            ➕ Tambah Produk Baru
          </button>
        </div>

        <div className="product-section">
          <div className="section-header">
            <h3>📦 Daftar Produk ({products.length})</h3>
            <div className="product-stats">
              <span>Total: {products.length} produk</span>
            </div>
          </div>
          
          <div className="grid">
            {products.length === 0 ? (
              <div className="empty-text">
                🎯 Belum ada produk. Klik "Tambah Produk Baru" untuk menambahkan.
              </div>
            ) : (
              products.map(p => (
                <div className="card product-card" key={p.id}>
                  <div className="product-image">
                    <img src={p.image || "/noimg.png"} alt={p.name} />
                  </div>
                  <div className="product-info">
                    <h4>{p.name}</h4>
                    <p className="category">{p.category || "Tanpa kategori"}</p>
                    <div className="product-details">
                      <span className="price">Rp {p.price?.toLocaleString() || 0}</span>
                      <span className="stock">Stok: {p.stock || 0}</span>
                    </div>
                  </div>
                  <div className="actions">
                    <button 
                      className="edit-btn"
                      onClick={() => router.push(`/dashboard/admin/edit/${p.id}`)}
                    >
                      Edit
                    </button>
                    {p.stock > 0 && (
                      <button 
                        className="reset-btn"
                        onClick={() => handleResetStock(p.id)}
                        title="Reset stok ke 0"
                      >
                        Reset Stok
                      </button>
                    )}
                    <button className="delete-btn" onClick={() => handleDelete(p.id)}>
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* FOOTER DENGAN WHATSAPP */}
      <footer className="admin-footer">
        <div className="footer-content">
          <div className="footer-left">
            <p className="footer-title">🌸 Admin Dashboard</p>
            <p className="footer-info">Total: {products.length} produk</p>
          </div>
          
          <div className="footer-middle">
            <div className="kontak-section">
              <p className="kontak-title">📞 Kontak Support:</p>
              <div className="kontak-info">
                <button className="whatsapp-btn" onClick={openWhatsApp}>
                  <span className="whatsapp-icon">💬</span>
                  WhatsApp: 0882-2569-8608
                </button>
              </div>
            </div>
          </div>
          
          <div className="footer-right">
            <div className="copyright-section">
              <p>© {new Date().getFullYear()} Admin Dashboard</p>
              <p>All rights reserved</p>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .admin-layout {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: linear-gradient(135deg, #fff5f7 0%, #fff 100%);
        }
        
        .container {
          flex: 1;
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
        }
        
        .header-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          padding: 20px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(255, 182, 193, 0.2);
          border-left: 5px solid #ff69b4;
        }
        
        .header-section h1 {
          color: #ff1493;
          margin: 0;
          font-size: 1.8rem;
        }
        
        .user-info {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        
        .user-info span {
          color: #ff69b4;
          font-weight: 600;
          font-size: 1rem;
        }
        
        .logout-btn {
          padding: 8px 20px;
          background: linear-gradient(to right, #ff69b4, #ff1493);
          color: white;
          border: none;
          border-radius: 25px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }
        
        .logout-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(255, 105, 180, 0.4);
        }
        
        .action-buttons {
          margin-bottom: 30px;
          text-align: right;
        }

        .add-product-btn {
          padding: 12px 25px;
          background: linear-gradient(to right, #ff69b4, #ff1493);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 1rem;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .add-product-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(255, 105, 180, 0.4);
        }
        
        .product-section {
          background: white;
          border-radius: 12px;
          padding: 25px;
          box-shadow: 0 4px 12px rgba(255, 182, 193, 0.2);
          margin-bottom: 30px;
        }
        
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
          padding-bottom: 15px;
          border-bottom: 2px solid #ffe4e9;
        }
        
        .section-header h3 {
          color: #ff1493;
          margin: 0;
          font-size: 1.4rem;
        }
        
        .product-stats {
          font-size: 0.95rem;
          color: #ff69b4;
          background: #fff0f5;
          padding: 6px 15px;
          border-radius: 20px;
          font-weight: 600;
        }
        
        .product-card {
          background: white;
          border-radius: 10px;
          overflow: hidden;
          transition: all 0.3s ease;
          border: 1px solid #ffe4e9;
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        
        .product-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 20px rgba(255, 182, 193, 0.3);
          border-color: #ff69b4;
        }
        
        .product-image {
          height: 180px;
          overflow: hidden;
          background: #f8f8f8;
        }
        
        .product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .product-info {
          padding: 15px;
          flex-grow: 1;
          display: flex;
          flex-direction: column;
        }
        
        .product-info h4 {
          color: #ff1493;
          margin: 0 0 8px;
          font-size: 1.1rem;
          line-height: 1.3;
        }
        
        .category {
          color: #ff69b4;
          font-size: 0.85rem;
          margin: 0 0 15px;
          font-weight: 500;
        }
        
        .product-details {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: auto;
          padding-top: 15px;
          border-top: 1px solid #ffe4e9;
        }
        
        .price {
          color: #ff1493;
          font-weight: 700;
          font-size: 1rem;
        }
        
        .stock {
          color: #666;
          font-size: 0.85rem;
          background: #f5f5f5;
          padding: 4px 10px;
          border-radius: 12px;
        }
        
        .actions {
          display: flex;
          gap: 8px;
          padding: 15px;
          background: #fff5f7;
          border-top: 1px solid #ffe4e9;
        }
        
        .edit-btn,
        .reset-btn,
        .delete-btn {
          flex: 1;
          padding: 10px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.85rem;
          transition: all 0.3s ease;
        }
        
        .edit-btn {
          background: linear-gradient(to right, #ffb6c1, #ff69b4);
          color: white;
        }
        
        .edit-btn:hover {
          background: linear-gradient(to right, #ff69b4, #ff1493);
        }
        
        .reset-btn {
          background: linear-gradient(to right, #ffd700, #ffa500);
          color: #333;
        }
        
        .reset-btn:hover {
          background: linear-gradient(to right, #ffa500, #ff8c00);
        }
        
        .delete-btn {
          background: linear-gradient(to right, #ff9ebb, #ff1493);
          color: white;
        }
        
        .delete-btn:hover {
          background: linear-gradient(to right, #ff1493, #ff69b4);
        }
        
        .empty-text {
          text-align: center;
          padding: 60px 20px;
          color: #ff69b4;
          font-size: 1.1rem;
          background: white;
          border-radius: 10px;
          border: 2px dashed #ffc0cb;
          grid-column: 1 / -1;
        }
        
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 20px;
        }
        
        /* FOOTER WARNA PINK */
        .admin-footer {
          background: #ff69b4;
          color: white;
          margin-top: auto;
          padding: 20px 0;
          border-top: 3px solid #ff1493;
        }
        
        .footer-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          align-items: center;
        }
        
        .footer-left {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        
        .footer-title {
          font-size: 1.2rem;
          font-weight: bold;
          margin: 0;
          color: white;
        }
        
        .footer-info {
          font-size: 0.9rem;
          margin: 0;
          color: rgba(255, 255, 255, 0.9);
        }
        
        .footer-middle {
          display: flex;
          justify-content: center;
        }
        
        .kontak-section {
          text-align: center;
        }
        
        .kontak-title {
          font-weight: bold;
          margin: 0 0 10px 0;
          font-size: 1rem;
          color: white;
        }
        
        .kontak-info {
          display: flex;
          flex-direction: column;
          gap: 8px;
          align-items: center;
        }
        
        .whatsapp-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          background: #25D366;
          color: white;
          border: none;
          border-radius: 25px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }
        
        .whatsapp-btn:hover {
          background: #128C7E;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(37, 211, 102, 0.3);
        }
        
        .whatsapp-icon {
          font-size: 1.2rem;
        }
        
        .footer-right {
          text-align: right;
        }
        
        .copyright-section {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        
        .copyright-section p {
          margin: 0;
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.9);
        }
        
        @media (max-width: 768px) {
          .header-section {
            flex-direction: column;
            text-align: center;
            gap: 15px;
            padding: 15px;
          }
          
          .container {
            padding: 15px;
          }
          
          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }
          
          .grid {
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          }
          
          .product-image {
            height: 150px;
          }
          
          .footer-content {
            grid-template-columns: 1fr;
            text-align: center;
            gap: 15px;
          }
          
          .footer-left,
          .footer-right {
            text-align: center;
          }
          
          .kontak-info {
            align-items: center;
          }
          
          .whatsapp-btn {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  )
}