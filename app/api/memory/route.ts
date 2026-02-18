import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const customerId = Number(searchParams.get('customer_id'));

  if (Number.isNaN(customerId)) {
    return NextResponse.json({ error: 'Invalid customer_id' }, { status: 400 });
  }

  const rows = await prisma.customerProductProfitMemory.findMany({
    where: { customerId },
    include: { customer: true },
    orderBy: { updatedAt: 'desc' }
  });

  return NextResponse.json(
    rows.map((row) => ({
      id: row.id,
      customerId: row.customerId,
      customerName: row.customer.nameRaw,
      productDisplayName: row.productDisplayName,
      productNormalized: row.productNormalized,
      profitPerUnitDefault: Number(row.profitPerUnitDefault),
      updatedAt: row.updatedAt
    }))
  );
}

export async function PUT(req: Request) {
  const body = await req.json();

  const memory = await prisma.customerProductProfitMemory.upsert({
    where: {
      customerId_productNormalized: {
        customerId: Number(body.customerId),
        productNormalized: body.productNormalized
      }
    },
    update: {
      productDisplayName: body.productDisplayName,
      profitPerUnitDefault: Number(body.profitPerUnitDefault),
      lastUsedAt: new Date()
    },
    create: {
      customerId: Number(body.customerId),
      productNormalized: body.productNormalized,
      productDisplayName: body.productDisplayName,
      profitPerUnitDefault: Number(body.profitPerUnitDefault),
      lastUsedAt: new Date()
    }
  });

  return NextResponse.json({ id: memory.id });
}
