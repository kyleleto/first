import { NextResponse } from 'next/server';
import { isValidCredentials } from '@/lib/auth/credentials';

export async function POST(req: Request) {
  const { username, password } = await req.json();

  if (!isValidCredentials(String(username || ''), String(password || ''))) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set('auth', '1', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/'
  });
  return res;
}
