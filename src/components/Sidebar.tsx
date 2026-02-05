"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    Users,
    BarChart3,
    Settings,
    LogOut,
    UserCircle,
    Truck
} from 'lucide-react'
import styles from './Sidebar.module.css'
import { useEffect, useState } from 'react'

const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/', roles: ['ADMIN', 'SELLER'] },
    { name: 'Ventas (POS)', icon: ShoppingCart, href: '/sales', roles: ['ADMIN', 'SELLER'] },
    { name: 'Productos', icon: Package, href: '/products', roles: ['ADMIN'] },
    { name: 'Compras', icon: ShoppingCart, href: '/purchases', roles: ['ADMIN'] },
    { name: 'Proveedores', icon: Users, href: '/suppliers', roles: ['ADMIN'] },
    { name: 'Inventario', icon: Truck, href: '/inventory', roles: ['ADMIN'] },
    { name: 'Clientes', icon: Users, href: '/customers', roles: ['ADMIN'] },
    { name: 'Reportes', icon: BarChart3, href: '/reports', roles: ['ADMIN'] },
    { name: 'Vendedores', icon: UserCircle, href: '/users', roles: ['ADMIN'] },
]

export default function Sidebar() {
    const pathname = usePathname()
    // Simple fake auth state for demo. 
    // In real app, this comes from cookie/session context
    const [role, setRole] = useState('ADMIN')

    const toggleRole = () => {
        setRole(prev => prev === 'ADMIN' ? 'SELLER' : 'ADMIN')
    }

    return (
        <aside className={styles.sidebar}>
            <div className={styles.logo}>
                <h2>Ferre<span>Tech</span></h2>
            </div>

            <div style={{ padding: '0 1.5rem', marginBottom: '1rem' }}>
                <small style={{ color: '#94a3b8', display: 'block', marginBottom: '0.5rem' }}>DEBUG: Rol Actual</small>
                <button
                    onClick={toggleRole}
                    style={{
                        background: role === 'ADMIN' ? '#8b5cf6' : '#3b82f6',
                        color: 'white',
                        padding: '0.3rem 0.8rem',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        border: 'none',
                        cursor: 'pointer',
                        width: '100%'
                    }}
                >
                    {role === 'ADMIN' ? 'Modo: Administrador' : 'Modo: Vendedor'}
                </button>
            </div>

            <nav className={styles.nav}>
                {menuItems
                    .filter(item => item.roles.includes(role))
                    .map((item) => {
                        const Icon = item.icon
                        const isActive = pathname === item.href

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`${styles.link} ${isActive ? styles.active : ''}`}
                            >
                                <Icon size={20} />
                                <span>{item.name}</span>
                            </Link>
                        )
                    })}
            </nav>

            <div className={styles.footer}>
                <button
                    className={styles.logoutBtn}
                    onClick={() => {
                        localStorage.clear()
                        sessionStorage.clear()
                        window.location.href = '/'
                    }}
                    type="button"
                >
                    <LogOut size={18} />
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </aside>
    )
}
