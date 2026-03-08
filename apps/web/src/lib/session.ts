import { headers } from 'next/headers';

const API_URL =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3000';

export interface Session {
  user: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
  };
  session: {
    id: string;
    userId: string;
    expiresAt: string;
  };
}

export async function getSession(): Promise<Session | null> {
  const h = await headers();
  try {
    const res = await fetch(`${API_URL}/api/auth/get-session`, {
      headers: {
        cookie: h.get('cookie') ?? ''
      },
      cache: 'no-store'
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Session | null;
    return data?.user ? data : null;
  } catch {
    return null;
  }
}
