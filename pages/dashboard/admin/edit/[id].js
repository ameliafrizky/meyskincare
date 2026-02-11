import { useState, useEffect } from "react"
import { useRouter } from "next/router"

export default function EditProduct() {
  const router = useRouter()
  const { id } = router.query
  const [form, setForm] = useState({ name: "", price: 0, stock: 0, category: "" })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [currentImage, setCurrentImage] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState(null)

  // Fetch product data dengan error handling
  useEffect(() => {
    if (!id) return
    
    const fetchProduct = async () => {
      try {
        setLoading(true)
        const res = await fetch(`/api/products/${id}`)
        
        if (!res.ok) {
          throw new Error(`Failed to fetch product: ${res.status}`)
        }
        
        const data = await res.json()
        
        if (!data) {
          throw new Error("Product not found")
        }
        
        // Pastikan data di-set dengan benar
        setForm({
          name: data.name || "",
          price: data.price || 0,
          stock: data.stock || 0,
          category: data.category || "",
        })
        
        // Set gambar dengan benar
        const imageUrl = data.image || ""
        setCurrentImage(imageUrl)
        setPreview(imageUrl)
        
      } catch (err) {
        console.error("Error fetching product:", err)
        setError(err.message || "Failed to load product")
      } finally {
        setLoading(false)
      }
    }
    
    fetchProduct()
  }, [id])

  // File selection
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      const reader = new FileReader()
      reader.onloadend = () => setPreview(reader.result)
      reader.readAsDataURL(selectedFile)
    }
  }

  // Drag & drop
  const handleDragOver = (e) => { 
    e.preventDefault(); 
    setIsDragging(true) 
  }
  
  const handleDragLeave = () => setIsDragging(false)
  
  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile)
      const reader = new FileReader()
      reader.onloadend = () => setPreview(reader.result)
      reader.readAsDataURL(droppedFile)
    }
  }

  // Submit form dengan error handling
  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const formData = new FormData()
    formData.append("name", form.name)
    formData.append("price", form.price.toString())
    formData.append("stock", form.stock.toString())
    formData.append("category", form.category)
    
    if (file) {
      formData.append("image", file)
    }

    try {
      const response = await fetch(`/api/products/${id}`, {
        method: "PUT",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || "Failed to update product")
      }

      router.push("/dashboard/admin")
    } catch (err) {
      console.error("Update error:", err)
      setError(err.message || "Failed to update product")
    } finally {
      setSaving(false)
    }
  }

  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#f8f9fa',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '20px'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '32px',
      paddingBottom: '20px',
      borderBottom: '2px solid #e9ecef'
    },
    titleSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    backButton: {
      padding: '12px 24px',
      backgroundColor: 'white',
      border: '2px solid #667eea',
      borderRadius: '12px',
      color: '#667eea',
      fontSize: '15px',
      fontWeight: '600',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 6px rgba(102, 126, 234, 0.1)'
    },
    backButtonHover: {
      backgroundColor: '#667eea',
      color: 'white',
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 20px rgba(102, 126, 234, 0.25)'
    },
    title: {
      fontSize: '32px',
      fontWeight: '800',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      margin: 0
    },
    productIdBadge: {
      padding: '8px 16px',
      backgroundColor: '#edf2ff',
      color: '#667eea',
      borderRadius: '20px',
      fontSize: '14px',
      fontWeight: '600',
      border: '2px solid #dbe4ff',
      letterSpacing: '0.5px'
    },
    mainContent: {
      maxWidth: '800px',
      margin: '0 auto',
      padding: '40px'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '20px',
      padding: '48px',
      boxShadow: '0 15px 50px rgba(0,0,0,0.12)',
      border: '1px solid rgba(255,255,255,0.2)',
      animation: 'fadeInUp 0.6s ease-out'
    },
    errorAlert: {
      backgroundColor: '#fee2e2',
      color: '#dc2626',
      padding: '16px 20px',
      borderRadius: '12px',
      marginBottom: '24px',
      borderLeft: '4px solid #ef4444',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '32px'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '28px'
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    },
    label: {
      fontSize: '15px',
      fontWeight: '600',
      color: '#374151',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    required: {
      color: '#ef4444',
      fontSize: '18px'
    },
    input: {
      padding: '16px 20px',
      fontSize: '16px',
      borderRadius: '14px',
      border: '3px solid #e5e7eb',
      outline: 'none',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      backgroundColor: '#fafafa',
      fontWeight: '500',
      width: '100%',
      boxSizing: 'border-box'
    },
    inputFocus: {
      borderColor: '#667eea',
      backgroundColor: 'white',
      boxShadow: '0 0 0 4px rgba(102, 126, 234, 0.15)',
      transform: 'translateY(-2px)'
    },
    fileUploadSection: {
      marginTop: '20px',
      gridColumn: '1 / -1'
    },
    uploadLabel: {
      fontSize: '15px',
      fontWeight: '600',
      color: '#374151',
      marginBottom: '12px'
    },
    uploadInfo: {
      fontSize: '14px',
      color: '#6b7280',
      marginBottom: '20px',
      lineHeight: '1.6'
    },
    uploadArea: {
      border: '3px dashed #cbd5e1',
      borderRadius: '18px',
      padding: '60px 40px',
      textAlign: 'center',
      cursor: 'pointer',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      backgroundColor: '#f8fafc',
      position: 'relative',
      overflow: 'hidden'
    },
    uploadAreaDragging: {
      borderColor: '#667eea',
      backgroundColor: '#edf2ff',
      borderStyle: 'solid',
      transform: 'scale(1.02)'
    },
    uploadIcon: {
      fontSize: '56px',
      marginBottom: '20px',
      color: '#94a3b8',
      transition: 'all 0.3s ease'
    },
    uploadIconActive: {
      color: '#667eea',
      transform: 'scale(1.1)'
    },
    uploadText: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#334155',
      marginBottom: '8px',
      transition: 'all 0.3s ease'
    },
    uploadSubtext: {
      fontSize: '14px',
      color: '#94a3b8',
      maxWidth: '400px',
      margin: '0 auto'
    },
    fileInput: {
      display: 'none'
    },
    previewSection: {
      marginTop: '32px',
      padding: '24px',
      backgroundColor: '#f9fafb',
      borderRadius: '16px',
      border: '2px solid #e5e7eb'
    },
    previewTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#374151',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    previewContent: {
      display: 'flex',
      alignItems: 'center',
      gap: '32px',
      flexWrap: 'wrap'
    },
    previewImage: {
      width: '160px',
      height: '160px',
      borderRadius: '14px',
      objectFit: 'cover',
      border: '4px solid white',
      boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
      transition: 'all 0.3s ease'
    },
    fileInfo: {
      flex: 1,
      minWidth: '200px'
    },
    fileName: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    fileDetails: {
      fontSize: '14px',
      color: '#6b7280',
      backgroundColor: '#f3f4f6',
      padding: '12px 16px',
      borderRadius: '10px',
      marginBottom: '16px'
    },
    removeButton: {
      padding: '12px 24px',
      backgroundColor: '#fee2e2',
      color: '#dc2626',
      border: '2px solid #fecaca',
      borderRadius: '12px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px'
    },
    formActions: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '20px',
      marginTop: '48px',
      paddingTop: '32px',
      borderTop: '2px solid #f1f5f9'
    },
    cancelButton: {
      padding: '16px 32px',
      backgroundColor: 'white',
      color: '#475569',
      border: '3px solid #e2e8f0',
      borderRadius: '14px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      minWidth: '140px'
    },
    cancelButtonHover: {
      backgroundColor: '#f1f5f9',
      borderColor: '#cbd5e1',
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 20px rgba(203, 213, 225, 0.3)'
    },
    submitButton: {
      padding: '16px 40px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '14px',
      fontSize: '16px',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      position: 'relative',
      overflow: 'hidden',
      minWidth: '180px',
      letterSpacing: '0.5px'
    },
    submitButtonHover: {
      transform: 'translateY(-3px)',
      boxShadow: '0 15px 35px rgba(102, 126, 234, 0.4)'
    },
    submitButtonDisabled: {
      opacity: 0.6,
      cursor: 'not-allowed',
      transform: 'none !important',
      boxShadow: 'none !important'
    },
    loadingContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '500px',
      padding: '40px'
    },
    spinner: {
      fontSize: '64px',
      marginBottom: '24px',
      animation: 'spin 2s linear infinite'
    },
    loadingText: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#4b5563',
      marginBottom: '12px'
    },
    loadingSubtext: {
      fontSize: '14px',
      color: '#9ca3af'
    },
    // Animations
    keyframes: `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <style>{styles.keyframes}</style>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}>🔄</div>
          <p style={styles.loadingText}>Loading Product Details...</p>
          <p style={styles.loadingSubtext}>ID: {id}</p>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <style>{styles.keyframes}</style>
      
      <div style={styles.header}>
        <div style={styles.titleSection}>
          <button
            style={styles.backButton}
            onClick={() => router.push("/dashboard/admin")}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#667eea'
              e.currentTarget.style.color = 'white'
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.25)'
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = 'white'
              e.currentTarget.style.color = '#667eea'
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(102, 126, 234, 0.1)'
            }}
          >
            <span>←</span> Back to Dashboard
          </button>
          <h1 style={styles.title}>Edit Product</h1>
        </div>
        <div style={styles.productIdBadge}>ID: {id}</div>
      </div>

      <div style={styles.mainContent}>
        <div style={styles.card}>
          {error && (
            <div style={styles.errorAlert}>
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={submit} encType="multipart/form-data" style={styles.form}>
            <div style={styles.formGrid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Product Name
                  <span style={styles.required}>*</span>
                </label>
                <input
                  placeholder="Enter product name"
                  value={form.name || ""}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  style={styles.input}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea'
                    e.target.style.backgroundColor = 'white'
                    e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.15)'
                    e.target.style.transform = 'translateY(-2px)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb'
                    e.target.style.backgroundColor = '#fafafa'
                    e.target.style.boxShadow = 'none'
                    e.target.style.transform = 'translateY(0)'
                  }}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Category</label>
                <input
                  placeholder="e.g., Electronics, Fashion"
                  value={form.category || ""}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  style={styles.input}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea'
                    e.target.style.backgroundColor = 'white'
                    e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.15)'
                    e.target.style.transform = 'translateY(-2px)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb'
                    e.target.style.backgroundColor = '#fafafa'
                    e.target.style.boxShadow = 'none'
                    e.target.style.transform = 'translateY(0)'
                  }}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Price
                  <span style={styles.required}>*</span>
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={form.price || 0}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  required
                  min="0"
                  step="0.01"
                  style={styles.input}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea'
                    e.target.style.backgroundColor = 'white'
                    e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.15)'
                    e.target.style.transform = 'translateY(-2px)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb'
                    e.target.style.backgroundColor = '#fafafa'
                    e.target.style.boxShadow = 'none'
                    e.target.style.transform = 'translateY(0)'
                  }}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>
                  Stock
                  <span style={styles.required}>*</span>
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={form.stock || 0}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  required
                  min="0"
                  style={styles.input}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea'
                    e.target.style.backgroundColor = 'white'
                    e.target.style.boxShadow = '0 0 0 4px rgba(102, 126, 234, 0.15)'
                    e.target.style.transform = 'translateY(-2px)'
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e5e7eb'
                    e.target.style.backgroundColor = '#fafafa'
                    e.target.style.boxShadow = 'none'
                    e.target.style.transform = 'translateY(0)'
                  }}
                />
              </div>

              <div style={styles.fileUploadSection}>
                <label style={styles.uploadLabel}>Product Image</label>
                <p style={styles.uploadInfo}>
                  {currentImage ? 
                    "Upload a new image or leave empty to keep the current one." :
                    "Upload an image for this product."
                  }
                  Supports JPG, PNG, GIF up to 10MB.
                </p>
                
                <div
                  style={{
                    ...styles.uploadArea,
                    ...(isDragging ? styles.uploadAreaDragging : {})
                  }}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById("fileInput").click()}
                  onMouseOver={(e) => {
                    if (!isDragging) {
                      e.currentTarget.style.borderColor = '#667eea'
                      e.currentTarget.style.backgroundColor = '#f0f4ff'
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isDragging) {
                      e.currentTarget.style.borderColor = '#cbd5e1'
                      e.currentTarget.style.backgroundColor = '#f8fafc'
                    }
                  }}
                >
                  <div style={{
                    ...styles.uploadIcon,
                    ...(isDragging ? styles.uploadIconActive : {})
                  }}>
                    📁
                  </div>
                  <p style={styles.uploadText}>
                    {isDragging ? "Drop image here" : "Drag & drop or click to upload"}
                  </p>
                  <p style={styles.uploadSubtext}>
                    For best results, use images with a 1:1 aspect ratio
                  </p>
                  <input
                    id="fileInput"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={styles.fileInput}
                  />
                </div>

                {(preview || currentImage) && (
                  <div style={styles.previewSection}>
                    <div style={styles.previewTitle}>
                      <span>👁️</span> {file ? "New Image Preview" : "Current Image"}
                    </div>
                    <div style={styles.previewContent}>
                      <img
                        src={preview || currentImage}
                        alt="Preview"
                        style={styles.previewImage}
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'block'
                        }}
                      />
                      <div style={{display: 'none', color: '#999', fontSize: '14px'}}>
                        Image failed to load
                      </div>
                      <div style={styles.fileInfo}>
                        <div style={styles.fileName}>
                          <span>📄</span>
                          {file ? file.name : 'Current product image'}
                        </div>
                        {file && (
                          <div style={styles.fileDetails}>
                            Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                          </div>
                        )}
                        <button
                          type="button"
                          style={styles.removeButton}
                          onClick={() => { 
                            setFile(null)
                            setPreview(currentImage)
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = '#fecaca'
                            e.currentTarget.style.transform = 'translateY(-2px)'
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = '#fee2e2'
                            e.currentTarget.style.transform = 'translateY(0)'
                          }}
                        >
                          <span>🗑️</span> Remove New Image
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div style={styles.formActions}>
              <button
                type="button"
                style={styles.cancelButton}
                onClick={() => router.push("/dashboard/admin")}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#f1f5f9'
                  e.currentTarget.style.borderColor = '#cbd5e1'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'white'
                  e.currentTarget.style.borderColor = '#e2e8f0'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                style={{
                  ...styles.submitButton,
                  ...(saving ? styles.submitButtonDisabled : {})
                }}
                onMouseOver={(e) => {
                  if (!saving) {
                    e.currentTarget.style.transform = 'translateY(-3px)'
                    e.currentTarget.style.boxShadow = '0 15px 35px rgba(102, 126, 234, 0.4)'
                  }
                }}
                onMouseOut={(e) => {
                  if (!saving) {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }
                }}
              >
                {saving ? (
                  <>
                    <span style={{fontSize: '20px', animation: 'spin 1s linear infinite'}}>🔄</span>
                    Updating...
                  </>
                ) : (
                  'Update Product'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}