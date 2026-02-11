export default function Shop({ user }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')

  const loadProducts = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/products")
      const data = await res.json()
      setProducts(data)
    } catch (error) {
      console.error("Failed to load products:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { 
    loadProducts() 
  }, [])

  // Filter and sort products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (product.category && product.category.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter
    return matchesSearch && matchesCategory
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price
    if (sortBy === 'price-desc') return b.price - a.price
    if (sortBy === 'stock') return b.stock - a.stock
    return new Date(b.createdAt) - new Date(a.createdAt) // newest first
  })

  // Get unique categories
  const categories = ['all', ...new Set(products.map(p => p.category).filter(Boolean))]

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logoSection}>
          <div style={styles.logo}>
            <span style={styles.logoText}>Shop</span>
            <span style={styles.logoHighlight}>Hub</span>
          </div>
          <p style={styles.tagline}>Welcome, {user.name}! Find your favorite products</p>
        </div>
        <div style={styles.headerActions}>
          <button 
            style={styles.cartButton}
            onClick={() => console.log('Open cart')}
          >
            🛒 Cart (0)
          </button>
          <button 
            style={styles.logoutButton}
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={styles.mainContent}>
        {/* Search and Filters */}
        <div style={styles.filtersCard}>
          <div style={styles.searchSection}>
            <div style={styles.searchBox}>
              <span style={styles.searchIcon}>🔍</span>
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={styles.searchInput}
              />
            </div>
            <button 
              style={styles.refreshButton}
              onClick={loadProducts}
              disabled={loading}
            >
              {loading ? '🔄' : '🔄 Refresh'}
            </button>
          </div>

          <div style={styles.filterSection}>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Category:</label>
              <select 
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={styles.filterSelect}
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Sort by:</label>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={styles.filterSelect}
              >
                <option value="default">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="stock">Stock Available</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div style={styles.productsSection}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>
              {searchQuery ? `Search Results for "${searchQuery}"` : 'All Products'}
              <span style={styles.productCount}> ({filteredProducts.length} items)</span>
            </h2>
          </div>

          {loading ? (
            <div style={styles.loadingContainer}>
              <div style={styles.spinner}>🔄</div>
              <p style={styles.loadingText}>Loading products...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>📦</div>
              <h3 style={styles.emptyTitle}>No products found</h3>
              <p style={styles.emptyText}>
                {searchQuery ? 'Try a different search term' : 'Check back later for new products'}
              </p>
              <button 
                style={styles.clearButton}
                onClick={() => {
                  setSearchQuery('')
                  setCategoryFilter('all')
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div style={styles.productsGrid}>
              {filteredProducts.map(product => (
                <div key={product.id} style={styles.productCard}>
                  {/* Product Image */}
                  <div style={styles.imageContainer}>
                    {product.image ? (
                      <img 
                        src={product.image} 
                        alt={product.name}
                        style={styles.productImage}
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                    ) : null}
                    <div style={product.image ? styles.noImageFallback : styles.noImage}>
                      📦
                    </div>
                    
                    {/* Stock Badges */}
                    {product.stock < 10 && product.stock > 0 && (
                      <div style={styles.lowStockBadge}>Only {product.stock} left</div>
                    )}
                    {product.stock === 0 && (
                      <div style={styles.outOfStockBadge}>Out of Stock</div>
                    )}
                    
                    {/* Category Tag */}
                    {product.category && (
                      <div style={styles.categoryTag}>{product.category}</div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div style={styles.productInfo}>
                    <h3 style={styles.productName}>{product.name}</h3>
                    <p style={styles.productDescription}>
                      {product.description || 'No description available'}
                    </p>
                    
                    <div style={styles.priceSection}>
                      <span style={styles.price}>${product.price.toFixed(2)}</span>
                      {product.originalPrice && (
                        <span style={styles.originalPrice}>${product.originalPrice.toFixed(2)}</span>
                      )}
                    </div>

                    <div style={styles.stockInfo}>
                      <span style={product.stock > 10 ? styles.inStock : styles.lowStock}>
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                    </div>

                    {/* Actions */}
                    <div style={styles.productActions}>
                      <button 
                        style={product.stock === 0 ? styles.addToCartDisabled : styles.addToCart}
                        disabled={product.stock === 0}
                        onClick={() => console.log('Add to cart:', product.id)}
                      >
                        <span style={styles.cartIcon}>🛒</span>
                        {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                      </button>
                      <button 
                        style={styles.viewDetails}
                        onClick={() => console.log('View details:', product.id)}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <p style={styles.footerText}>
            Showing {filteredProducts.length} of {products.length} products
          </p>
          <p style={styles.footerCopyright}>
            © 2024 ShopHub. Happy shopping!
          </p>
        </div>
      </main>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  header: {
    backgroundColor: 'white',
    padding: '20px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
    borderBottom: '1px solid #e9ecef'
  },
  logoSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  logo: {
    fontSize: '28px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center'
  },
  logoText: {
    color: '#333'
  },
  logoHighlight: {
    color: '#ff4081',
    marginLeft: '4px'
  },
  tagline: {
    color: '#666',
    fontSize: '14px',
    margin: 0
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  cartButton: {
    padding: '10px 20px',
    backgroundColor: '#fff5f8',
    color: '#ff4081',
    border: '2px solid #ffdeeb',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#ffebf0'
    }
  },
  logoutButton: {
    padding: '10px 20px',
    backgroundColor: '#ff4081',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#ff1f75'
    }
  },
  mainContent: {
    padding: '32px',
    maxWidth: '1400px',
    margin: '0 auto'
  },
  filtersCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '32px',
    boxShadow: '0 5px 15px rgba(0,0,0,0.05)',
    border: '1px solid #e9ecef'
  },
  searchSection: {
    display: 'flex',
    gap: '16px',
    marginBottom: '20px',
    alignItems: 'center'
  },
  searchBox: {
    flex: 1,
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  searchIcon: {
    position: 'absolute',
    left: '16px',
    fontSize: '16px',
    color: '#999'
  },
  searchInput: {
    width: '100%',
    padding: '14px 16px 14px 44px',
    borderRadius: '12px',
    border: '2px solid #e9ecef',
    fontSize: '16px',
    transition: 'all 0.2s ease',
    ':focus': {
      outline: 'none',
      borderColor: '#ff4081',
      boxShadow: '0 0 0 3px rgba(255, 64, 129, 0.1)'
    }
  },
  refreshButton: {
    padding: '14px 24px',
    backgroundColor: 'white',
    border: '2px solid #e9ecef',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#f8f9fa',
      borderColor: '#ff4081'
    },
    ':disabled': {
      opacity: 0.5,
      cursor: 'not-allowed'
    }
  },
  filterSection: {
    display: 'flex',
    gap: '24px',
    alignItems: 'center'
  },
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  filterLabel: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#555',
    whiteSpace: 'nowrap'
  },
  filterSelect: {
    padding: '10px 16px',
    borderRadius: '8px',
    border: '2px solid #e9ecef',
    backgroundColor: 'white',
    fontSize: '14px',
    minWidth: '180px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    ':focus': {
      outline: 'none',
      borderColor: '#ff4081'
    }
  },
  productsSection: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 5px 15px rgba(0,0,0,0.05)',
    border: '1px solid #e9ecef'
  },
  sectionHeader: {
    marginBottom: '32px',
    paddingBottom: '16px',
    borderBottom: '1px solid #f0f0f0'
  },
  sectionTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#333',
    margin: 0
  },
  productCount: {
    fontSize: '16px',
    color: '#666',
    fontWeight: 'normal',
    marginLeft: '8px'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 20px'
  },
  spinner: {
    fontSize: '48px',
    marginBottom: '16px',
    animation: 'spin 1s linear infinite'
  },
  loadingText: {
    color: '#666',
    fontSize: '14px'
  },
  emptyState: {
    textAlign: 'center',
    padding: '80px 20px'
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '16px',
    opacity: 0.3
  },
  emptyTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#333',
    marginBottom: '8px'
  },
  emptyText: {
    color: '#666',
    fontSize: '14px',
    marginBottom: '24px'
  },
  clearButton: {
    padding: '12px 24px',
    backgroundColor: '#ff4081',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#ff1f75'
    }
  },
  productsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px'
  },
  productCard: {
    backgroundColor: 'white',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 5px 15px rgba(0,0,0,0.05)',
    border: '1px solid #f0f0f0',
    transition: 'all 0.3s ease',
    ':hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
    }
  },
  imageContainer: {
    height: '200px',
    backgroundColor: '#f8f9fa',
    position: 'relative',
    overflow: 'hidden'
  },
  productImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block'
  },
  noImage: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    fontSize: '48px',
    color: '#ccc'
  },
  noImageFallback: {
    display: 'none',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    fontSize: '48px',
    color: '#ccc'
  },
  lowStockBadge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    backgroundColor: '#fff3e0',
    color: '#f57c00',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    zIndex: 2
  },
  outOfStockBadge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    backgroundColor: '#ffebee',
    color: '#d32f2f',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    zIndex: 2
  },
  categoryTag: {
    position: 'absolute',
    bottom: '12px',
    left: '12px',
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '500',
    zIndex: 2
  },
  productInfo: {
    padding: '24px'
  },
  productName: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#333',
    margin: '0 0 12px 0',
    lineHeight: '1.4'
  },
  productDescription: {
    color: '#666',
    fontSize: '14px',
    margin: '0 0 16px 0',
    lineHeight: '1.5',
    display: '-webkit-box',
    WebkitLineClamp: '2',
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden'
  },
  priceSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px'
  },
  price: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#ff4081'
  },
  originalPrice: {
    fontSize: '14px',
    color: '#999',
    textDecoration: 'line-through'
  },
  stockInfo: {
    marginBottom: '20px'
  },
  inStock: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#2e7d32'
  },
  lowStock: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#f57c00'
  },
  productActions: {
    display: 'flex',
    gap: '12px'
  },
  addToCart: {
    flex: 2,
    padding: '12px',
    backgroundColor: '#ff4081',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#ff1f75'
    }
  },
  addToCartDisabled: {
    flex: 2,
    padding: '12px',
    backgroundColor: '#f5f5f5',
    color: '#999',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'not-allowed',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  },
  cartIcon: {
    fontSize: '14px'
  },
  viewDetails: {
    flex: 1,
    padding: '12px',
    backgroundColor: 'white',
    color: '#ff4081',
    border: '2px solid #ff4081',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#fff5f8'
    }
  },
  footer: {
    marginTop: '32px',
    paddingTop: '20px',
    borderTop: '1px solid #e9ecef',
    textAlign: 'center'
  },
  footerText: {
    color: '#666',
    fontSize: '13px',
    marginBottom: '4px'
  },
  footerCopyright: {
    color: '#999',
    fontSize: '12px'
  }
}