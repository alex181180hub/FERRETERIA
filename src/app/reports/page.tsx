import { prisma } from '@/lib/prisma'
import ReportsCharts from '@/components/ReportsCharts'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export const dynamic = 'force-dynamic'

export default async function ReportsPage() {
    // Aggregate sales by date (simplified/naive approach for demo)
    // In a real SQL query this would be a GROUP BY date(createdAt)
    // Aggregate sales by date
    // Aggregate sales and purchases by date
    // We fetch all of them. In a real app we might filter by date range.
    const [sales, purchases] = await Promise.all([
        prisma.sale.findMany({
            orderBy: { createdAt: 'asc' },
        }),
        prisma.purchase.findMany({
            orderBy: { createdAt: 'asc' },
        })
    ])

    if (sales.length === 0 && purchases.length === 0) {
        return (
            <div>
                <h1 className="text-2xl font-bold mb-4" style={{ marginBottom: '1.5rem', fontSize: '1.8rem' }}>Reportes y Métricas</h1>
                <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                    <p>No hay datos de transacciones (ventas o compras) registrados.</p>
                </div>
            </div>
        )
    }

    // Group by date manually
    const financialMap = new Map<string, { sales: number, purchases: number }>()

    // Helper to add data
    const addData = (date: Date, amount: number, type: 'sales' | 'purchases') => {
        const dateStr = format(date, 'dd MMM', { locale: es })
        const current = financialMap.get(dateStr) || { sales: 0, purchases: 0 }
        if (type === 'sales') {
            current.sales += amount
        } else {
            current.purchases += amount
        }
        financialMap.set(dateStr, current)
    }

    sales.forEach(s => addData(s.createdAt, s.total, 'sales'))
    purchases.forEach(p => addData(p.createdAt, p.total, 'purchases'))

    // Convert map to array and sort by date might be tricky with "dd MMM" format if months are different years,
    // but for this demo assuming relatively recent data or consistent year. 
    // Ideally we'd sort by the actual timestamp but the Map key is string.
    // For proper sorting we should probably use ISO string as key then format later, but let's trust the insertion order or Map iteration?
    // Map insertion order is preserved. If we process sorted arrays (sales/purchases), the keys *might* be roughly in order if we interleave, BUT they are separate arrays.
    // A better approach is to collect all dates, sort them, then build the array.

    // Quick fix: Since we rely on just display, standard iteration might be "okay" if keys were inserted in order. 
    // But since we iterate sales then purchases, purchases might be added later even if earlier date.
    // Let's sort the result array by parsing the date or just allow rough sorting. 
    // Actually, let's just sort the final array based on a known year (current year) for the "dd MMM".
    // Or simpler: iterate sales and purchases, add to a map where key is YYYY-MM-DD for sorting, then format display.

    const sortedMap = new Map<string, { sales: number, purchases: number }>()
    const allItems = [
        ...sales.map(s => ({ date: s.createdAt, amount: s.total, type: 'sales' as const })),
        ...purchases.map(p => ({ date: p.createdAt, amount: p.total, type: 'purchases' as const }))
    ].sort((a, b) => a.date.getTime() - b.date.getTime())

    allItems.forEach(item => {
        const dateStr = format(item.date, 'dd MMM', { locale: es })
        // Note: grouped by displayed string (day/month).
        const current = sortedMap.get(dateStr) || { sales: 0, purchases: 0 }
        if (item.type === 'sales') current.sales += item.amount
        else current.purchases += item.amount
        sortedMap.set(dateStr, current)
    })

    const financialData = Array.from(sortedMap.entries()).map(([date, data]) => ({
        date,
        sales: data.sales,
        purchases: data.purchases
    }))

    // Top products
    const topProductsRaw = await prisma.saleItem.groupBy({
        by: ['productId'],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5
    })

    const products = await prisma.product.findMany({
        where: { id: { in: topProductsRaw.map(p => p.productId) } }
    })

    const topProducts = topProductsRaw.map(item => {
        const product = products.find(p => p.id === item.productId)
        return {
            name: product?.name || 'Desconocido',
            quantity: item._sum.quantity || 0
        }
    })

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4" style={{ marginBottom: '1.5rem', fontSize: '1.8rem' }}>Reportes y Métricas</h1>
            <ReportsCharts financialData={financialData} topProducts={topProducts} />
        </div>
    )
}
