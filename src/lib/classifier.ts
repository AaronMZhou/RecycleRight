import { ClassificationResult, Category } from './types';
import { supabase } from '@/integrations/supabase/client';

/**
 * Classifies a waste item using AI via the classify edge function.
 * Falls back to the mock classifier if the AI call fails.
 */
export async function classify(input?: string, imageBase64?: string): Promise<ClassificationResult> {
  try {
    const { data, error } = await supabase.functions.invoke('classify', {
      body: { itemText: input || '', imageBase64: imageBase64 || undefined },
    });

    if (error) throw error;
    if (data?.error) throw new Error(data.error);

    return data as ClassificationResult;
  } catch (e) {
    console.warn('AI classification failed, using fallback:', e);
    return classifyFallback(input);
  }
}

// ─── Fallback mock classifier ──────────────────────────────

interface ItemDef {
  category: Category;
  confidence: number;
  label: string;
  explanation: string;
  followUp?: { question: string; yesCategory: Category; yesExplanation: string };
}

const ITEMS: Record<string, ItemDef> = {
  bottle: { category: 'recycle', confidence: 0.94, label: 'Plastic Bottle', explanation: 'Clean plastic bottles are recyclable. Rinse before recycling.', followUp: { question: 'Is it food-soiled or greasy?', yesCategory: 'trash', yesExplanation: 'Food-soiled plastics go in trash.' } },
  can: { category: 'recycle', confidence: 0.96, label: 'Aluminum Can', explanation: 'Aluminum cans are highly recyclable. No need to crush.' },
  paper: { category: 'recycle', confidence: 0.91, label: 'Paper', explanation: 'Clean paper and office paper are recyclable.', followUp: { question: 'Is it wet or food-soiled?', yesCategory: 'trash', yesExplanation: 'Wet or food-soiled paper goes in trash.' } },
  cardboard: { category: 'recycle', confidence: 0.93, label: 'Cardboard', explanation: 'Flatten cardboard boxes for recycling.', followUp: { question: 'Is it greasy (like a pizza box)?', yesCategory: 'compost', yesExplanation: 'Greasy cardboard can be composted, not recycled.' } },
  glass: { category: 'recycle', confidence: 0.92, label: 'Glass Container', explanation: 'Glass bottles and jars are recyclable. Remove lids.' },
  styrofoam: { category: 'trash', confidence: 0.97, label: 'Styrofoam', explanation: 'Styrofoam is not recyclable in most programs.' },
  wrapper: { category: 'trash', confidence: 0.93, label: 'Wrapper', explanation: 'Food wrappers are generally not recyclable.' },
  diaper: { category: 'trash', confidence: 0.99, label: 'Diaper', explanation: 'Diapers are not recyclable or compostable.' },
  straw: { category: 'trash', confidence: 0.96, label: 'Straw', explanation: 'Plastic straws are too small to recycle.' },
  apple: { category: 'compost', confidence: 0.97, label: 'Apple Core', explanation: 'Fruit scraps are great for composting!' },
  banana: { category: 'compost', confidence: 0.97, label: 'Banana Peel', explanation: 'Banana peels break down quickly in compost.' },
  food: { category: 'compost', confidence: 0.90, label: 'Food Scraps', explanation: 'Food scraps can be composted instead of trashed.' },
  coffee: { category: 'compost', confidence: 0.94, label: 'Coffee Grounds', explanation: 'Coffee grounds and filters are compostable.' },
};

const ALL_ITEMS = Object.values(ITEMS);

function classifyFallback(input?: string): ClassificationResult {
  if (input) {
    const lower = input.toLowerCase().trim();
    for (const [keyword, result] of Object.entries(ITEMS)) {
      if (lower.includes(keyword)) return { ...result };
    }
  }
  const item = ALL_ITEMS[Math.floor(Math.random() * ALL_ITEMS.length)];
  return { ...item, confidence: +(item.confidence - Math.random() * 0.08).toFixed(2) };
}

export function reclassifyWithFollowUp(
  original: ClassificationResult,
  answerYes: boolean
): ClassificationResult {
  if (!original.followUp || !answerYes) return original;
  return {
    ...original,
    category: original.followUp.yesCategory,
    explanation: original.followUp.yesExplanation,
    confidence: +(original.confidence * 0.95).toFixed(2),
    followUp: undefined,
  };
}
