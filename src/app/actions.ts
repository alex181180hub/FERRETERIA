"use server"

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

// --- Auth Actions ---

export async function login(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) return { success: false, error: 'Usuario no encontrado' }

    const cookieStore = await cookies()
    cookieStore.set('userId', user.id)
    cookieStore.set('userRole', user.role)

    redirect('/')
}

export async function logout() {
    const cookieStore = await cookies()
    cookieStore.delete('userId')
    cookieStore.delete('userRole')
    redirect('/login')
}

export async function getCurrentUser() {
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) return null

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, role: true, email: true }
    })

    return user
}

// --- Product Actions ---

export async function createProduct(formData: FormData) {
    const name = formData.get('name') as string
    const code = formData.get('code') as string
    const category = formData.get('category') as string
    const price = parseFloat(formData.get('price') as string)
    const cost = parseFloat(formData.get('cost') as string)
    const stock = parseInt(formData.get('stock') as string)
    const minStock = parseInt(formData.get('minStock') as string)

    try {
        await prisma.product.create({
            data: {
                name,
                code,
                category,
                price,
                cost,
                stock,
                minStock
            }
        })
        revalidatePath('/products')
        return { success: true }
    } catch (e) {
        return { success: false, error: 'Error al crear producto. El código debe ser único.' }
    }
}

// --- User Actions ---

export async function createUser(formData: FormData) {
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const role = formData.get('role') as string

    try {
        await prisma.user.create({
            data: {
                name,
                email,
                password, // In a real app, hash this!
                role
            }
        })
        revalidatePath('/users')
        return { success: true }
    } catch (e) {
        return { success: false, error: 'Error al crear usuario. El email ya existe.' }
    }
}

// --- Customer Actions ---

export async function createCustomer(formData: FormData) {
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const phone = formData.get('phone') as string

    try {
        await prisma.customer.create({
            data: {
                name,
                email: email || null,
                phone: phone || null
            }
        })
        revalidatePath('/customers')
        revalidatePath('/sales') // Refresh sales page as it might list customers
        return { success: true }
    } catch (e) {
        return { success: false, error: 'Error al crear cliente.' }
    }
}

// --- Sales Actions ---

export type CartItem = {
    id: string
    quantity: number
    price: number
}

export async function processSale(items: CartItem[], sellerId: string, customerId?: string) {
    try {
        const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)

        const result = await prisma.$transaction(async (tx) => {
            // 1. Create Sale
            const sale = await tx.sale.create({
                data: {
                    sellerId,
                    customerId, // Optional link to customer
                    total,
                    status: 'COMPLETED',
                    items: {
                        create: items.map(item => ({
                            productId: item.id,
                            quantity: item.quantity,
                            price: item.price,
                            subtotal: item.price * item.quantity
                        }))
                    }
                }
            })

            // 2. Update Stock and Create Inventory Movement
            for (const item of items) {
                await tx.product.update({
                    where: { id: item.id },
                    data: {
                        stock: { decrement: item.quantity }
                    }
                })

                await tx.inventoryMovement.create({
                    data: {
                        productId: item.id,
                        type: 'OUT',
                        quantity: item.quantity,
                        reason: `Venta #${sale.id.slice(0, 8)}`
                    }
                })
            }

            return sale
        })

        revalidatePath('/')
        revalidatePath('/sales')
        revalidatePath('/inventory')
        revalidatePath('/products')
        revalidatePath('/reports')
        revalidatePath('/customers')

        return { success: true, saleId: result.id }
    } catch (error) {
        console.error('Error processing sale:', error)
        return { success: false, error: 'Error al procesar la venta' }
    }
}



// --- Purchase Actions ---

export async function processPurchase(items: CartItem[], supplierId: string, buyerId: string) {
    try {
        const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)

        const result = await prisma.$transaction(async (tx) => {
            // 1. Create Purchase
            // @ts-ignore
            const purchase = await tx.purchase.create({
                data: {
                    supplierId,
                    buyerId,
                    total,
                    status: 'COMPLETED',
                    items: {
                        create: items.map(item => ({
                            productId: item.id,
                            quantity: item.quantity,
                            cost: item.price,
                            subtotal: item.price * item.quantity
                        }))
                    }
                }
            })

            // 2. Update Stock and Create Inventory Movement
            for (const item of items) {
                await tx.product.update({
                    where: { id: item.id },
                    data: {
                        stock: { increment: item.quantity },
                        cost: item.price // Update last cost
                    }
                })

                // @ts-ignore
                await tx.inventoryMovement.create({
                    data: {
                        productId: item.id,
                        type: 'IN',
                        quantity: item.quantity,
                        reason: `Compra #${purchase.id.slice(0, 8)}`
                    }
                })
            }

            return purchase
        })

        revalidatePath('/purchases')
        revalidatePath('/inventory')
        revalidatePath('/products')

        return { success: true, purchaseId: result.id }
    } catch (error) {
        console.error('Error processing purchase:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Error desconocido al procesar la compra' }
    }
}

export async function deletePurchase(purchaseId: string) {
    try {
        await prisma.$transaction(async (tx) => {
            // 1. Get purchase items to revert stock
            // @ts-ignore
            const purchase = await tx.purchase.findUnique({
                where: { id: purchaseId },
                include: { items: true }
            })

            if (!purchase) throw new Error('Compra no encontrada')

            // 2. Revert stock
            for (const item of purchase.items) {
                await tx.product.update({
                    where: { id: item.productId },
                    data: {
                        stock: { decrement: item.quantity }
                    }
                })

                // Log movement
                // @ts-ignore
                await tx.inventoryMovement.create({
                    data: {
                        productId: item.productId,
                        type: 'ADJUSTMENT',
                        quantity: -item.quantity,
                        reason: `Anulación Compra #${purchase.id.slice(0, 8)}`
                    }
                })
            }

            // 3. Delete Purchase (Cascade delete items usually, but explicit is safer or let DB handle it)
            // We need to delete items first if cascade isn't set, but Prisma usually handles text relations.
            // Let's delete items explicitly to be safe.
            // @ts-ignore
            await tx.purchaseItem.deleteMany({
                where: { purchaseId }
            })

            // @ts-ignore
            await tx.purchase.delete({
                where: { id: purchaseId }
            })
        })

        revalidatePath('/purchases')
        revalidatePath('/products')
        revalidatePath('/inventory')
        return { success: true }
    } catch (error) {
        console.error('Error deleting purchase:', error)
        return { success: false, error: error instanceof Error ? error.message : 'Error al eliminar compra' }
    }
}

// --- Supplier Actions ---

export async function createSupplier(formData: FormData) {
    const name = formData.get('name') as string
    const contact = formData.get('contact') as string
    const email = formData.get('email') as string
    const phone = formData.get('phone') as string
    const address = formData.get('address') as string

    try {
        await prisma.supplier.create({
            data: {
                name,
                contact,
                email,
                phone,
                address
            }
        })
        revalidatePath('/suppliers')
        revalidatePath('/purchases')
        return { success: true }
    } catch (e) {
        return { success: false, error: 'Error al crear proveedor.' }
    }
}
