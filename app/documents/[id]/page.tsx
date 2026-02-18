import DocumentEditor from '@/components/DocumentEditor';

export default function DocumentPage({ params }: { params: { id: string } }) {
  return <DocumentEditor documentId={params.id} />;
}
