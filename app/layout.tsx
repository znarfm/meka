import type { Metadata } from "next"

import "./globals.css"
import { Toasts } from "@/components/ui/toaster"
import { Cyber } from "@/components/ui/cyber"

export const metadata: Metadata = {
  title: "MEKA // Make your own persona",
  description: "Make your own persona.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="antialiased">
      <body>
        <Cyber data-crt="" className="min-h-dvh">
          <Toasts />
          {children}
        </Cyber>
      </body>
    </html>
  )
}
