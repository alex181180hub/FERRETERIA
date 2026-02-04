import { prisma } from '@/lib/prisma'
import ReportsCharts from '@/components/ReportsCharts'
import ReportsFilter from '@/components/ReportsFilter'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { TrendingUp, TrendingDown, DollarSign, Calendar } from 'lucide-react'

export const dynamic = 'force-dynamic'

type ReportsPageProps = {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(amount)
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
    const params = await searchParams
    const now = new Date()
    // Defaults matching the client component
    const defaultStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
    const defaultEnd = now.toISOString().split('T')[0]

    const startDate = (params.startDate as string) || defaultStart
    const endDate = (params.endDate as string) || defaultEnd

    // Create date objects for Prisma query
    const start = new Date(`${startDate}T00:00:00.000Z`)
    const end = new Date(`${endDate}T23:59:59.999Z`)

    const dateFilter = {
        createdAt: {
            gte: start,
            lte: end
        }
    }

    const [sales, purchases] = await Promise.all([
        prisma.sale.findMany({
            where: dateFilter,
            orderBy: { createdAt: 'desc' },
            include: {
                seller: true,
                items: {
                    include: {
                        product: true
                    }
                }
            }
        }),
        prisma.purchase.findMany({
            where: dateFilter,
            orderBy: { createdAt: 'desc' },
            include: {
                supplier: true
            }
        })
    ])

    // Calculate totals
    const totalSales = sales.reduce((sum, s) => sum + s.total, 0)
    const totalPurchases = purchases.reduce((sum, p) => sum + p.total, 0)
    const netBalance = totalSales - totalPurchases

    // Group by date
    const sortedMap = new Map<string, { sales: number, purchases: number }>()

    const loopDate = new Date(start)
    while (loopDate <= end) {
        const dateStr = format(loopDate, 'dd MMM', { locale: es })
        sortedMap.set(dateStr, { sales: 0, purchases: 0 })
        loopDate.setDate(loopDate.getDate() + 1)
    }

    const allItems = [
        ...sales.map(s => ({ date: s.createdAt, amount: s.total, type: 'sales' as const })),
        ...purchases.map(p => ({ date: p.createdAt, amount: p.total, type: 'purchases' as const }))
    ]

    allItems.forEach(item => {
        const dateStr = format(item.date, 'dd MMM', { locale: es })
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

    // Top products (also filtered by date)
    const topProductsRaw = await prisma.saleItem.groupBy({
        by: ['productId'],
        _sum: { quantity: true },
        where: {
            sale: dateFilter
        },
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
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Reportes y Métricas</h1>

            <ReportsFilter />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Ventas Totales</p>
                        <h3 className="text-2xl font-bold text-gray-800">{formatCurrency(totalSales)}</h3>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-full text-blue-600">
                        <TrendingUp size={24} />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Compras Totales</p>
                        <h3 className="text-2xl font-bold text-gray-800">{formatCurrency(totalPurchases)}</h3>
                    </div>
                    <div className="p-3 bg-red-50 rounded-full text-red-600">
                        <DollarSign size={24} />
                    </div>
                </div>

                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Balance Neto</p>
                        <h3 className={`text-2xl font-bold ${netBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {formatCurrency(netBalance)}
                        </h3>
                    </div>
                    <div className={`p-3 rounded-full ${netBalance >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                        {netBalance >= 0 ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
                    </div>
                </div>
            </div>

            {sales.length === 0 && purchases.length === 0 ? (
                <div className="card text-center p-8 bg-white rounded-lg border border-dashed border-gray-300">
                    <div className="inline-flex justify-center items-center w-12 h-12 bg-gray-50 rounded-full mb-4 text-gray-400">
                        <Calendar size={24} />
                    </div>
                    <p className="text-gray-500 text-lg">No hay datos de transacciones en el rango seleccionado.</p>
                </div>
            ) : (
                <>
                    <ReportsCharts financialData={financialData} topProducts={topProducts} />

                    {/* Detailed Table */}
                    <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="font-semibold text-gray-800">Detalle Diario</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3">Fecha</th>
                                        <th className="px-6 py-3 text-right">Ventas</th>
                                        <th className="px-6 py-3 text-right">Compras</th>
                                        <th className="px-6 py-3 text-right">Balance</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {financialData.map((row, index) => {
                                        const dailyBalance = row.sales - row.purchases
                                        return (
                                            <tr key={index} className="bg-white border-b hover:bg-gray-50">
                                                <td className="px-6 py-4 font-medium text-gray-900">{row.date}</td>
                                                <td className="px-6 py-4 text-right text-blue-600">{formatCurrency(row.sales)}</td>
                                                <td className="px-6 py-4 text-right text-red-600">{formatCurrency(row.purchases)}</td>
                                                <td className={`px-6 py-4 text-right font-semibold ${dailyBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                                    {formatCurrency(dailyBalance)}
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="font-semibold text-gray-800">Historial de Ventas</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3">Fecha y Hora</th>
                                        <th className="px-6 py-3">Vendedor</th>
                                        <th className="px-6 py-3">Productos</th>
                                        <th className="px-6 py-3 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sales.map((sale) => (
                                        <tr key={sale.id} className="bg-white border-b hover:bg-gray-50">
                                            <td className="px-6 py-4 text-gray-900">
                                                {format(sale.createdAt, 'dd MMM yyyy, HH:mm', { locale: es })}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {sale.seller?.name || 'Desconocido'}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {sale.items.length} ítems
                                                <span className="text-gray-400 text-xs ml-2">
                                                    ({sale.items.map(i => i.product.name).slice(0, 2).join(', ')}
                                                    {sale.items.length > 2 ? '...' : ''})
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right font-medium text-blue-600">
                                                {formatCurrency(sale.total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
