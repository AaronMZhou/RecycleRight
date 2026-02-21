import { useState } from 'react';
import { ClassificationResult } from '@/lib/types';
import { Recycle, Trash2, Leaf, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const categoryConfig = {
  recycle: { icon: Recycle, label: 'RECYCLE', bg: 'bg-recycle', fg: 'text-recycle-foreground' },
  trash: { icon: Trash2, label: 'TRASH', bg: 'bg-trash', fg: 'text-trash-foreground' },
  compost: { icon: Leaf, label: 'COMPOST', bg: 'bg-compost', fg: 'text-compost-foreground' },
};

interface Props {
  result: ClassificationResult;
  onFollowUp: (answerYes: boolean) => void;
}

export default function ScanResult({ result, onFollowUp }: Props) {
  const [showFollowUp, setShowFollowUp] = useState(false);
  const config = categoryConfig[result.category];
  const Icon = config.icon;

  return (
    <div className="animate-result-reveal space-y-4">
      <div className={`${config.bg} ${config.fg} rounded-2xl p-6 text-center space-y-2 shadow-lg`}>
        <Icon className="w-16 h-16 mx-auto" />
        <div className="text-3xl font-black tracking-wider">{config.label}</div>
        <div className="text-sm opacity-90">{result.label}</div>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Confidence</span>
          <span className="font-semibold">{Math.round(result.confidence * 100)}%</span>
        </div>
        <div className="h-2.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full animate-confidence-fill"
            style={{ width: `${result.confidence * 100}%` }}
          />
        </div>
      </div>

      <p className="text-sm text-muted-foreground leading-relaxed">{result.explanation}</p>

      {result.followUp && !showFollowUp && (
        <button
          onClick={() => setShowFollowUp(true)}
          className="flex items-center gap-2 text-sm text-primary hover:underline"
        >
          <HelpCircle className="w-4 h-4" /> Not sure? Answer a follow-up question
        </button>
      )}

      {result.followUp && showFollowUp && (
        <div className="bg-muted/50 rounded-xl p-4 space-y-3 border">
          <p className="text-sm font-medium">{result.followUp.question}</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => onFollowUp(true)}>Yes</Button>
            <Button size="sm" variant="outline" onClick={() => { setShowFollowUp(false); onFollowUp(false); }}>No</Button>
          </div>
        </div>
      )}
    </div>
  );
}
