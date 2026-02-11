import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login'];

export function middleware(req: NextRequest) {
  const isPublic = PUBLIC_PATHS.some((path) => req.nextUrl.pathname.startsWith(path));
  const authenticated = req.cookies.get('auth')?.value === '1';

  if (!authenticated && !isPublic && !req.nextUrl.pathname.startsWith('/_next')) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (authenticated && req.nextUrl.pathname === '/login') {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
