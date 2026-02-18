'use client';

import { useState } from 'react';

type MemoryEntry = {
  id: number;
  customerId: number;
  customerName: string;
  productDisplayName: string;
  productNormalized: string;
  profitPerUnitDefault: number;
  updatedAt: string;
};

export default function MemoryPage() {
  const [customerId, setCustomerId] = useState('');
  const [rows, setRows] = useState<MemoryEntry[]>([]);

  async function search() {
    const res = await fetch(`/api/memory?customer_id=${customerId}`);
    const data = await res.json();
    setRows(data);
  }

  async function update(entry: MemoryEntry, value: string) {
    await fetch('/api/memory', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: entry.customerId,
        productNormalized: entry.productNormalized,
        productDisplayName: entry.productDisplayName,
        profitPerUnitDefault: Number(value)
      })
    });
    await search();
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Customer-Product Profit Memory</h1>
      <div className="flex gap-2 items-center">
        <input className="border rounded p-2" placeholder="Customer ID" value={customerId} onChange={(e) => setCustomerId(e.target.value)} />
        <button className="bg-slate-800 text-white rounded px-3 py-2" onClick={search}>Search</button>
      </div>
      <div className="bg-white border rounded overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2 text-left">Customer</th>
              <th className="p-2 text-left">Product</th>
              <th className="p-2 text-left">Profit Per Unit (Last)</th>
              <th className="p-2 text-left">Updated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr className="border-t" key={row.id}>
                <td className="p-2">{row.customerName}</td>
                <td className="p-2">{row.productDisplayName}</td>
                <td className="p-2">
                  <input
                    className="border rounded p-1"
                    defaultValue={row.profitPerUnitDefault}
                    onBlur={(e) => update(row, e.target.value)}
                  />
                </td>
                <td className="p-2">{new Date(row.updatedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
