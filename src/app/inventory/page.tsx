import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'

export default async function InventoryPage() {
    const movements = await prisma.inventoryMovement.findMany({
        take: 50,
        orderBy: { date: 'desc' },
        include: {
            product: true
        }
    })

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4" style={{ marginBottom: '1.5rem', fontSize: '1.8rem' }}>Control de Inventario</h1>

            <div className="card"> {/* Assuming card class is global */}
                <h3 style={{ marginBottom: '1rem' }}>Movimientos Recientes</h3>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Producto</th>
                                <th>Tipo</th>
                                <th>Cantidad</th>
                                <th>Motivo</th>
                            </tr>
                        </thead>
                        <tbody>
                            {movements.map((mov) => (
                                <tr key={mov.id}>
                                    <td>{format(mov.date, 'dd/MM/yyyy HH:mm')}</td>
                                    <td>{mov.product.name}</td>
                                    <td>
                                        <span style={{
                                            padding: '4px 8px',
                                            borderRadius: '4px',
                                            background: mov.type === 'IN' ? '#ecfdf5' : '#fef2f2',
                                            color: mov.type === 'IN' ? '#10b981' : '#ef4444',
                                            fontWeight: 600,
                                            fontSize: '0.8rem'
                                        }}>
                                            {mov.type === 'IN' ? 'ENTRADA' : 'SALIDA'}
                                        </span>
                                    </td>
                                    <td style={{ fontWeight: 'bold' }}>
                                        {mov.type === 'OUT' ? '-' : '+'}{mov.quantity}
                                    </td>
                                    <td>{mov.reason || '-'}</td>
                                </tr>
                            ))}
                            {movements.length === 0 && (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>No hay movimientos registrados</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
