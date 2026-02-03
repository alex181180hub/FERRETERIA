'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import styles from './ReportsFilter.module.css'
import { Filter } from 'lucide-react'

export default function ReportsFilter() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const now = new Date()
    // Defaults: Start of current month to today
    const defaultStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
    const defaultEnd = now.toISOString().split('T')[0]

    const [startDate, setStartDate] = useState(searchParams.get('startDate') || defaultStart)
    const [endDate, setEndDate] = useState(searchParams.get('endDate') || defaultEnd)

    const handleFilter = () => {
        const params = new URLSearchParams(searchParams.toString())

        if (startDate) params.set('startDate', startDate)
        else params.delete('startDate')

        if (endDate) params.set('endDate', endDate)
        else params.delete('endDate')

        router.push(`?${params.toString()}`)
    }

    return (
        <div className={styles.container}>
            <div className={styles.group}>
                <label className={styles.label}>Fecha Inicio</label>
                <input
                    type="date"
                    className={styles.input}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                />
            </div>

            <div className={styles.group}>
                <label className={styles.label}>Fecha Fin</label>
                <input
                    type="date"
                    className={styles.input}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                />
            </div>

            <button onClick={handleFilter} className={styles.button}>
                <Filter size={18} style={{ marginRight: '0.5rem' }} />
                Filtrar Reportes
            </button>
        </div>
    )
}
