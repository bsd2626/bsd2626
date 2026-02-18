'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type UploadResponse = {
  documentId: number;
  requiresManualReview: boolean;
  parseIssues: string[];
};

export default function UploadPage() {
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  async function onFile(file: File) {
    setError(null);
    setIssues([]);
    setIsLoading(true);

    const form = new FormData();
    form.append('file', file);

    try {
      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: form
      });

      if (!response.ok) {
        throw new Error('Upload failed. Please try again.');
      }

      const data: UploadResponse = await response.json();
      setIssues(data.parseIssues || []);
      router.push(`/documents/${data.documentId}`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Unexpected error.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Ritraz Profit Calculator</h1>
      <p className="text-slate-600">Upload purchase PDF and calculate customer-specific profit quickly.</p>

      <div
        className={`rounded-xl border-2 border-dashed p-10 text-center bg-white ${isDragging ? 'border-blue-500' : 'border-slate-300'}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) onFile(file);
        }}
      >
        <p className="mb-3">Drag & Drop PDF here</p>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
          }}
        />
      </div>

      {isLoading && <p className="text-sm text-blue-600">Parsing PDF...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!!issues.length && (
        <div className="rounded bg-amber-50 p-3 text-sm text-amber-800">
          <p className="font-medium">Detected issues:</p>
          <ul className="list-disc pl-5">
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
