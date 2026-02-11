import Link from "next/link"

export default function Unauthorized() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: '#ffe6f0' // pink soft
    }}>
      <div style={{
        padding: '40px',
        background: '#fff',
        borderRadius: '12px',
        textAlign: 'center',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ color: '#ff66a3', fontSize: '2rem' }}>Unauthorized</h1>
        <p>Kamu harus login dulu untuk masuk dashboard.</p>
        <Link href="/login">
          <button style={{
            marginTop: '20px',
            padding: '10px 20px',
            background: '#ff99c8', // tombol pink soft
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}>
            Login Sekarang
          </button>
        </Link>
      </div>
    </div>
  )
}
