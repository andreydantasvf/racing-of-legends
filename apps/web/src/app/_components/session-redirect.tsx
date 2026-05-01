import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';

export default async function SessionRedirect() {
  const session = await getSession();
  if (session) redirect('/championships');
  return null;
}
