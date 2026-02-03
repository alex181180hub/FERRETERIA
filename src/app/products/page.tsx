import { prisma } from '@/lib/prisma'
import ProductsTable from '@/components/ProductsTable'

export const dynamic = 'force-dynamic'

export default async function ProductsPage() {
    const products = await prisma.product.findMany({
        orderBy: { name: 'asc' }
    })

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4" style={{ marginBottom: '1.5rem', fontSize: '1.8rem' }}>Gestión de Productos</h1>
            <ProductsTable initialProducts={products} />
        </div>
    )
}
