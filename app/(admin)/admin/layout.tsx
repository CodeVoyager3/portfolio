
import { auth, currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { AdminHeader } from '@/components/admin/AdminHeader';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { userId } = await auth();

    if (!userId) {
        redirect('/login');
    }

    const user = await currentUser();
    const adminEmail = process.env.ADMIN_EMAIL;

    // Check if the user's email matches the allowed email
    if (!user || !adminEmail || user.emailAddresses[0]?.emailAddress !== adminEmail) {
        redirect('/');
    }

    return (
        <>
            <div className="gutters" aria-hidden="true" />
            <div className="sheet min-h-screen">
                <AdminHeader />
                <main className="pb-16">{children}</main>
            </div>
        </>
    );
}
