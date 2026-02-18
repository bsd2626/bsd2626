import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const customers = await prisma.customer.findMany({
    include: {
      documents: {
        orderBy: { uploadDate: 'desc' }
      }
    },
    orderBy: { updatedAt: 'desc' }
  });

  return NextResponse.json(
    customers.map((customer) => ({
      id: customer.id,
      name: customer.nameRaw,
      totalProfit: customer.documents.reduce((sum, doc) => sum + Number(doc.totalProfitFinal), 0),
      documentsCount: customer.documents.length,
      lastDocumentDate: customer.documents[0]?.uploadDate ?? null
    }))
  );
}
