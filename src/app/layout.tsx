import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Sidebar from '@/components/Sidebar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Ferretería Profesional',
  description: 'Sistema de Gestión Empresarial',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <div style={{ display: 'flex' }}>
          <Sidebar />
          <main style={{
            flex: 1,
            marginLeft: '260px',
            minHeight: '100vh',
            background: '#f8f9fa',
            padding: '2rem'
          }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
