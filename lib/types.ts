export type LineItemDto = {
  id: number;
  productRaw: string;
  productNormalized: string;
  quantity: number;
  profitPerUnit: number | null;
  lineProfit: number;
  notes: string | null;
  wasPrefilled: boolean;
  wasSuggested: boolean;
  suggestion?: number | null;
};

export type DocumentDto = {
  id: number;
  customerId: number;
  customerName: string;
  uploadDate: string;
  sourceFilename: string;
  status: 'draft' | 'approved';
  totalProfitCalculated: number;
  totalProfitFinal: number;
  totalOverride: boolean;
  lineItems: LineItemDto[];
};
