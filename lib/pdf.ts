import pdf from 'pdf-parse';
import { normalizeCustomerName, normalizeProductName } from './normalizers';

export type ParsedLine = {
  productRaw: string;
  productNormalized: string;
  quantity: number;
};

export type ParsedDocumentResult = {
  customerName: string | null;
  customerNameNormalized: string | null;
  lines: ParsedLine[];
  issues: string[];
  confidence: { customer: number; lines: number };
};

function extractCustomerName(text: string) {
  const patterns = [/customer\s*[:\-]\s*(.+)/i, /לקוח\s*[:\-]\s*(.+)/i];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const candidate = match[1].split('\n')[0].trim();
      if (candidate) return candidate;
    }
  }

  return null;
}

function extractLines(text: string): ParsedLine[] {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const result: ParsedLine[] = [];
  for (const line of lines) {
    const match = line.match(/^(.+?)\s+(\d+(?:[.,]\d+)?)$/);
    if (!match) continue;

    const productRaw = match[1].trim();
    const quantity = Number(match[2].replace(',', '.'));
    if (!productRaw || Number.isNaN(quantity)) continue;

    result.push({
      productRaw,
      productNormalized: normalizeProductName(productRaw),
      quantity
    });
  }

  return result;
}

export async function parsePdfDocument(buffer: Buffer): Promise<ParsedDocumentResult> {
  const data = await pdf(buffer);
  const text = data.text || '';
  const issues: string[] = [];

  const customerName = extractCustomerName(text);
  const lines = extractLines(text);

  if (!customerName) {
    issues.push('Customer name not confidently detected.');
  }

  if (!lines.length) {
    issues.push('No line items confidently detected.');
  }

  return {
    customerName,
    customerNameNormalized: customerName ? normalizeCustomerName(customerName) : null,
    lines,
    issues,
    confidence: {
      customer: customerName ? 0.8 : 0.2,
      lines: lines.length ? 0.75 : 0.15
    }
  };
}
