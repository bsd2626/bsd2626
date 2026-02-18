'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type CustomerDetails = {
  id: number;
  name: string;
  documents: { id: number; sourceFilename: string; status: string; totalProfitFinal: number; uploadDate: string }[];
};

export default function CustomerDetailsPage({ params }: { params: { id: string } }) {
  const [data, setData] = useState<CustomerDetails | null>(null);

  useEffect(() => {
    fetch(`/api/customers/${params.id}`)
      .then((res) => res.json())
      .then(setData)
      .catch(() => setData(null));
  }, [params.id]);

  if (!data) return <p>Loading...</p>;

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">{data.name}</h1>
      <div className="bg-white border rounded overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2 text-left">Document</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Total Profit</th>
              <th className="p-2 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            {data.documents.map((doc) => (
              <tr key={doc.id} className="border-t">
                <td className="p-2"><Link className="text-blue-700 underline" href={`/documents/${doc.id}`}>{doc.sourceFilename}</Link></td>
                <td className="p-2">{doc.status}</td>
                <td className="p-2">{doc.totalProfitFinal.toFixed(2)}</td>
                <td className="p-2">{new Date(doc.uploadDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
