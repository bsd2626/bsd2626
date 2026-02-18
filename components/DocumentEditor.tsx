'use client';

import { useEffect, useMemo, useState } from 'react';
import { DocumentDto } from '@/lib/types';

type Props = { documentId: string };

export default function DocumentEditor({ documentId }: Props) {
  const [doc, setDoc] = useState<DocumentDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDocument() {
    setIsLoading(true);
    const response = await fetch(`/api/documents/${documentId}`);
    if (!response.ok) {
      setError('Failed to load document.');
      setIsLoading(false);
      return;
    }

    const data = await response.json();
    setDoc(data);
    setIsLoading(false);
  }

  useEffect(() => {
    loadDocument().catch(() => setError('Failed to load document.'));
  }, [documentId]);

  const total = useMemo(() => {
    if (!doc) return 0;
    return doc.lineItems.reduce((sum, item) => sum + item.lineProfit, 0);
  }, [doc]);

  function updateLine(index: number, field: 'profitPerUnit' | 'notes', value: string) {
    if (!doc) return;

    const updated = [...doc.lineItems];
    const line = { ...updated[index] };

    if (field === 'profitPerUnit') {
      line.profitPerUnit = value === '' ? null : Number(value);
      line.lineProfit = Number(((line.profitPerUnit ?? 0) * line.quantity).toFixed(2));
    } else {
      line.notes = value;
    }

    updated[index] = line;
    setDoc({ ...doc, lineItems: updated, totalProfitCalculated: Number(total.toFixed(2)) });
  }

  async function save(status: 'draft' | 'approve') {
    if (!doc) return;

    if (status === 'draft') {
      await fetch(`/api/documents/${doc.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lineItems: doc.lineItems })
      });
    } else {
      await fetch(`/api/documents/${doc.id}/approve`, { method: 'POST' });
    }

    await loadDocument();
  }

  async function exportCsv() {
    if (!doc) return;
    const header = ['Product', 'Quantity', 'Profit Per Unit', 'Line Profit', 'Notes'];
    const rows = doc.lineItems.map((item) => [
      item.productRaw,
      item.quantity,
      item.profitPerUnit ?? '',
      item.lineProfit,
      item.notes ?? ''
    ]);
    const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `document-${doc.id}.csv`;
    link.click();
  }

  if (isLoading) return <p>Loading...</p>;
  if (error || !doc) return <p className="text-red-600">{error || 'Document not found.'}</p>;

  return (
    <section className="space-y-4">
      <div className="bg-white border rounded p-4 flex flex-wrap gap-4 text-sm">
        <span><b>Customer:</b> {doc.customerName}</span>
        <span><b>Document Date:</b> {new Date(doc.uploadDate).toLocaleDateString()}</span>
        <span><b>Total Profit:</b> {total.toFixed(2)}</span>
        <span><b>Status:</b> {doc.status}</span>
      </div>

      <div className="overflow-auto rounded border bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2 text-left">Product Name</th>
              <th className="p-2 text-left">Quantity</th>
              <th className="p-2 text-left">Profit Per Unit</th>
              <th className="p-2 text-left">Line Profit</th>
              <th className="p-2 text-left">Notes</th>
            </tr>
          </thead>
          <tbody>
            {doc.lineItems.map((line, index) => (
              <tr key={line.id} className="border-t">
                <td className="p-2">
                  {line.productRaw}
                  <div className="text-xs text-slate-500">
                    {line.wasPrefilled && 'Prefilled from history'}
                    {line.wasSuggested && 'Suggested'}
                  </div>
                </td>
                <td className="p-2">{line.quantity}</td>
                <td className="p-2">
                  <input
                    className={`border rounded p-1 w-32 ${line.profitPerUnit === null ? 'border-red-400 bg-red-50' : 'border-slate-300'}`}
                    value={line.profitPerUnit ?? ''}
                    onChange={(e) => updateLine(index, 'profitPerUnit', e.target.value)}
                  />
                </td>
                <td className="p-2">{line.lineProfit.toFixed(2)}</td>
                <td className="p-2">
                  <input
                    className="border rounded p-1 w-56"
                    value={line.notes ?? ''}
                    onChange={(e) => updateLine(index, 'notes', e.target.value)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex gap-2">
        <button className="rounded bg-slate-800 text-white px-3 py-2" onClick={() => save('draft')}>Save Draft</button>
        <button className="rounded bg-emerald-700 text-white px-3 py-2" onClick={() => save('approve')}>Approve and Save</button>
        <button className="rounded border px-3 py-2" onClick={exportCsv}>Export (Excel/PDF)</button>
      </div>
    </section>
  );
}
