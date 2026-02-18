import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { normalizeCustomerName } from '@/lib/normalizers';
import { parsePdfDocument } from '@/lib/pdf';
import { calculateDocumentTotal, calculateLineProfit } from '@/lib/calculations';

function modeSuggestion(values: number[]) {
  const map = new Map<number, number>();
  for (const value of values) {
    map.set(value, (map.get(value) || 0) + 1);
  }

  return [...map.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Missing file' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = await parsePdfDocument(buffer);

    const customerRaw = parsed.customerName ?? 'Unknown Customer';
    const customerNormalized = parsed.customerNameNormalized ?? normalizeCustomerName(customerRaw);

    const customer = await prisma.customer.upsert({
      where: { nameNormalized: customerNormalized },
      create: { nameRaw: customerRaw, nameNormalized: customerNormalized },
      update: { nameRaw: customerRaw }
    });

    const lineInputs = [];

    for (const line of parsed.lines) {
      const exactMemory = await prisma.customerProductProfitMemory.findUnique({
        where: {
          customerId_productNormalized: {
            customerId: customer.id,
            productNormalized: line.productNormalized
          }
        }
      });

      let profitPerUnit: number | null = exactMemory ? Number(exactMemory.profitPerUnitDefault) : null;
      let wasPrefilled = !!exactMemory;
      let wasSuggested = false;

      if (!exactMemory) {
        const alternatives = await prisma.customerProductProfitMemory.findMany({
          where: { productNormalized: line.productNormalized },
          select: { profitPerUnitDefault: true }
        });

        if (alternatives.length) {
          const suggestion = modeSuggestion(alternatives.map((a) => Number(a.profitPerUnitDefault)));
          profitPerUnit = suggestion;
          wasSuggested = true;
        }
      }

      const lineProfit = calculateLineProfit(line.quantity, profitPerUnit);

      lineInputs.push({
        productRaw: line.productRaw,
        productNormalized: line.productNormalized,
        quantity: line.quantity,
        profitPerUnit,
        lineProfit,
        wasPrefilled,
        wasSuggested
      });
    }

    const total = calculateDocumentTotal(lineInputs.map((line) => line.lineProfit));

    const document = await prisma.document.create({
      data: {
        customerId: customer.id,
        sourceFilename: file.name,
        status: 'draft',
        totalProfitCalculated: total,
        totalProfitFinal: total,
        lineItems: { create: lineInputs },
        parseAudit: {
          create: {
            issuesJson: parsed.issues,
            confidenceJson: parsed.confidence
          }
        }
      }
    });

    return NextResponse.json({
      documentId: document.id,
      parseIssues: parsed.issues,
      requiresManualReview: parsed.issues.length > 0
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to upload and parse document', details: String(error) }, { status: 500 });
  }
}
