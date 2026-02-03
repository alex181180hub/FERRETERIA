"use client"

import { useState } from 'react'
import { Plus } from 'lucide-react'
import UserForm from '@/components/UserForm'

export default function UsersList({ users }: { users: any[] }) {
    const [showModal, setShowModal] = useState(false)

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1 className="text-2xl font-bold" style={{ fontSize: '1.8rem', margin: 0 }}>Vendedores y Usuarios</h1>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={20} />
                    Nuevo Usuario
                </button>
            </div>

            {showModal && <UserForm onSuccess={() => setShowModal(false)} />}

            <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {users.map((user: any) => {
                    const totalSalesValue = user.sales.reduce((acc: number, curr: any) => acc + curr.total, 0)

                    return (
                        <div key={user.id} className="card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                                <div style={{
                                    width: '50px',
                                    height: '50px',
                                    borderRadius: '50%',
                                    background: '#e2e8f0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem',
                                    fontWeight: 'bold',
                                    color: '#64748b'
                                }}>
                                    {user.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{user.name}</h3>
                                    <span style={{
                                        fontSize: '0.85rem',
                                        color: user.role === 'ADMIN' ? '#8b5cf6' : '#64748b',
                                        fontWeight: 500,
                                        background: user.role === 'ADMIN' ? '#f5f3ff' : '#f1f5f9',
                                        padding: '2px 8px',
                                        borderRadius: '12px'
                                    }}>
                                        {user.role}
                                    </span>
                                </div>
                            </div>

                            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', marginTop: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span style={{ color: '#64748b' }}>Ventas Realizadas</span>
                                    <span style={{ fontWeight: 600 }}>{user._count.sales}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: '#64748b' }}>Total Generado</span>
                                    <span style={{ fontWeight: 600, color: '#10b981' }}>${totalSalesValue.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
