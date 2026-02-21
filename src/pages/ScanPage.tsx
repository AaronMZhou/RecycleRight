import { useState, useEffect } from 'react';
import { useCamera } from '@/hooks/useCamera';
import { classify, reclassifyWithFollowUp } from '@/lib/classifier';
import { getMode } from '@/lib/storage';
import { ClassificationResult, Category } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import ScanResult from '@/components/ScanResult';
import { Camera, Type, RotateCcw, Scan } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

const POINTS_MAP: Record<Category, number> = {
  recycle: 10,
  compost: 15,
  trash: 5,
};

export default function ScanPage() {
  const { user } = useAuth();
  const { videoRef, isActive, error, start, stop, capture } = useCamera();
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [itemText, setItemText] = useState('');
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [inputMode, setInputMode] = useState<'camera' | 'text'>('camera');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (inputMode === 'camera' && !capturedImage && !result) {
      start();
    }
    return () => stop();
  }, [inputMode, capturedImage, result, start, stop]);

  const handleCapture = () => {
    const img = capture();
    setCapturedImage(img);
    stop();
  };

  const handleClassify = async () => {
    setLoading(true);
    try {
      const res = await classify(itemText || undefined);
      setResult(res);

      const points = POINTS_MAP[res.category] || 5;

      if (user) {
        const { error: insertError } = await supabase.from('scan_history').insert({
          user_id: user.id,
          category: res.category,
          confidence: res.confidence,
          label: res.label,
          explanation: res.explanation,
          mode: getMode(),
          points_earned: points,
        } as any);
        if (insertError) console.error('Failed to save scan:', insertError);
        else toast.success(`+${points} points!`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUp = (answerYes: boolean) => {
    if (!result) return;
    const updated = reclassifyWithFollowUp(result, answerYes);
    setResult(updated);
  };

  const handleReset = () => {
    setCapturedImage(null);
    setResult(null);
    setItemText('');
  };

  return (
    <div className="p-4 space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Scan Item</h1>
          <p className="text-xs text-muted-foreground">Point camera at an item or type its name</p>
        </div>
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          <button
            onClick={() => setInputMode('camera')}
            className={`p-2 rounded-md transition-colors ${inputMode === 'camera' ? 'bg-card shadow-sm' : ''}`}
          >
            <Camera className="w-4 h-4" />
          </button>
          <button
            onClick={() => { setInputMode('text'); stop(); }}
            className={`p-2 rounded-md transition-colors ${inputMode === 'text' ? 'bg-card shadow-sm' : ''}`}
          >
            <Type className="w-4 h-4" />
          </button>
        </div>
      </header>

      {inputMode === 'camera' ? (
        <div className="relative rounded-2xl overflow-hidden bg-foreground/5 aspect-[4/3] border">
          {!capturedImage ? (
            <>
              <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
              <div className="absolute inset-6 border-2 border-dashed border-primary/40 rounded-xl pointer-events-none" />
              <div className="absolute bottom-3 left-0 right-0 flex justify-center">
                <span className="bg-foreground/60 text-background text-xs px-3 py-1 rounded-full">
                  {isActive ? 'Camera ready' : 'Starting camera…'}
                </span>
              </div>
              {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-foreground/80 p-6 text-center">
                  <p className="text-background text-sm">{error}</p>
                </div>
              )}
            </>
          ) : (
            <img src={capturedImage} className="w-full h-full object-cover" alt="Captured item" />
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-card border p-8 text-center space-y-4">
          <Scan className="w-14 h-14 mx-auto text-primary/30" />
          <Input
            placeholder="e.g., plastic bottle, napkin, banana peel"
            value={itemText}
            onChange={(e) => setItemText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && itemText && handleClassify()}
            className="text-center text-base"
          />
        </div>
      )}

      {!result ? (
        <div className="flex gap-3">
          {inputMode === 'camera' && !capturedImage && (
            <Button onClick={handleCapture} className="flex-1 animate-pulse-scan" size="lg" disabled={!isActive}>
              <Camera className="w-5 h-5 mr-2" /> Capture
            </Button>
          )}
          {(capturedImage || inputMode === 'text') && (
            <>
              {inputMode === 'camera' && (
                <Button onClick={handleReset} variant="outline" size="lg">
                  <RotateCcw className="w-4 h-4" />
                </Button>
              )}
              <Button onClick={handleClassify} className="flex-1" size="lg" disabled={(inputMode === 'text' && !itemText) || loading}>
                {loading ? (
                  <><span className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" /> Classifying…</>
                ) : (
                  <><Scan className="w-5 h-5 mr-2" /> Identify</>
                )}
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <ScanResult result={result} onFollowUp={handleFollowUp} />
          <Button onClick={handleReset} variant="outline" className="w-full" size="lg">
            <RotateCcw className="w-4 h-4 mr-2" /> Scan Again
          </Button>
        </div>
      )}
    </div>
  );
}
