// File: meyskincare/components/AdminLayout.js
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { signOut } from "next-auth/react";

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState({ 
    name: "Admin", 
    role: "Administrator",
    email: "admin@meyskincare.com"
  });
  const router = useRouter();

  // Auto-close sidebar on mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/auth/login' });
  };

  const menuItems = [
    { path: "/dashboard/admin", icon: "📊", label: "Dashboard" },
    { path: "/dashboard/admin/products", icon: "📦", label: "Products" },
    { path: "/dashboard/admin/orders", icon: "📋", label: "Orders" },
    { path: "/dashboard/admin/customers", icon: "👥", label: "Customers" },
    { path: "/dashboard/admin/settings", icon: "⚙️", label: "Settings" },
  ];

  const isActive = (path) => router.pathname.startsWith(path);

  // Get page title from path
  const getPageTitle = () => {
    const path = router.pathname;
    if (path.includes('products')) return 'Products';
    if (path.includes('orders')) return 'Orders';
    if (path.includes('customers')) return 'Customers';
    if (path.includes('settings')) return 'Settings';
    return 'Dashboard';
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-logo">🌸</div>
            <div className="brand-text">
              <h1>MeySkincare</h1>
              <p>Admin Panel</p>
            </div>
          </div>
          <button className="toggle-btn" onClick={toggleSidebar}>
            <span className="toggle-icon">
              {sidebarOpen ? "◀" : "▶"}
            </span>
          </button>
        </div>

        {/* User Profile */}
        <div className="user-profile">
          <div className="user-avatar">
            {user.name.charAt(0)}
          </div>
          <div className="user-info">
            <h3>{user.name}</h3>
            <p className="user-role">{user.role}</p>
            <p className="user-email">{user.email}</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link 
              key={item.path} 
              href={item.path}
              className={`nav-item ${isActive(item.path) ? "active" : ""}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {isActive(item.path) && <span className="active-indicator"></span>}
            </Link>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <div className="quick-stats">
            <div className="stat-item">
              <span className="stat-value">0</span>
              <span className="stat-label">Today Orders</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">0</span>
              <span className="stat-label">Pending</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <span className="logout-icon">🚪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`main-content ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        {/* Top Header */}
        <header className="main-header">
          <div className="header-left">
            <button className="mobile-toggle" onClick={toggleSidebar}>
              <span>☰</span>
            </button>
            <div className="page-title">
              <h2>{getPageTitle()}</h2>
              <p className="breadcrumb">
                Dashboard / <span className="current">{getPageTitle()}</span>
              </p>
            </div>
          </div>
          
          <div className="header-right">
            <button className="notification-btn">
              <span className="notification-icon">🔔</span>
              <span className="notification-badge">0</span>
            </button>
            <div className="date-display">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="content-wrapper">
          {children}
        </div>
      </main>

      {/* Styles */}
      <style jsx>{`
        /* Variables */
        :root {
          --primary-pink: #FF69B4;
          --secondary-pink: #FFB6C1;
          --light-pink: #FFF0F5;
          --soft-pink: #FFE4E9;
          --dark-pink: #DB7093;
          --text-dark: #2D3748;
          --text-light: #718096;
          --white: #FFFFFF;
          --border-color: #E2E8F0;
          --shadow: 0 4px 20px rgba(255, 182, 193, 0.15);
          --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Layout */
        .admin-layout {
          display: flex;
          min-height: 100vh;
          background: linear-gradient(135deg, #FFF9FB 0%, #FFF0F5 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
        }

        /* Sidebar */
        .sidebar {
          width: 280px;
          background: linear-gradient(180deg, var(--white) 0%, var(--light-pink) 100%);
          border-right: 1px solid var(--soft-pink);
          display: flex;
          flex-direction: column;
          transition: var(--transition);
          position: relative;
          z-index: 50;
          box-shadow: 4px 0 20px rgba(255, 182, 193, 0.1);
          flex-shrink: 0;
        }

        .sidebar.closed {
          width: 80px;
        }

        .sidebar-header {
          padding: 1.5rem;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: var(--white);
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          overflow: hidden;
        }

        .brand-logo {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, var(--primary-pink) 0%, var(--dark-pink) 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          color: white;
          flex-shrink: 0;
        }

        .brand-text h1 {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--dark-pink);
          margin: 0;
          line-height: 1.2;
          white-space: nowrap;
        }

        .brand-text p {
          font-size: 0.75rem;
          color: var(--text-light);
          margin: 0;
          white-space: nowrap;
        }

        .sidebar.closed .brand-text {
          display: none;
        }

        .toggle-btn {
          width: 32px;
          height: 32px;
          background: var(--light-pink);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition);
          color: var(--dark-pink);
          flex-shrink: 0;
        }

        .toggle-btn:hover {
          background: var(--soft-pink);
          transform: scale(1.05);
        }

        .toggle-icon {
          font-size: 0.875rem;
        }

        /* User Profile */
        .user-profile {
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid var(--border-color);
          background: var(--white);
          flex-shrink: 0;
        }

        .user-avatar {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, var(--primary-pink) 0%, var(--dark-pink) 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 600;
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .user-info {
          flex: 1;
          min-width: 0;
        }

        .user-info h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-dark);
          margin: 0 0 4px 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-role {
          font-size: 0.75rem;
          color: var(--white);
          background: linear-gradient(135deg, var(--primary-pink) 0%, var(--dark-pink) 100%);
          padding: 2px 8px;
          border-radius: 12px;
          display: inline-block;
          margin-bottom: 4px;
        }

        .user-email {
          font-size: 0.75rem;
          color: var(--text-light);
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar.closed .user-info {
          display: none;
        }

        /* Navigation */
        .sidebar-nav {
          flex: 1;
          padding: 1.5rem 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          overflow-y: auto;
          min-height: 0;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0.875rem 1rem;
          border-radius: 12px;
          text-decoration: none;
          color: var(--text-dark);
          position: relative;
          transition: var(--transition);
          font-weight: 500;
          white-space: nowrap;
        }

        .nav-item:hover {
          background: var(--light-pink);
          transform: translateX(4px);
          color: var(--primary-pink);
        }

        .nav-item.active {
          background: linear-gradient(90deg, var(--primary-pink) 0%, var(--dark-pink) 100%);
          color: white;
          box-shadow: var(--shadow);
        }

        .nav-icon {
          font-size: 1.25rem;
          width: 24px;
          text-align: center;
          flex-shrink: 0;
        }

        .sidebar.closed .nav-label {
          display: none;
        }

        .active-indicator {
          position: absolute;
          right: 12px;
          width: 8px;
          height: 8px;
          background: white;
          border-radius: 50%;
          flex-shrink: 0;
        }

        /* Sidebar Footer */
        .sidebar-footer {
          padding: 1.5rem;
          border-top: 1px solid var(--border-color);
          background: var(--white);
          flex-shrink: 0;
        }

        .quick-stats {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .sidebar.closed .quick-stats {
          display: none;
        }

        .stat-item {
          flex: 1;
          text-align: center;
          padding: 0.5rem;
          background: var(--light-pink);
          border-radius: 8px;
          min-width: 0;
        }

        .stat-value {
          display: block;
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--primary-pink);
        }

        .stat-label {
          font-size: 0.75rem;
          color: var(--text-light);
          white-space: nowrap;
        }

        .logout-btn {
          width: 100%;
          padding: 0.75rem;
          background: transparent;
          border: 2px solid var(--border-color);
          border-radius: 12px;
          color: var(--text-dark);
          font-weight: 500;
          cursor: pointer;
          transition: var(--transition);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          white-space: nowrap;
        }

        .logout-btn:hover {
          background: var(--light-pink);
          border-color: var(--primary-pink);
          color: var(--primary-pink);
        }

        .sidebar.closed .logout-btn span:not(.logout-icon) {
          display: none;
        }

        /* Main Content */
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          transition: var(--transition);
          min-width: 0;
        }

        .sidebar-open {
          margin-left: 0;
        }

        .sidebar-closed {
          margin-left: -200px;
        }

        /* Main Header */
        .main-header {
          background: var(--white);
          padding: 1.25rem 2rem;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
          flex-shrink: 0;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 1rem;
          min-width: 0;
        }

        .mobile-toggle {
          display: none;
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: var(--dark-pink);
          padding: 4px;
          border-radius: 6px;
          transition: var(--transition);
          flex-shrink: 0;
        }

        .mobile-toggle:hover {
          background: var(--light-pink);
        }

        .page-title h2 {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-dark);
          margin: 0 0 4px 0;
        }

        .breadcrumb {
          font-size: 0.875rem;
          color: var(--text-light);
          margin: 0;
        }

        .breadcrumb .current {
          color: var(--dark-pink);
          font-weight: 600;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          flex-shrink: 0;
        }

        .notification-btn {
          position: relative;
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          border-radius: 8px;
          transition: var(--transition);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .notification-btn:hover {
          background: var(--light-pink);
        }

        .notification-icon {
          font-size: 1.25rem;
          color: var(--text-dark);
        }

        .notification-badge {
          position: absolute;
          top: -2px;
          right: -2px;
          background: #FF4757;
          color: white;
          font-size: 0.75rem;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          border: 2px solid var(--white);
        }

        .date-display {
          font-size: 0.875rem;
          color: var(--text-light);
          font-weight: 500;
          padding: 6px 12px;
          background: var(--light-pink);
          border-radius: 12px;
          white-space: nowrap;
        }

        /* Content Wrapper */
        .content-wrapper {
          flex: 1;
          padding: 2rem;
          overflow-y: auto;
          background: #F9FAFB;
          min-height: 0;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .sidebar {
            position: fixed;
            height: 100vh;
            z-index: 1000;
            transform: translateX(${sidebarOpen ? '0' : '-100%'});
            box-shadow: 4px 0 20px rgba(0, 0, 0, 0.1);
          }
          
          .sidebar.closed {
            width: 280px;
            transform: translateX(-100%);
          }
          
          .main-content {
            margin-left: 0 !important;
            width: 100%;
          }
          
          .mobile-toggle {
            display: block;
          }
          
          .main-header {
            padding: 1rem;
            position: sticky;
            top: 0;
            z-index: 100;
          }
          
          .content-wrapper {
            padding: 1rem;
          }
          
          .header-right {
            gap: 1rem;
          }
          
          .date-display {
            display: none;
          }
          
          .page-title h2 {
            font-size: 1.25rem;
          }
        }

        @media (max-width: 480px) {
          .sidebar {
            width: 100%;
          }
          
          .main-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }
          
          .header-right {
            width: 100%;
            justify-content: space-between;
          }
          
          .date-display {
            display: block;
            font-size: 0.75rem;
          }
        }

        /* Scrollbar Styling */
        .sidebar-nav::-webkit-scrollbar {
          width: 4px;
        }

        .sidebar-nav::-webkit-scrollbar-track {
          background: transparent;
        }

        .sidebar-nav::-webkit-scrollbar-thumb {
          background: var(--border-color);
          border-radius: 2px;
        }

        .sidebar-nav::-webkit-scrollbar-thumb:hover {
          background: var(--secondary-pink);
        }

        .content-wrapper::-webkit-scrollbar {
          width: 8px;
        }

        .content-wrapper::-webkit-scrollbar-track {
          background: #f1f1f1;
        }

        .content-wrapper::-webkit-scrollbar-thumb {
          background: var(--secondary-pink);
          border-radius: 4px;
        }

        .content-wrapper::-webkit-scrollbar-thumb:hover {
          background: var(--primary-pink);
        }

        /* Animations */
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .nav-item {
          animation: fadeIn 0.3s ease-out;
          animation-fill-mode: both;
        }

        .nav-item:nth-child(1) { animation-delay: 0.1s; }
        .nav-item:nth-child(2) { animation-delay: 0.15s; }
        .nav-item:nth-child(3) { animation-delay: 0.2s; }
        .nav-item:nth-child(4) { animation-delay: 0.25s; }
        .nav-item:nth-child(5) { animation-delay: 0.3s; }

        /* Loading animation */
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .loading {
          animation: pulse 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}