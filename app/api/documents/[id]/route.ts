import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateDocumentTotal, calculateLineProfit } from '@/lib/calculations';
import { normalizeProductName } from '@/lib/normalizers';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  const document = await prisma.document.findUnique({
    where: { id },
    include: {
      customer: true,
      lineItems: true
    }
  });

  if (!document) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({
    id: document.id,
    customerId: document.customerId,
    customerName: document.customer.nameRaw,
    uploadDate: document.uploadDate,
    sourceFilename: document.sourceFilename,
    status: document.status,
    totalProfitCalculated: Number(document.totalProfitCalculated),
    totalProfitFinal: Number(document.totalProfitFinal),
    totalOverride: document.totalOverride,
    lineItems: document.lineItems.map((item) => ({
      id: item.id,
      productRaw: item.productRaw,
      productNormalized: item.productNormalized,
      quantity: Number(item.quantity),
      profitPerUnit: item.profitPerUnit === null ? null : Number(item.profitPerUnit),
      lineProfit: Number(item.lineProfit),
      notes: item.notes,
      wasPrefilled: item.wasPrefilled,
      wasSuggested: item.wasSuggested
    }))
  });
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);
  const body = await req.json();

  const existing = await prisma.document.findUnique({
    where: { id },
    include: { lineItems: true, customer: true }
  });

  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  if (existing.status === 'approved') {
    return NextResponse.json({ error: 'Document is approved and locked' }, { status: 409 });
  }

  const incomingLines = body.lineItems || [];

  await prisma.$transaction(async (tx) => {
    for (const line of incomingLines) {
      const quantity = Number(line.quantity);
      const profitPerUnit = line.profitPerUnit === null || line.profitPerUnit === '' ? null : Number(line.profitPerUnit);
      const lineProfit = calculateLineProfit(quantity, profitPerUnit);

      await tx.documentLineItem.update({
        where: { id: Number(line.id) },
        data: {
          quantity,
          profitPerUnit,
          lineProfit,
          notes: line.notes ?? null,
          productNormalized: normalizeProductName(line.productRaw)
        }
      });
    }

    const refreshedLines = await tx.documentLineItem.findMany({ where: { documentId: id } });
    const total = calculateDocumentTotal(refreshedLines.map((line) => Number(line.lineProfit)));

    await tx.document.update({
      where: { id },
      data: {
        totalProfitCalculated: total,
        totalProfitFinal: existing.totalOverride ? existing.totalProfitFinal : total
      }
    });
  });

  return NextResponse.json({ ok: true });
}
