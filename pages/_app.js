import { SessionProvider } from "next-auth/react"
import "../styles/globals.css"
import "../styles/dashboard.css"
import "../styles/auth.css"

export default function App({ Component, pageProps }) {
  return (
    <SessionProvider session={pageProps.session}>
      <Component {...pageProps} />
    </SessionProvider>
  )
}
