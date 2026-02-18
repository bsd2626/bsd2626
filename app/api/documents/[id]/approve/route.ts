import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const id = Number(params.id);

  const document = await prisma.document.findUnique({
    where: { id },
    include: { lineItems: true }
  });

  if (!document) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.document.update({
      where: { id },
      data: {
        status: 'approved',
        approvedLockedAt: new Date()
      }
    });

    for (const line of document.lineItems) {
      if (line.profitPerUnit === null) continue;

      await tx.customerProductProfitMemory.upsert({
        where: {
          customerId_productNormalized: {
            customerId: document.customerId,
            productNormalized: line.productNormalized
          }
        },
        update: {
          productDisplayName: line.productRaw,
          profitPerUnitDefault: line.profitPerUnit,
          lastUsedAt: new Date()
        },
        create: {
          customerId: document.customerId,
          productNormalized: line.productNormalized,
          productDisplayName: line.productRaw,
          profitPerUnitDefault: line.profitPerUnit,
          lastUsedAt: new Date()
        }
      });
    }
  });

  return NextResponse.json({ ok: true });
}
