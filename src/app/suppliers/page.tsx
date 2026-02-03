import { prisma } from '@/lib/prisma'
import SuppliersList from '@/components/SuppliersList'

export const dynamic = 'force-dynamic'

export default async function SuppliersPage() {
    const suppliers = await prisma.supplier.findMany({
        orderBy: { name: 'asc' },
        include: {
            _count: {
                select: { purchases: true }
            }
        }
    })

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4" style={{ marginBottom: '1.5rem', fontSize: '1.8rem' }}>Proveedores</h1>
            <SuppliersList initialSuppliers={suppliers} />
        </div>
    )
}
