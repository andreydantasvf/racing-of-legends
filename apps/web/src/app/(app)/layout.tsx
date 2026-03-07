import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { Providers } from '@/providers';

export default async function AppLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  return <Providers>{children}</Providers>;
}
