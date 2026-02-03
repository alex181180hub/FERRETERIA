"use client"

import { useState } from 'react'
import { createProduct } from '@/app/actions'
import styles from './ProductForm.module.css'

export default function ProductForm({ onSuccess, existingCategories }: { onSuccess: () => void, existingCategories?: string[] }) {
    const [error, setError] = useState('')

    async function handleSubmit(formData: FormData) {
        const res = await createProduct(formData)
        if (res.success) {
            onSuccess()
        } else {
            setError(res.error || 'Error desconocido')
        }
    }

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <h2>Nuevo Producto</h2>
                {error && <p className={styles.error}>{error}</p>}
                <form action={handleSubmit} className={styles.form}>
                    <div className={styles.grid}>
                        <div className={styles.field}>
                            <label>Código</label>
                            <input name="code" required placeholder="ej. PROD001" />
                        </div>
                        <div className={styles.field}>
                            <label>Nombre</label>
                            <input name="name" required placeholder="Nombre del producto" />
                        </div>
                    </div>

                    <div className={styles.field}>
                        <label>Categoría</label>
                        <input
                            name="category"
                            list="categories-list"
                            required
                            placeholder="Seleccionar o escribir nueva..."
                            autoComplete="off"
                        />
                        <datalist id="categories-list">
                            {existingCategories?.map(cat => (
                                <option key={cat} value={cat} />
                            ))}
                        </datalist>
                    </div>

                    <div className={styles.grid}>
                        <div className={styles.field}>
                            <label>Costo</label>
                            <input name="cost" type="number" step="0.01" required />
                        </div>
                        <div className={styles.field}>
                            <label>Precio Venta</label>
                            <input name="price" type="number" step="0.01" required />
                        </div>
                    </div>

                    <div className={styles.grid}>
                        <div className={styles.field}>
                            <label>Stock Inicial</label>
                            <input name="stock" type="number" required />
                        </div>
                        <div className={styles.field}>
                            <label>Stock Mínimo</label>
                            <input name="minStock" type="number" defaultValue="5" required />
                        </div>
                    </div>

                    <div className={styles.actions}>
                        <button type="button" onClick={onSuccess} className="btn btn-secondary">Cancelar</button>
                        <button type="submit" className="btn btn-primary">Guardar Producto</button>
                    </div>
                </form>
            </div>
        </div>
    )
}
