import type { Metadata } from 'next'
import { Space_Grotesk } from 'next/font/google'
import './globals.css'

const font = Space_Grotesk({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: "MGX Campus — Africa's Premier Innovation Ecosystem",
  description:
    "MGX Campus is Africa's premier ecosystem for AI, Robotics, Automation, Cybersecurity, Smart Systems, Research and Entrepreneurship — rooted in Enugu, Nigeria.",
  keywords: [
    'MGX Campus', 'Africa innovation', 'Enugu tech hub',
    'AI Africa', 'Robotics Nigeria', 'Cybersecurity hub',
  ],
  openGraph: {
    title: 'MGX Campus',
    description: "Africa's Premier Innovation Ecosystem",
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${font.variable} h-full antialiased`}>
      <body className="min-h-full bg-mgx-black text-text-primary overflow-x-hidden">
        {children}
      </body>
    </html>
  )
}
