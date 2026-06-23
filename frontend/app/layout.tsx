import "./globals.css"
import { Inter } from "next/font/google"
import { ClerkProvider } from "@clerk/nextjs"

const inter = Inter({ subsets: ["latin"] })

export const metadata = {
  title: "DialysisAI",
  description: "Educational platform for Renal Dialysis Technology",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className} style={{ margin: 0, background: "#080c14" }}>
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  )
}

