import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

async function getSession(request: NextRequest) {
  try {
    const res = await fetch(`${API_URL}/api/auth/get-session`, {
      headers: {
        cookie: request.headers.get('cookie') ?? ''
      }
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: unknown } | null;
    return data?.user ? data : null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginRoute = pathname === '/login';

  const session = await getSession(request);

  if (!isLoginRoute && !session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (isLoginRoute && session) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const proxyConfig = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
