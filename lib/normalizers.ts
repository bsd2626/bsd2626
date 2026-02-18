const punctuationRegex = /[.,/#!$%^&*;:{}=\-_`~()"'’”“]/g;

const unitAliases: Record<string, string> = {
  kilograms: 'kg',
  kilogram: 'kg',
  קילו: 'kg',
  ליטר: 'l',
  litre: 'l',
  liter: 'l'
};

export function normalizeCustomerName(value: string) {
  return value
    .toLowerCase()
    .replace(punctuationRegex, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeProductName(value: string) {
  const sanitized = value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s.]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return sanitized
    .split(' ')
    .map((part) => unitAliases[part] ?? part)
    .join(' ');
}

export function decimal(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const parsed = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(parsed)) {
    return null;
  }

  return parsed;
}
