import type { Metadata } from "next"
import { JetBrains_Mono, Rajdhani } from "next/font/google"

import "./globals.css"
import { Toasts } from "@/components/ui/toaster"
import { Cyber } from "@/components/ui/cyber"

export const metadata: Metadata = {
  title: "MEKA // Make your own persona",
  description: "Make your own persona.",
}

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-rajdhani",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`antialiased ${rajdhani.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <Cyber
          data-crt=""
          className="min-h-dvh"
          style={
            {
              "--cy-font":
                'var(--font-rajdhani), "Rajdhani", system-ui, sans-serif',
              "--cy-mono":
                'var(--font-jetbrains-mono), "JetBrains Mono", ui-monospace, monospace',
            } as React.CSSProperties
          }
        >
          <Toasts />
          {children}
        </Cyber>
      </body>
    </html>
  )
}
