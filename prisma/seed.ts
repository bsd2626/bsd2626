import { PrismaClient } from '@prisma/client';
import { normalizeCustomerName, normalizeProductName } from '../lib/normalizers';

const prisma = new PrismaClient();

async function main() {
  await prisma.parseAudit.deleteMany();
  await prisma.documentLineItem.deleteMany();
  await prisma.document.deleteMany();
  await prisma.customerProductProfitMemory.deleteMany();
  await prisma.customer.deleteMany();

  const customerA = await prisma.customer.create({
    data: {
      nameRaw: 'Alpha Market Ltd',
      nameNormalized: normalizeCustomerName('Alpha Market Ltd')
    }
  });

  const customerB = await prisma.customer.create({
    data: {
      nameRaw: 'Beta Retail',
      nameNormalized: normalizeCustomerName('Beta Retail')
    }
  });

  await prisma.customerProductProfitMemory.createMany({
    data: [
      {
        customerId: customerA.id,
        productDisplayName: 'Premium Rice 1kg',
        productNormalized: normalizeProductName('Premium Rice 1kg'),
        profitPerUnitDefault: 3.5
      },
      {
        customerId: customerA.id,
        productDisplayName: 'Olive Oil 1L',
        productNormalized: normalizeProductName('Olive Oil 1L'),
        profitPerUnitDefault: 4.25
      },
      {
        customerId: customerB.id,
        productDisplayName: 'Premium Rice 1kg',
        productNormalized: normalizeProductName('Premium Rice 1kg'),
        profitPerUnitDefault: 3.25
      }
    ]
  });

  const doc = await prisma.document.create({
    data: {
      customerId: customerA.id,
      sourceFilename: 'demo-invoice-alpha.pdf',
      status: 'draft',
      totalProfitCalculated: 26,
      totalProfitFinal: 26,
      lineItems: {
        create: [
          {
            productRaw: 'Premium Rice 1kg',
            productNormalized: normalizeProductName('Premium Rice 1kg'),
            quantity: 4,
            profitPerUnit: 3.5,
            lineProfit: 14,
            wasPrefilled: true
          },
          {
            productRaw: 'Olive Oil 1L',
            productNormalized: normalizeProductName('Olive Oil 1L'),
            quantity: 2,
            profitPerUnit: 4.25,
            lineProfit: 8.5,
            wasPrefilled: true
          },
          {
            productRaw: 'Tomato Paste',
            productNormalized: normalizeProductName('Tomato Paste'),
            quantity: 2,
            profitPerUnit: 1.75,
            lineProfit: 3.5,
            wasSuggested: true
          }
        ]
      },
      parseAudit: {
        create: {
          issuesJson: [],
          confidenceJson: { customer: 0.91, lines: 0.87 }
        }
      }
    }
  });

  await prisma.document.update({
    where: { id: doc.id },
    data: {
      status: 'approved',
      approvedLockedAt: new Date()
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
