'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type CustomerRow = {
  id: number;
  name: string;
  totalProfit: number;
  documentsCount: number;
  lastDocumentDate: string | null;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);

  useEffect(() => {
    fetch('/api/customers')
      .then((res) => res.json())
      .then(setCustomers)
      .catch(() => setCustomers([]));
  }, []);

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Customers Dashboard</h1>
      <div className="bg-white border rounded overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2 text-left">Customer</th>
              <th className="p-2 text-left">Total Profit</th>
              <th className="p-2 text-left">#Documents</th>
              <th className="p-2 text-left">Last Document Date</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id} className="border-t">
                <td className="p-2"><Link className="text-blue-700 underline" href={`/customers/${customer.id}`}>{customer.name}</Link></td>
                <td className="p-2">{customer.totalProfit.toFixed(2)}</td>
                <td className="p-2">{customer.documentsCount}</td>
                <td className="p-2">{customer.lastDocumentDate ? new Date(customer.lastDocumentDate).toLocaleDateString() : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
