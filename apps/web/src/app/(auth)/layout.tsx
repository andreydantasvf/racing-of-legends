import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';

export default async function AuthLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (session) {
    redirect('/');
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 20% 50%, oklch(0.25 0.08 250 / 0.5) 0%, transparent 55%), radial-gradient(ellipse at 80% 20%, oklch(0.22 0.06 270 / 0.35) 0%, transparent 50%), radial-gradient(ellipse at 50% 100%, oklch(0.2 0.07 260 / 0.3) 0%, transparent 50%), var(--arena-bg)'
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
