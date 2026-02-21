import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Category } from '@/lib/types';
import ImpactStats from '@/components/ImpactStats';
import { Recycle, Trash2, Leaf, Clock, BarChart3 } from 'lucide-react';

interface DBScanRecord {
  id: string;
  created_at: string;
  category: string;
  confidence: number;
  label: string;
  explanation: string;
  mode: string;
  points_earned: number;
}

const categoryIcons: Record<Category, typeof Recycle> = {
  recycle: Recycle,
  trash: Trash2,
  compost: Leaf,
};

const categoryTextClass: Record<Category, string> = {
  recycle: 'text-recycle',
  trash: 'text-trash',
  compost: 'text-compost',
};

export default function HistoryPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<DBScanRecord[]>([]);
  const [tab, setTab] = useState<'history' | 'impact'>('history');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchHistory = async () => {
      const { data } = await supabase
        .from('scan_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100);
      setRecords((data as DBScanRecord[]) || []);
      setLoading(false);
    };
    fetchHistory();
  }, [user]);

  const impactRecords = records.map((r) => ({
    id: r.id,
    created_at: r.created_at,
    category: r.category as Category,
    confidence: r.confidence,
    label: r.label,
    explanation: r.explanation,
    mode: r.mode,
  }));

  const totalPoints = records.reduce((sum, r) => sum + (r.points_earned || 0), 0);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">History</h1>
        <div className="bg-primary/10 text-primary font-bold px-3 py-1 rounded-full text-sm">
          {totalPoints} pts
        </div>
      </div>

      <div className="flex gap-1 bg-muted rounded-lg p-1">
        <button
          onClick={() => setTab('history')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === 'history' ? 'bg-card shadow-sm' : ''
          }`}
        >
          <Clock className="w-4 h-4" /> Scans
        </button>
        <button
          onClick={() => setTab('impact')}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === 'impact' ? 'bg-card shadow-sm' : ''
          }`}
        >
          <BarChart3 className="w-4 h-4" /> My Impact
        </button>
      </div>

      {tab === 'history' ? (
        loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading…</div>
        ) : records.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Clock className="w-14 h-14 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No scans yet</p>
            <p className="text-sm">Go to Scan and identify your first item!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {records.map((record) => {
              const cat = record.category as Category;
              const Icon = categoryIcons[cat] || Trash2;
              return (
                <div key={record.id} className="bg-card border rounded-xl p-3 flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-muted ${categoryTextClass[cat] || ''}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{record.label}</div>
                    <div className="text-xs text-muted-foreground capitalize">
                      {record.category} · {Math.round(record.confidence * 100)}%
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-primary">+{record.points_earned}</div>
                    <div className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {new Date(record.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <ImpactStats records={impactRecords} />
      )}
    </div>
  );
}
