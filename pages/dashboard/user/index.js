import { getSession, signOut } from "next-auth/react"

export async function getServerSideProps(ctx) {
  const session = await getSession(ctx)

  if (!session || session.user.role !== "user") {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    }
  }

  const res = await fetch("http://localhost:3000/api/products")
  const products = await res.json()

  return {
    props: {
      products,
      user: session.user,
    },
  }
}

export default function User({ products, user }) {

  // ================= LOGOUT FIX =================
  const handleLogout = async () => {
    await signOut({ redirect: false })

    setTimeout(() => {
      window.location.href = "/login"
    }, 900) // delay biar keliatan di screen record
  }
  // ==============================================

  const openInstagram = () => {
    window.open(
      "https://www.instagram.com/amliafrzky._?igsh=bWx4a3M1MHRvY2Uw",
      "_blank"
    )
  }

  const openEmail = () => {
    window.location.href = "mailto:ameliaaswadi@gmail.com"
  }

  return (
    <div className="user-layout">
      <main className="container">
        <div className="header-section">
          <div className="welcome-section">
            <h2>🌸 Welcome back, {user?.name || "User"}!</h2>
            <p className="user-email">{user?.email}</p>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div className="stats-section">
          <div className="stat-card pink">
            <h3>📦 Total Produk</h3>
            <p className="stat-number">{products.length}</p>
          </div>
          <div className="stat-card pink">
            <h3>👤 Role</h3>
            <p className="stat-role">User</p>
          </div>
        </div>

        <div className="products-section">
          <h3>✨ Produk Tersedia ({products.length})</h3>
          <div className="grid">
            {products.map((p) => (
              <div className="card product-card" key={p.id}>
                <div className="product-image">
                  <img src={p.image || "/noimg.png"} alt={p.name} />
                </div>
                <div className="product-content">
                  <h4>{p.name}</h4>
                  <p className="product-description">{p.description}</p>
                  <div className="product-footer">
                    <span className="product-category">
                      {p.category || "Umum"}
                    </span>
                    <strong className="product-price">
                      Rp {p.price.toLocaleString()}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="user-footer">
        <div className="footer-content">
          <div className="footer-left">
            <p className="footer-title">💕 Marketplace</p>
            <div className="user-info-footer">
              <p>👤 {user?.name || "User"} (User)</p>
              <p>✨ {products.length} Produk</p>
            </div>
          </div>

          <div className="footer-middle">
            <div className="kontak-admin">
              <p className="kontak-title">📞 Hubungi Admin:</p>
              <div className="kontak-info">
                <button className="email-btn" onClick={openEmail}>
                  <span className="email-icon">📧</span>
                  ameliaaswadi@gmail.com
                </button>
                <button className="instagram-btn" onClick={openInstagram}>
                  <span className="instagram-icon">📸</span>
                  @ameliafrzky._
                </button>
              </div>
            </div>
          </div>

          <div className="footer-right">
            <div className="copyright-section">
              <p>© 2026 Marketplace</p>
              <p>All rights reserved</p>
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .user-layout {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: linear-gradient(135deg, #fff5f7 0%, #ffe4e9 100%);
        }
        
        .header-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 12px rgba(255, 182, 193, 0.15);
          border-bottom: 2px solid #ffc0cb;
        }
        
        .welcome-section h2 {
          margin: 0;
          color: #ff1493;
          font-size: 1.3rem;
        }
        
        .user-email {
          color: #ff69b4;
          margin: 0.3rem 0 0;
          font-size: 0.8rem;
        }
        
        .logout-btn {
          padding: 0.4rem 1rem;
          background: linear-gradient(135deg, #ff69b4, #ff1493);
          color: white;
          border: none;
          border-radius: 20px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.85rem;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(255, 105, 180, 0.2);
        }
        
        .logout-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(255, 105, 180, 0.3);
          background: linear-gradient(135deg, #ff1493, #ff69b4);
        }
        
        .stats-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        
        .stat-card.pink {
          background: linear-gradient(135deg, #ffc0cb, #ff69b4);
          padding: 1rem;
          border-radius: 10px;
          text-align: center;
          color: white;
          box-shadow: 0 2px 8px rgba(255, 105, 180, 0.2);
          transition: transform 0.2s ease;
        }
        
        .stat-card.pink:hover {
          transform: translateY(-3px);
          box-shadow: 0 4px 12px rgba(255, 105, 180, 0.3);
        }
        
        .stat-card.pink h3 {
          margin: 0;
          font-size: 0.9rem;
          font-weight: 600;
        }
        
        .stat-number {
          font-size: 1.8rem;
          font-weight: bold;
          color: white;
          margin: 0.3rem 0 0;
        }
        
        .stat-role {
          font-size: 1.1rem;
          color: white;
          font-weight: bold;
          margin: 0.3rem 0 0;
        }
        
        .products-section h3 {
          color: #ff1493;
          margin-bottom: 1rem;
          font-size: 1.2rem;
        }
        
        .product-card {
          background: white;
          border-radius: 10px;
          overflow: hidden;
          transition: all 0.2s ease;
          border: 1px solid #ffe4e9;
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        
        .product-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 16px rgba(255, 182, 193, 0.2);
          border-color: #ff69b4;
        }
        
        .product-image {
          height: 140px;
          overflow: hidden;
          background: #f8f8f8;
        }
        
        .product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        
        .product-card:hover .product-image img {
          transform: scale(1.05);
        }
        
        .product-content {
          padding: 0.8rem;
          flex-grow: 1;
          display: flex;
          flex-direction: column;
        }
        
        .product-content h4 {
          color: #ff1493;
          margin: 0 0 0.4rem;
          font-size: 0.95rem;
          line-height: 1.3;
        }
        
        .product-description {
          color: #666;
          font-size: 0.75rem;
          flex: 1;
          margin: 0.3rem 0;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .product-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: auto;
          padding-top: 0.5rem;
        }
        
        .product-category {
          color: #ff69b4;
          font-size: 0.7rem;
          font-weight: 600;
          background: #f8f8f8;
          padding: 0.2rem 0.5rem;
          border-radius: 10px;
        }
        
        .product-price {
          color: #ff1493;
          font-size: 0.9rem;
          font-weight: bold;
        }
        
        .container {
          flex: 1;
          padding: 1rem;
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
        }
        
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 1rem;
        }
        
        /* FOOTER USER DENGAN KONTAK ADMIN */
        .user-footer {
          background: #ff69b4;
          color: white;
          margin-top: auto;
          padding: 1rem 0;
          border-top: 2px solid #ff1493;
        }
        
        .footer-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          align-items: center;
        }
        
        .footer-left {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        
        .footer-title {
          font-size: 1rem;
          font-weight: bold;
          margin: 0;
          color: white;
        }
        
        .user-info-footer {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }
        
        .user-info-footer p {
          margin: 0;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.9);
        }
        
        .user-info-footer p:first-child {
          font-weight: bold;
          color: white;
          font-size: 0.85rem;
        }
        
        .footer-middle {
          display: flex;
          justify-content: center;
        }
        
        .kontak-admin {
          text-align: center;
        }
        
        .kontak-title {
          font-weight: bold;
          margin: 0 0 0.6rem 0;
          font-size: 0.9rem;
          color: white;
        }
        
        .kontak-info {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          align-items: center;
        }
        
        .email-btn,
        .instagram-btn {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.4rem 0.8rem;
          background: rgba(255, 255, 255, 0.1);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 18px;
          cursor: pointer;
          font-weight: 500;
          font-size: 0.75rem;
          transition: all 0.2s ease;
          width: 100%;
          max-width: 220px;
          justify-content: center;
        }
        
        .email-btn:hover {
          background: #D44638;
          border-color: #D44638;
          transform: scale(1.03);
        }
        
        .instagram-btn:hover {
          background: #E1306C;
          border-color: #E1306C;
          transform: scale(1.03);
        }
        
        .email-icon,
        .instagram-icon {
          font-size: 0.9rem;
        }
        
        .footer-right {
          text-align: right;
        }
        
        .copyright-section {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }
        
        .copyright-section p {
          margin: 0;
          font-size: 0.75rem;
          color: rgba(255, 255, 255, 0.9);
        }
        
        @media (max-width: 768px) {
          .header-section {
            flex-direction: column;
            text-align: center;
            gap: 0.8rem;
            padding: 0.8rem;
          }
          
          .container {
            padding: 0.8rem;
          }
          
          .grid {
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          }
          
          .footer-content {
            grid-template-columns: 1fr;
            text-align: center;
            gap: 1rem;
          }
          
          .footer-left,
          .footer-right {
            text-align: center;
          }
          
          .kontak-info {
            align-items: center;
          }
          
          .email-btn,
          .instagram-btn {
            max-width: 250px;
          }
        }
      `}</style>
    </div>
  )
}