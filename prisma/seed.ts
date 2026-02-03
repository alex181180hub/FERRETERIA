import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    // Create Users
    const admin = await prisma.user.upsert({
        where: { email: 'admin@ferreteria.com' },
        update: {},
        create: {
            name: 'Administrador',
            email: 'admin@ferreteria.com',
            role: 'ADMIN',
            password: 'admin', // In production use hashed password
        },
    })

    const seller = await prisma.user.upsert({
        where: { email: 'vendedor@ferreteria.com' },
        update: {},
        create: {
            name: 'Juan Pérez',
            email: 'vendedor@ferreteria.com',
            role: 'SELLER',
            password: 'user123',
        },
    })

    // Create Categories (handled as strings in this schema, so just products)

    // Create Products
    const products = await Promise.all([
        prisma.product.create({
            data: {
                code: 'PROD001',
                name: 'Martillo Profesional',
                category: 'Herramientas',
                price: 25.50,
                cost: 15.00,
                stock: 50,
                minStock: 10,
            }
        }),
        prisma.product.create({
            data: {
                code: 'PROD002',
                name: 'Taladro Percutor 500W',
                category: 'Herramientas Eléctricas',
                price: 150.00,
                cost: 90.00,
                stock: 12,
                minStock: 5,
            }
        }),
        prisma.product.create({
            data: {
                code: 'PROD003',
                name: 'Pintura Blanca 1G',
                category: 'Pinturas',
                price: 45.00,
                cost: 25.00,
                stock: 4,
                minStock: 10, // Low stock
            }
        }),
        prisma.product.create({
            data: {
                code: 'PROD004',
                name: 'Juego de Destornilladores',
                category: 'Herramientas',
                price: 18.00,
                cost: 10.00,
                stock: 30,
                minStock: 5,
            }
        }),
        prisma.product.create({
            data: {
                code: 'PROD005',
                name: 'Cemento 50kg',
                category: 'Construcción',
                price: 12.00,
                cost: 8.50,
                stock: 100,
                minStock: 20,
            }
        }),
    ])

    // Create Customers
    const customer = await prisma.customer.create({
        data: {
            name: 'Cliente General',
            email: 'cliente@example.com',
            phone: '555-0101',
        }
    })

    // Create Sales (Historical data for charts)
    const today = new Date()

    // Sale 1: Today
    await prisma.sale.create({
        data: {
            sellerId: seller.id,
            customerId: customer.id,
            total: 195.00,
            createdAt: today,
            items: {
                create: [
                    { productId: products[1].id, quantity: 1, price: 150.00, subtotal: 150.00 },
                    { productId: products[2].id, quantity: 1, price: 45.00, subtotal: 45.00 },
                ]
            }
        }
    })

    // Sale 2: Yesterday
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    await prisma.sale.create({
        data: {
            sellerId: seller.id,
            customerId: customer.id,
            total: 51.00,
            createdAt: yesterday,
            items: {
                create: [
                    { productId: products[0].id, quantity: 2, price: 25.50, subtotal: 51.00 },
                ]
            }
        }
    })

    // Sale 3: Last Month
    const lastMonth = new Date(today)
    lastMonth.setMonth(lastMonth.getMonth() - 1)
    await prisma.sale.create({
        data: {
            sellerId: seller.id,
            customerId: customer.id,
            total: 150.00,
            createdAt: lastMonth,
            items: {
                create: [
                    { productId: products[1].id, quantity: 1, price: 150.00, subtotal: 150.00 },
                ]
            }
        }
    })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
