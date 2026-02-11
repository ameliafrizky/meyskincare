import { useState } from "react"
import { useRouter } from "next/router"
import Link from "next/link"

export default function Register() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    // Validasi
    if (!name || !email || !password || !confirmPassword) {
      setError("Harap lengkapi semua data")
      return
    }

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak cocok")
      return
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter")
      return
    }

    setLoading(true)

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || "Terjadi kesalahan")
      } else {
        setSuccess("Registrasi berhasil! Silakan login.")
        // Reset form
        setName("")
        setEmail("")
        setPassword("")
        setConfirmPassword("")
        
        // Redirect ke login setelah 2 detik
        setTimeout(() => {
          router.push("/auth/login")
        }, 2000)
      }
    } catch (err) {
      setError("Terjadi kesalahan jaringan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <form className="auth-card" onSubmit={submit}>
        <h1>Daftar Akun</h1>
        
        <div className="auth-subtitle">
          <p>Buat akun baru untuk mulai menggunakan aplikasi</p>
        </div>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        <div className="input-group">
          <input
            type="text"
            placeholder="Nama Lengkap"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="input-group">
          <input
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="input-group">
          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="input-group">
          <input
            type="password"
            placeholder="Konfirmasi Password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={loading}
          />
        </div>

        <button className="auth-btn" disabled={loading}>
          {loading ? "Loading..." : "Daftar"}
        </button>

        <div className="auth-footer">
          <p className="login-link">
            Sudah punya akun? <Link href="/auth/login">Login di sini</Link>
          </p>
        </div>
      </form>

      <style jsx>{`
        .auth-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #fff5f7 0%, #ffe4e9 100%);
          padding: 20px;
        }

        .auth-card {
          background: white;
          border-radius: 15px;
          padding: 2rem;
          width: 100%;
          max-width: 400px;
          box-shadow: 0 10px 30px rgba(255, 182, 193, 0.2);
          border: 2px solid #ffc0cb;
        }

        .auth-card h1 {
          color: #ff1493;
          text-align: center;
          margin-bottom: 0.5rem;
          font-size: 2rem;
        }

        .auth-subtitle {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .auth-subtitle p {
          color: #666;
          font-size: 0.9rem;
          margin: 0;
        }

        .auth-error {
          background: #ffebee;
          color: #c62828;
          padding: 0.8rem;
          border-radius: 8px;
          margin-bottom: 1rem;
          font-size: 0.9rem;
          text-align: center;
          border: 1px solid #ffcdd2;
        }

        .auth-success {
          background: #e8f5e9;
          color: #2e7d32;
          padding: 0.8rem;
          border-radius: 8px;
          margin-bottom: 1rem;
          font-size: 0.9rem;
          text-align: center;
          border: 1px solid #c8e6c9;
        }

        .input-group {
          margin-bottom: 1rem;
        }

        .input-group input {
          width: 100%;
          padding: 0.8rem;
          border: 2px solid #ffc0cb;
          border-radius: 10px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background: #fff;
        }

        .input-group input:focus {
          outline: none;
          border-color: #ff69b4;
          box-shadow: 0 0 0 3px rgba(255, 105, 180, 0.2);
        }

        .input-group input:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
        }

        .auth-btn {
          width: 100%;
          padding: 0.9rem;
          background: linear-gradient(135deg, #ff69b4, #ff1493);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 0.5rem;
        }

        .auth-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(255, 105, 180, 0.3);
        }

        .auth-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .auth-footer {
          margin-top: 1.5rem;
          text-align: center;
          padding-top: 1rem;
          border-top: 1px solid #eee;
        }

        .login-link {
          color: #666;
          font-size: 0.9rem;
          margin: 0;
        }

        .login-link a {
          color: #ff1493;
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s ease;
        }

        .login-link a:hover {
          color: #ff69b4;
          text-decoration: underline;
        }

        @media (max-width: 480px) {
          .auth-card {
            padding: 1.5rem;
          }
          
          .auth-card h1 {
            font-size: 1.5rem;
          }
        }import prisma from "../../../lib/prisma"
import bcrypt from "bcryptjs"

export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).end()

  const { name, email, password } = req.body

  if (!name || !email || !password)
    return res.status(400).json({ message: "Harap lengkapi semua data" })

  // Validasi email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email))
    return res.status(400).json({ message: "Format email tidak valid" })

  // Validasi panjang password
  if (password.length < 6)
    return res.status(400).json({ message: "Password minimal 6 karakter" })

  try {
    // Cek apakah email sudah terdaftar
    const exist = await prisma.user.findUnique({
      where: { email },
    })

    if (exist)
      return res.status(400).json({ message: "Email sudah terdaftar" })

    // Hash password
    const hashed = await bcrypt.hash(password, 10)

    // Buat user baru
    await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        role: "user", // Default role user
      },
    })

    return res.status(201).json({ 
      message: "Registrasi berhasil! Silakan login." 
    })
  } catch (error) {
    console.error("Register error:", error)
    return res.status(500).json({ 
      message: "Terjadi kesalahan server" 
    })
  }
}
      `}</style>
    </div>
  )
}