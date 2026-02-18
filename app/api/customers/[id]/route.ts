import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      documents: {
        include: {
          lineItems: true
        },
        orderBy: { uploadDate: 'desc' }
      }
    }
  });

  if (!customer) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({
    id: customer.id,
    name: customer.nameRaw,
    documents: customer.documents.map((doc) => ({
      id: doc.id,
      sourceFilename: doc.sourceFilename,
      status: doc.status,
      totalProfitFinal: Number(doc.totalProfitFinal),
      uploadDate: doc.uploadDate,
      lineItems: doc.lineItems.map((line) => ({
        id: line.id,
        productRaw: line.productRaw,
        quantity: Number(line.quantity),
        profitPerUnit: line.profitPerUnit === null ? null : Number(line.profitPerUnit),
        lineProfit: Number(line.lineProfit)
      }))
    }))
  });
}
