import './globals.css';
import Link from 'next/link';

export const metadata = {
  title: 'Staffing Fit Analyzer',
  description: 'Internal company fit and hiring signal analyzer'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b bg-white">
          <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <h1 className="text-lg font-semibold">Staffing Fit Analyzer</h1>
            <div className="flex items-center gap-4 text-sm">
              <Link href="/" className="hover:underline">Analyze</Link>
              <Link href="/analyses" className="hover:underline">Saved Analyses</Link>
              <form action="/api/auth/logout" method="post">
                <button className="rounded bg-slate-200 px-3 py-1 hover:bg-slate-300" type="submit">Logout</button>
              </form>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
