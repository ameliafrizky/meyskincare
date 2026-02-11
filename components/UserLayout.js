import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/router"
import { signOut } from "next-auth/react"

export default function UserLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const router = useRouter()

  const menuItems = [
    { path: "/dashboard/user", icon: "🏠", label: "Dashboard" },
    { path: "/dashboard/user/shop", icon: "🛍️", label: "Belanja" },
    { path: "/dashboard/user/transactions", icon: "📋", label: "Transaksi" },
    { path: "/dashboard/user/profile", icon: "👤", label: "Profil" },
  ]

  const isActive = (path) => router.pathname === path

  return (
    <div className="user-layout">
      {/* Mobile Header */}
      <header className="mobile-header">
        <button 
          className="menu-toggle"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          ☰
        </button>
        <h1>Mey Skincare</h1>
        <button 
          className="logout-btn"
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
        >
          Logout
        </button>
      </header>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <h2>Mey Skincare</h2>
          <button 
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map(item => (
            <Link
              key={item.path}
              href={item.path}
              className={`nav-item ${isActive(item.path) ? "active" : ""}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button 
            className="logout-sidebar-btn"
            onClick={() => signOut({ callbackUrl: "/auth/login" })}
          >
            <span className="logout-icon">🚪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {children}
      </main>

      <style jsx>{`
        .user-layout {
          min-height: 100vh;
          background: #F9FAFB;
        }

        .mobile-header {
          display: none;
          background: white;
          padding: 16px;
          border-bottom: 1px solid #E2E8F0;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .menu-toggle {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #FF69B4;
        }

        .mobile-header h1 {
          margin: 0;
          font-size: 20px;
          color: #FF69B4;
        }

        .logout-btn {
          background: #FFF5F5;
          color: #FF69B4;
          border: 1px solid #FFE4E9;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
        }

        .sidebar {
          width: 250px;
          background: white;
          border-right: 1px solid #E2E8F0;
          height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          display: flex;
          flex-direction: column;
          transition: transform 0.3s ease;
        }

        .sidebar-header {
          padding: 24px;
          border-bottom: 1px solid #E2E8F0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .sidebar-header h2 {
          margin: 0;
          color: #FF69B4;
          font-size: 20px;
        }

        .close-sidebar {
          display: none;
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #718096;
        }

        .sidebar-nav {
          flex: 1;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 12px;
          text-decoration: none;
          color: #4A5568;
          transition: all 0.3s ease;
        }

        .nav-item:hover {
          background: #FFF0F5;
          color: #FF69B4;
        }

        .nav-item.active {
          background: #FF69B4;
          color: white;
        }

        .nav-icon {
          font-size: 20px;
        }

        .sidebar-footer {
          padding: 16px;
          border-top: 1px solid #E2E8F0;
        }

        .logout-sidebar-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #FFF5F5;
          color: #FF69B4;
          border: 1px solid #FFE4E9;
          padding: 12px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
        }

        .main-content {
          margin-left: 250px;
          min-height: 100vh;
        }

        @media (max-width: 768px) {
          .mobile-header {
            display: flex;
          }
          
          .sidebar {
            transform: translateX(-100%);
            z-index: 200;
            width: 280px;
          }
          
          .sidebar.open {
            transform: translateX(0);
          }
          
          .close-sidebar {
            display: block;
          }
          
          .main-content {
            margin-left: 0;
          }
        }

        @media (max-width: 480px) {
          .sidebar {
            width: 100%;
          }
        }
      `}</style>
    </div>
  )
}