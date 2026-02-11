import { signIn, useSession } from "next-auth/react"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"
import Link from "next/link"

export default function Login() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (status === "authenticated") {
      session.user.role === "admin"
        ? router.replace("/dashboard/admin")
        : router.replace("/dashboard/user")
    }
  }, [session, status])

  const submit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    })

    setLoading(false)

    if (!res?.ok) setError("Email atau password salah")
  }

  return (
    <div className="auth-wrapper">
      <form className="auth-card" onSubmit={submit}>
        <h1>Login</h1>
        
        <div className="auth-subtitle">
          <p>Masuk ke akun Anda untuk melanjutkan</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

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

        <button className="auth-btn" disabled={loading}>
          {loading ? "Loading..." : "Login"}
        </button>

        <div className="auth-footer">
          <p className="register-link">
            Belum punya akun? <Link href="/auth/register">Daftar di sini</Link>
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

        .register-link {
          color: #666;
          font-size: 0.9rem;
          margin: 0;
        }

        .register-link a {
          color: #ff1493;
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s ease;
        }

        .register-link a:hover {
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
        }
      `}</style>
    </div>
  )
}