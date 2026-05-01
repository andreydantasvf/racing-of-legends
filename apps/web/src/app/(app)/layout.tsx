import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { Providers } from '@/providers';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { RiotVerificationModal } from '@/components/shared/riot-verification-modal';

export default async function AppLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/?login=1');
  }

  const user = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image
  };

  return (
    <Providers>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Header user={user} />
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
      <RiotVerificationModal />
    </Providers>
  );
}
