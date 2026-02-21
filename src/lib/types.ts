export type Category = 'recycle' | 'trash' | 'compost';

export interface ClassificationResult {
  category: Category;
  confidence: number;
  label: string;
  explanation: string;
  followUp?: {
    question: string;
    yesCategory: Category;
    yesExplanation: string;
  };
}

export interface BinStation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  types: Category[];
  notes: string;
  verified_at?: string;
}

export interface ScanRecord {
  id: string;
  created_at: string;
  category: Category;
  confidence: number;
  label: string;
  explanation: string;
  mode: string;
}
