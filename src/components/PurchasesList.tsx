'use client'

import { useState } from 'react'
import { Plus, Search, Calendar, User, ShoppingBag, X, Trash } from 'lucide-react'
import { processPurchase, deletePurchase } from '@/app/actions'
import styles from './PurchasesList.module.css'
import { useRouter } from 'next/navigation'

type Purchase = {
    id: string
    createdAt: string
    total: number
    status: string
    supplier: { name: string }
    buyer: { name: string }
    _count: { items: number }
}

type Product = {
    id: string
    name: string
    code: string
    stock: number
    cost: number
    price: number
}

type Supplier = {
    id: string
    name: string
}

type CartItem = {
    id: string
    name: string
    quantity: number
    price: number // Cost in this context
}

export default function PurchasesList({
    initialPurchases,
    suppliers,
    products,
    buyerId
}: {
    initialPurchases: Purchase[],
    suppliers: Supplier[],
    products: Product[],
    buyerId: string
}) {
    const [purchases, setPurchases] = useState(initialPurchases)
    const [searchTerm, setSearchTerm] = useState('')
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter()

    // Form State
    const [selectedSupplier, setSelectedSupplier] = useState('')
    const [cart, setCart] = useState<CartItem[]>([])

    // Product Search within Modal
    const [productSearch, setProductSearch] = useState('')

    // Derived
    const filteredPurchases = purchases.filter(p =>
        p.supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        p.code.toLowerCase().includes(productSearch.toLowerCase())
    )

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

    const addToCart = (product: Product) => {
        const existing = cart.find(i => i.id === product.id)
        if (existing) {
            setCart(cart.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i))
        } else {
            setCart([...cart, { id: product.id, name: product.name, quantity: 1, price: product.cost }])
        }
    }

    const removeFromCart = (id: string) => {
        setCart(cart.filter(i => i.id !== id))
    }

    const updateQuantity = (id: string, qty: number) => {
        if (qty < 1) return
        setCart(cart.map(i => i.id === id ? { ...i, quantity: qty } : i))
    }

    const updateCost = (id: string, cost: number) => {
        if (cost < 0) return
        setCart(cart.map(i => i.id === id ? { ...i, price: cost } : i))
    }

    async function handleSave() {
        if (!selectedSupplier) return alert('Seleccione un proveedor')
        if (cart.length === 0) return alert('Agregue productos a la compra')

        setIsLoading(true)
        const result = await processPurchase(cart, selectedSupplier, buyerId)
        setIsLoading(false)

        if (result.success) {
            setIsModalOpen(false)
            setCart([])
            setSelectedSupplier('')
            router.refresh() // Refresh server data
            window.location.reload() // Hard reload to ensure table update if refresh lags
        } else {
            alert(result.error)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('¿Está seguro de eliminar esta compra? ESTA ACCIÓN REVERTIRÁ EL STOCK.')) return

        setIsLoading(true)
        const result = await deletePurchase(id)
        setIsLoading(false)

        if (result.success) {
            router.refresh()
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
                        placeholder="Buscar compra por ID o proveedor..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className={styles.addButton} onClick={() => setIsModalOpen(true)}>
                    <Plus size={20} />
                    Nueva Compra
                </button>
            </div>

            <div className={styles.list}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Proveedor</th>
                            <th>Comprador</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPurchases.map(purchase => (
                            <tr key={purchase.id}>
                                <td>{new Date(purchase.createdAt).toLocaleDateString()} {new Date(purchase.createdAt).toLocaleTimeString()}</td>
                                <td>{purchase.supplier.name}</td>
                                <td>{purchase.buyer.name}</td>
                                <td>{purchase._count.items}</td>
                                <td className={styles.money}>${purchase.total.toFixed(2)}</td>
                                <td><span className={styles.badge}>{purchase.status}</span></td>
                                <td>
                                    <button
                                        className={styles.btnDelete}
                                        onClick={() => handleDelete(purchase.id)}
                                        title="Eliminar y revertir stock"
                                    >
                                        <Trash size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <h2>Registrar Compra</h2>
                            <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
                        </div>

                        <div className={styles.modalBody}>
                            <div className={styles.leftPanel}>
                                <h3>Selección de Productos</h3>
                                <input
                                    className={styles.pSearch}
                                    placeholder="Buscar producto..."
                                    value={productSearch}
                                    onChange={e => setProductSearch(e.target.value)}
                                />
                                <div className={styles.productList}>
                                    {filteredProducts.slice(0, 10).map(p => (
                                        <div key={p.id} className={styles.productItem} onClick={() => addToCart(p)}>
                                            <span>{p.code} - {p.name}</span>
                                            <span className={styles.smallCost}>Costo: ${p.cost}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className={styles.rightPanel}>
                                <div className={styles.formGroup}>
                                    <label>Proveedor</label>
                                    <select
                                        value={selectedSupplier}
                                        onChange={e => setSelectedSupplier(e.target.value)}
                                        className={styles.select}
                                    >
                                        <option value="">-- Seleccionar --</option>
                                        {suppliers.map(s => (
                                            <option key={s.id} value={s.id}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.cartList}>
                                    {cart.map(item => (
                                        <div key={item.id} className={styles.cartItem}>
                                            <div className={styles.cartItemHeader}>
                                                <span className={styles.itemName}>{item.name}</span>
                                                <button onClick={() => removeFromCart(item.id)} className={styles.removeBtn}><Trash size={14} /></button>
                                            </div>
                                            <div className={styles.cartItemControls}>
                                                <div className={styles.controlGroup}>
                                                    <label>Cant.</label>
                                                    <input
                                                        type="number"
                                                        value={item.quantity}
                                                        onChange={e => updateQuantity(item.id, parseInt(e.target.value))}
                                                        min="1"
                                                    />
                                                </div>
                                                <div className={styles.controlGroup}>
                                                    <label>Costo U.</label>
                                                    <input
                                                        type="number"
                                                        value={item.price}
                                                        onChange={e => updateCost(item.id, parseFloat(e.target.value))}
                                                        min="0"
                                                        step="0.01"
                                                    />
                                                </div>
                                                <div className={styles.itemTotal}>
                                                    ${(item.quantity * item.price).toFixed(2)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {cart.length === 0 && <p className={styles.emptyCart}>No hay productos seleccionados</p>}
                                </div>

                                <div className={styles.totalSection}>
                                    <h3>Total: ${total.toFixed(2)}</h3>
                                    <button
                                        className={styles.btnSave}
                                        onClick={handleSave}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? 'Procesando...' : 'Confirmar Compra'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
