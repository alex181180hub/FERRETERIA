"use client"

import { useState } from 'react'
import { Edit, Trash2, Search, Plus, AlertTriangle } from 'lucide-react'
import styles from './ProductsTable.module.css'

type Product = {
    id: string
    code: string
    name: string
    category: string
    price: number
    cost: number
    stock: number
    minStock: number
}

import ProductForm from './ProductForm'

export default function ProductsTable({ initialProducts }: { initialProducts: Product[] }) {
    const [searchTerm, setSearchTerm] = useState('')
    const [showModal, setShowModal] = useState(false)

    const categories = Array.from(new Set(initialProducts.map(p => p.category))).sort()

    const filteredProducts = initialProducts.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className={styles.container}>
            {showModal && <ProductForm existingCategories={categories} onSuccess={() => setShowModal(false)} />}

            <div className={styles.header}>
                <div className={styles.searchBox}>
                    <Search size={20} className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Buscar productos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={styles.searchInput}
                    />
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={20} />
                    Nuevo Producto
                </button>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Producto</th>
                            <th>Categoría</th>
                            <th>Precio Venta</th>
                            <th>Costo</th>
                            <th>Stock</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map((product) => (
                            <tr key={product.id}>
                                <td className={styles.code}>{product.code}</td>
                                <td className={styles.name}>{product.name}</td>
                                <td>
                                    <span className={styles.badge}>{product.category}</span>
                                </td>
                                <td className={styles.price}>${product.price.toFixed(2)}</td>
                                <td className={styles.cost}>${product.cost.toFixed(2)}</td>
                                <td className={product.stock <= product.minStock ? styles.lowStock : ''}>
                                    {product.stock}
                                </td>
                                <td>
                                    {product.stock <= product.minStock ? (
                                        <span className={`${styles.statusBadge} ${styles.statusDanger}`}>
                                            <AlertTriangle size={14} /> Stock Bajo
                                        </span>
                                    ) : (
                                        <span className={`${styles.statusBadge} ${styles.statusSuccess}`}>
                                            Disponible
                                        </span>
                                    )}
                                </td>
                                <td>
                                    <div className={styles.actions}>
                                        <button className={styles.actionBtn} title="Editar">
                                            <Edit size={18} />
                                        </button>
                                        <button className={`${styles.actionBtn} ${styles.deleteBtn}`} title="Eliminar">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredProducts.length === 0 && (
                    <div className={styles.empty}>No se encontraron productos</div>
                )}
            </div>
        </div>
    )
}
