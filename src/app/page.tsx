import { prisma } from '@/lib/prisma'
import { DollarSign, Package, Users, AlertTriangle, ArrowUpRight, ArrowDownLeft, ShoppingBag } from 'lucide-react'
import styles from './page.module.css'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

export const dynamic = 'force-dynamic'

async function getMetrics() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

  const salesToday = await prisma.sale.aggregate({
    _sum: { total: true },
    where: { createdAt: { gte: today } }
  })

  const salesMonth = await prisma.sale.aggregate({
    _sum: { total: true },
    where: { createdAt: { gte: firstDayOfMonth } }
  })

  const lowStockCount = await prisma.product.count({
    where: { stock: { lte: prisma.product.fields.minStock } }
  })

  const activeSellers = await prisma.user.count({
    where: { role: 'SELLER' }
  })

  return {
    salesToday: salesToday._sum.total || 0,
    salesMonth: salesMonth._sum.total || 0,
    lowStockCount,
    activeSellers
  }
}

async function getRecentActivity() {
  const [sales, movements] = await Promise.all([
    prisma.sale.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { seller: true }
    }),
    prisma.inventoryMovement.findMany({
      take: 5,
      orderBy: { date: 'desc' },
      include: { product: true }
    })
  ])

  const activities = [
    ...sales.map(s => ({
      id: s.id,
      type: 'SALE' as const,
      date: s.createdAt,
      title: 'Nueva Venta',
      description: `Venta por $${s.total.toFixed(2)}`,
      user: s.seller.name
    })),
    ...movements.map(m => ({
      id: m.id,
      type: m.type as 'IN' | 'OUT' | 'ADJUSTMENT',
      date: m.date,
      title: m.type === 'IN' ? 'Entrada de Stock' : m.type === 'OUT' ? 'Salida de Stock' : 'Ajuste de Stock',
      description: `${m.quantity}x ${m.product.name}`,
      user: 'Sistema' // Movements don't always track user in this schema, simplified
    }))
  ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 10)

  return activities
}

export default async function Dashboard() {
  const metrics = await getMetrics()
  const activities = await getRecentActivity()

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Dashboard</h1>
        <p className={styles.subtitle}>Resumen general de la ferretería</p>
      </header>

      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.iconBlue}`}>
            <DollarSign size={24} />
          </div>
          <div className={styles.content}>
            <h3>Ventas del Día</h3>
            <p className={styles.value}>${metrics.salesToday.toFixed(2)}</p>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.iconGreen}`}>
            <DollarSign size={24} />
          </div>
          <div className={styles.content}>
            <h3>Ventas Mensuales</h3>
            <p className={styles.value}>${metrics.salesMonth.toFixed(2)}</p>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.iconRed}`}>
            <AlertTriangle size={24} />
          </div>
          <div className={styles.content}>
            <h3>Stock Bajo</h3>
            <p className={styles.value}>{metrics.lowStockCount} Productos</p>
          </div>
        </div>

        <div className={styles.card}>
          <div className={`${styles.icon} ${styles.iconPurple}`}>
            <Users size={24} />
          </div>
          <div className={styles.content}>
            <h3>Vendedores Activos</h3>
            <p className={styles.value}>{metrics.activeSellers}</p>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className={styles.recentSection}>
        <h2>Actividad Reciente</h2>
        {activities.length === 0 ? (
          <p className={styles.emptyState}>No hay actividad reciente para mostrar en este momento.</p>
        ) : (
          <div className={styles.activityList}>
            {activities.map(activity => (
              <div key={activity.id} className={styles.activityItem} style={{
                display: 'flex',
                alignItems: 'center',
                padding: '1rem',
                borderBottom: '1px solid #f1f5f9',
                gap: '1rem'
              }}>
                <div style={{
                  borderRadius: '50%',
                  padding: '8px',
                  backgroundColor: activity.type === 'SALE' ? '#dbeafe' : activity.type === 'IN' ? '#dcfce7' : '#fee2e2',
                  color: activity.type === 'SALE' ? '#2563eb' : activity.type === 'IN' ? '#16a34a' : '#dc2626',
                  display: 'flex'
                }}>
                  {activity.type === 'SALE' && <ShoppingBag size={20} />}
                  {activity.type === 'IN' && <ArrowDownLeft size={20} />}
                  {(activity.type === 'OUT' || activity.type === 'ADJUSTMENT') && <ArrowUpRight size={20} />}
                </div>

                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{activity.title}</h4>
                  <p style={{ margin: '2px 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                    {activity.description} - <span style={{ fontWeight: 500 }}>{activity.user}</span>
                  </p>
                </div>

                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  {formatDistanceToNow(activity.date, { addSuffix: true, locale: es })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
