import './globals.css';
import Link from 'next/link';

export const metadata = {
  title: 'Ritraz Profit Calculator',
  description: 'Customer-document profit calculation with smart prefill'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he">
      <body>
        <header className="bg-white border-b">
          <div className="mx-auto max-w-6xl p-4 flex gap-4 text-sm">
            <Link href="/" className="font-semibold">Upload</Link>
            <Link href="/customers">Customers Dashboard</Link>
            <Link href="/memory">Customer-Product Profit Memory</Link>
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-4">{children}</main>
      </body>
    </html>
  );
}
