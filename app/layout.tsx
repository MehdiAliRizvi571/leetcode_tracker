import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "LeetCode Tracker",
  description: "Track your NeetCode 150 journey with daily retention and accountability",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="dark">{children}</body>
    </html>
  )
}
