"use client"

import { useState, useMemo } from 'react'
import { Search, ShoppingCart, Trash2, Plus, Minus } from 'lucide-react'
import styles from './SalesInterface.module.css'

type Product = {
    id: string
    code: string
    name: string
    price: number
    stock: number
    category: string
}

type Customer = {
    id: string
    name: string
    phone: string | null
}

type CartItem = Product & {
    quantity: number
}

export default function SalesInterface({ initialProducts, sellerId, customers }: {
    initialProducts: Product[],
    sellerId: string,
    customers: Customer[]
}) {
    const [searchTerm, setSearchTerm] = useState('')
    const [cart, setCart] = useState<CartItem[]>([])
    const [isProcessing, setIsProcessing] = useState(false)
    const [selectedCustomerId, setSelectedCustomerId] = useState('')

    const filteredProducts = useMemo(() => {
        return initialProducts.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.code.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [initialProducts, searchTerm])

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id)
            if (existing) {
                return prev.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
            }
            return [...prev, { ...product, quantity: 1 }]
        })
    }

    const removeFromCart = (id: string) => {
        setCart(prev => prev.filter(item => item.id !== id))
    }

    const updateQuantity = (id: string, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.quantity + delta)
                return { ...item, quantity: newQty }
            }
            return item
        }))
    }

    const handleCheckout = async () => {
        if (cart.length === 0) return
        setIsProcessing(true)

        try {
            // Hardcoded seller ID for demo purposes (The one from seed)
            // In a real app we would get this from the session
            // We'll fetch the first seller found or just use a placeholder
            // For now, let's assume the user is logged in. 
            // We will pass a dummy ID or handle it on server if we had auth context.
            // But action asks for ID. Let's assume we pass the first seller ID we find or just a fixed one if we knew it.
            // Better: let's fetch sellers in page.tsx and pass currentSellerId as prop.
            // For now, I'll rely on the prop I'll add.

            const { processSale } = await import('@/app/actions')
            const result = await processSale(cart, sellerId, selectedCustomerId || undefined)

            if (result.success) {
                alert('Venta realizada con éxito')
                setCart([])
            } else {
                alert('Error: ' + result.error)
            }
        } catch (e) {
            alert('Error inesperado')
        } finally {
            setIsProcessing(false)
        }
    }

    // Correction: We need a real seller ID. 
    // I will modify the parent component to pass a sellerId.

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

    return (
        <div className={styles.container}>
            <div className={styles.productsSection}>
                <div className={styles.searchBar}>
                    <Search size={20} className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Buscar por nombre o código..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className={styles.productList}>
                    {filteredProducts.map(product => (
                        <div key={product.id} className={styles.productCard} onClick={() => addToCart(product)}>
                            <div className={styles.productInfo}>
                                <span className={styles.productCode}>{product.code}</span>
                                <h4>{product.name}</h4>
                                <p className={styles.productStock}>Stock: {product.stock}</p>
                            </div>
                            <div className={styles.productPrice}>
                                ${product.price.toFixed(2)}
                            </div>
                        </div>
                    ))}
                    {filteredProducts.length === 0 && (
                        <div className={styles.noResults}>No se encontraron productos</div>
                    )}
                </div>
            </div>

            <div className={styles.cartSection}>
                <div className={styles.cartHeader}>
                    <h3>Módulo de Venta</h3>
                    <div style={{ marginBottom: '1rem' }}>
                        <select
                            className="input"
                            style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem' }}
                            value={selectedCustomerId}
                            onChange={(e) => setSelectedCustomerId(e.target.value)}
                        >
                            <option value="">-- Cliente (Opcional) --</option>
                            {customers.map(c => (
                                <option key={c.id} value={c.id}>
                                    {c.name} {c.phone ? `(${c.phone})` : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                    <span className={styles.cartCount}>{cart.length} Ítems</span>
                </div>

                <div className={styles.cartItems}>
                    {cart.length === 0 ? (
                        <div className={styles.emptyCart}>
                            <ShoppingCart size={48} />
                            <p>El carrito está vacío</p>
                            <small>Seleccione productos para comenzar una venta</small>
                        </div>
                    ) : (
                        cart.map(item => (
                            <div key={item.id} className={styles.cartItem}>
                                <div className={styles.itemInfo}>
                                    <h4>{item.name}</h4>
                                    <span>${item.price.toFixed(2)} c/u</span>
                                </div>
                                <div className={styles.itemControls}>
                                    <button onClick={() => updateQuantity(item.id, -1)}><Minus size={16} /></button>
                                    <span>{item.quantity}</span>
                                    <button onClick={() => updateQuantity(item.id, 1)}><Plus size={16} /></button>
                                </div>
                                <div className={styles.itemTotal}>
                                    ${(item.price * item.quantity).toFixed(2)}
                                </div>
                                <button className={styles.removeBtn} onClick={() => removeFromCart(item.id)}>
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                <div className={styles.cartFooter}>
                    <div className={styles.totalRow}>
                        <span>Total a Pagar</span>
                        <span className={styles.totalAmount}>${total.toFixed(2)}</span>
                    </div>
                    <button
                        className={`${styles.checkoutBtn} btn btn-primary`}
                        disabled={cart.length === 0 || isProcessing}
                        onClick={handleCheckout}
                    >
                        {isProcessing ? 'Procesando...' : 'Completar Venta'}
                    </button>
                </div>
            </div>
        </div>
    )
}
