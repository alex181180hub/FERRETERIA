"use client"

import { useState } from 'react'
import { createUser } from '@/app/actions'
import styles from './ProductForm.module.css' // Reusing styles

export default function UserForm({ onSuccess }: { onSuccess: () => void }) {
    const [error, setError] = useState('')

    async function handleSubmit(formData: FormData) {
        const res = await createUser(formData)
        if (res.success) {
            onSuccess()
        } else {
            setError(res.error || 'Error desconocido')
        }
    }

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <h2>Nuevo Usuario / Vendedor</h2>
                {error && <p className={styles.error}>{error}</p>}
                <form action={handleSubmit} className={styles.form}>
                    <div className={styles.field}>
                        <label>Nombre Completo</label>
                        <input name="name" required placeholder="Nombre Apellido" />
                    </div>

                    <div className={styles.field}>
                        <label>Email</label>
                        <input name="email" type="email" required placeholder="usuario@ferreteria.com" />
                    </div>

                    <div className={styles.field}>
                        <label>Contraseña</label>
                        <input name="password" type="password" required />
                    </div>

                    <div className={styles.field}>
                        <label>Rol</label>
                        <select name="role">
                            <option value="SELLER">Vendedor</option>
                            <option value="ADMIN">Administrador</option>
                        </select>
                    </div>

                    <div className={styles.actions}>
                        <button type="button" onClick={onSuccess} className="btn btn-secondary">Cancelar</button>
                        <button type="submit" className="btn btn-primary">Crear Usuario</button>
                    </div>
                </form>
            </div>
        </div>
    )
}
