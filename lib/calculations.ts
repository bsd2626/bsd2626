export function calculateLineProfit(quantity: number, profitPerUnit: number | null) {
  if (profitPerUnit === null || Number.isNaN(profitPerUnit)) {
    return 0;
  }

  return Number((quantity * profitPerUnit).toFixed(2));
}

export function calculateDocumentTotal(lineProfits: number[]) {
  return Number(lineProfits.reduce((sum, val) => sum + val, 0).toFixed(2));
}
