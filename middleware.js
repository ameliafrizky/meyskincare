import { getToken } from "next-auth/jwt"
import { NextResponse } from "next/server"

export async function middleware(req) {
  const { pathname } = req.nextUrl

  // ✅ JANGAN PERNAH SENTUH API & STATIC FILE
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next()
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  })

  // 🔒 BELUM LOGIN → redirect ke halaman unauthorized dengan pesan
  if (!token && pathname.startsWith("/dashboard")) {
    const unauthorizedUrl = new URL("/unauthorized", req.url)
    // Tambahkan query parameter untuk pesan
    unauthorizedUrl.searchParams.set("message", "Anda harus login terlebih dahulu untuk mengakses dashboard")
    unauthorizedUrl.searchParams.set("redirectTo", pathname)
    return NextResponse.redirect(unauthorizedUrl)
  }

  // 🚫 ROLE SALAH → forbidden
  if (token) {
    if (token.role === "admin" && pathname.startsWith("/dashboard/user")) {
      return NextResponse.redirect(new URL("/forbidden", req.url))
    }

    if (token.role === "user" && pathname.startsWith("/dashboard/admin")) {
      return NextResponse.redirect(new URL("/forbidden", req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}