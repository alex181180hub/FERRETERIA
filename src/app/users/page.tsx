import { prisma } from '@/lib/prisma'
import UsersList from '@/components/UsersList'

export const dynamic = 'force-dynamic'

export default async function UsersPage() {
    const users = await prisma.user.findMany({
        include: {
            _count: {
                select: { sales: true }
            },
            sales: {
                select: { total: true }
            }
        }
    })

    return <UsersList users={users} />
}
