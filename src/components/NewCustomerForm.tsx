"use client"

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function NewCustomerForm() {
    const [isOpen, setIsOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const router = useRouter()

    async function handleSubmit(formData: FormData) {
        setIsSubmitting(true)
        try {
            const { createCustomer } = await import('@/app/actions')
            const result = await createCustomer(formData)
            if (result.success) {
                setIsOpen(false)
                router.refresh()
                // Optional: Show success message or toast
            } else {
                alert(result.error)
            }
        } catch (e) {
            alert('Error al crear cliente')
        } finally {
            setIsSubmitting(false)
        }
    }

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="btn btn-primary"
                style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
                <Plus size={20} />
                Nuevo Cliente
            </button>
        )
    }

    return (
        <div style={{
            marginBottom: '2rem',
            padding: '1.5rem',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            backgroundColor: 'var(--card-bg, white)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0 }}>Registrar Nuevo Cliente</h3>
                <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                    <X size={20} />
                </button>
            </div>

            <form action={handleSubmit} style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Nombre Completo *</label>
                    <input name="name" type="text" required className="input" style={{ width: '100%', padding: '0.5rem' }} />
                </div>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Email</label>
                    <input name="email" type="email" className="input" style={{ width: '100%', padding: '0.5rem' }} />
                </div>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Teléfono</label>
                    <input name="phone" type="tel" className="input" style={{ width: '100%', padding: '0.5rem' }} />
                </div>
                <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                    <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="btn btn-secondary"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn btn-primary"
                    >
                        {isSubmitting ? 'Guardando...' : 'Guardar Cliente'}
                    </button>
                </div>
            </form>
        </div>
    )
}
