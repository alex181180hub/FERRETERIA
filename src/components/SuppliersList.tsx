'use client'

import { useState } from 'react'
import { Plus, Search, Phone, Mail, MapPin, User, Save, X } from 'lucide-react'
import { createSupplier } from '@/app/actions'
import styles from './SuppliersList.module.css'

type Supplier = {
    id: string
    name: string
    contact: string | null
    email: string | null
    phone: string | null
    address: string | null
    _count?: {
        purchases: number
    }
}

export default function SuppliersList({ initialSuppliers }: { initialSuppliers: Supplier[] }) {
    const [suppliers, setSuppliers] = useState(initialSuppliers)
    const [searchTerm, setSearchTerm] = useState('')
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const filteredSuppliers = suppliers.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.contact?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    async function handleSubmit(formData: FormData) {
        setIsLoading(true)
        const result = await createSupplier(formData)
        setIsLoading(false)
        if (result.success) {
            setIsModalOpen(false)
            // Ideally we should reload data or optimistically update, 
            // but for now relying on Next.js revalidatePath from server action
            // which might strictly require router.refresh() 
            // but page reload will show it.
            window.location.reload()
        } else {
            alert(result.error)
        }
    }

    return (
        <div className={styles.container}>
            <div className={styles.controls}>
                <div className={styles.searchBox}>
                    <Search size={20} />
                    <input
                        type="text"
                        placeholder="Buscar proveedor..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className={styles.addButton} onClick={() => setIsModalOpen(true)}>
                    <Plus size={20} />
                    Nuevo Proveedor
                </button>
            </div>

            <div className={styles.grid}>
                {filteredSuppliers.map(supplier => (
                    <div key={supplier.id} className={styles.card}>
                        <div className={styles.cardHeader}>
                            <h3>{supplier.name}</h3>
                            <span className={styles.badge}>{supplier._count?.purchases || 0} compras</span>
                        </div>
                        <div className={styles.cardBody}>
                            {supplier.contact && (
                                <p><User size={16} /> {supplier.contact}</p>
                            )}
                            {supplier.email && (
                                <p><Mail size={16} /> {supplier.email}</p>
                            )}
                            {supplier.phone && (
                                <p><Phone size={16} /> {supplier.phone}</p>
                            )}
                            {supplier.address && (
                                <p><MapPin size={16} /> {supplier.address}</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <h2>Nuevo Proveedor</h2>
                            <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
                        </div>
                        <form action={handleSubmit} className={styles.form}>
                            <div className={styles.formGroup}>
                                <label>Nombre Empresa *</label>
                                <input name="name" required placeholder="Ej. Ferretería Industrial SA" />
                            </div>
                            <div className={styles.formGroup}>
                                <label>Persona de Contacto</label>
                                <input name="contact" placeholder="Ej. Juan Pérez" />
                            </div>
                            <div className={styles.row}>
                                <div className={styles.formGroup}>
                                    <label>Email</label>
                                    <input name="email" type="email" />
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Teléfono</label>
                                    <input name="phone" />
                                </div>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Dirección</label>
                                <input name="address" />
                            </div>
                            <div className={styles.formActions}>
                                <button type="button" onClick={() => setIsModalOpen(false)} className={styles.btnCancel}>Cancelar</button>
                                <button type="submit" disabled={isLoading} className={styles.btnSubmit}>
                                    {isLoading ? 'Guardando...' : 'Guardar Proveedor'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
