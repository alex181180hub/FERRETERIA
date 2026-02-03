import { prisma } from '@/lib/prisma'
import SalesInterface from '@/components/SalesInterface'

export const dynamic = 'force-dynamic'

export default async function SalesPage() {
    const products = await prisma.product.findMany({
        orderBy: { name: 'asc' }
    })

    // We serialize dates/decimals if needed, but Prisma usually returns objects that can be passed to client components in Server Actions world, but strict serialization applies.
    // Decimal/Date might need conversion.
    // Prisma Decimal is not JSON serializable by default in Next.js props sometimes?
    // But here I defined price as Float in schema, so it's fine. CreatedAt is Date, might need toISOString if passing to client.

    const serializedProducts = products.map(p => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
    }))

    // Fetch a default seller for demo purposes
    let defaultSeller = await prisma.user.findFirst({
        where: { role: 'SELLER' }
    })

    if (!defaultSeller) {
        try {
            defaultSeller = await prisma.user.create({
                data: {
                    name: 'Vendedor Default',
                    email: 'vendedor@ferreteria.com',
                    password: '123',
                    role: 'SELLER'
                }
            })
        } catch (e) {
            // Fallback to admin if seller creation fails
            defaultSeller = await prisma.user.findFirst()
        }
    }

    // Fallback if still no user
    const sellerId = defaultSeller?.id || 'unknown'

    // Fetch customers sorted by name for the selector
    const customers = await prisma.customer.findMany({
        orderBy: { name: 'asc' },
        select: { id: true, name: true, phone: true }
    })

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4" style={{ marginBottom: '1.5rem', fontSize: '1.8rem' }}>Punto de Venta (POS)</h1>
            <SalesInterface
                initialProducts={serializedProducts}
                sellerId={sellerId}
                customers={customers}
            />
        </div>
    )
}
