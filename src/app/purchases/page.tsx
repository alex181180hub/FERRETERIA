import { prisma } from '@/lib/prisma'
import PurchasesList from '@/components/PurchasesList'

export const dynamic = 'force-dynamic'

export default async function PurchasesPage() {
    const purchases = await prisma.purchase.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
            supplier: true,
            buyer: true,
            _count: {
                select: { items: true }
            }
        },
        take: 50
    })

    const suppliers = await prisma.supplier.findMany({
        orderBy: { name: 'asc' }
    })

    const products = await prisma.product.findMany({
        orderBy: { name: 'asc' }
    })

    // Serialize dates for client component
    const serializedPurchases = purchases.map(p => ({
        ...p,
        createdAt: p.createdAt.toISOString()
    }))

    const serializedProducts = products.map(p => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
    }))

    // Provide a default user ID for now (simulating logged in user)
    // In real app, get from session
    let currentUser = await prisma.user.findFirst({
        where: { role: 'ADMIN' }
    })

    if (!currentUser) {
        // Create a default admin if none exists so the app is usable
        try {
            currentUser = await prisma.user.create({
                data: {
                    name: 'Administrador Sistema',
                    email: 'admin@ferreteria.com',
                    password: '123', // Demo password
                    role: 'ADMIN'
                }
            })
        } catch (e) {
            // If creation fails (e.g. email collision but role wasn't found?), fallback to any user
            currentUser = await prisma.user.findFirst()
        }
    }

    // Fallback
    const buyerId = currentUser?.id || 'unknown'

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4" style={{ marginBottom: '1.5rem', fontSize: '1.8rem' }}>Compras a Proveedores</h1>
            <PurchasesList
                initialPurchases={serializedPurchases}
                suppliers={suppliers}
                products={serializedProducts}
                buyerId={buyerId}
            />
        </div>
    )
}
