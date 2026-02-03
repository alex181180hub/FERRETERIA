import { prisma } from '@/lib/prisma'
import NewCustomerForm from '@/components/NewCustomerForm'

export const dynamic = 'force-dynamic'

export default async function CustomersPage() {
    const customers = await prisma.customer.findMany({
        include: {
            _count: {
                select: { sales: true }
            },
            sales: {
                take: 1,
                orderBy: { createdAt: 'desc' },
                select: { createdAt: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4" style={{ marginBottom: '1.5rem', fontSize: '1.8rem' }}>Clientes</h1>

            <NewCustomerForm />

            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Email</th>
                                <th>Teléfono</th>
                                <th>Compras Totales</th>
                                <th>Última Compra</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.map((c) => (
                                <tr key={c.id}>
                                    <td style={{ fontWeight: 500 }}>{c.name}</td>
                                    <td>{c.email || '-'}</td>
                                    <td>{c.phone || '-'}</td>
                                    <td>{c._count.sales}</td>
                                    <td>
                                        {c.sales[0]
                                            ? new Date(c.sales[0].createdAt).toLocaleDateString()
                                            : '-'
                                        }
                                    </td>
                                    <td>
                                        <button className="btn btn-secondary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem' }}>
                                            Ver Historial
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {customers.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>No hay clientes registrados</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
