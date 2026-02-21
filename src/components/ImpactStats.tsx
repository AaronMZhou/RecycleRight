import { ScanRecord, Category } from '@/lib/types';
import { Recycle, Trash2, Leaf, AlertTriangle } from 'lucide-react';

const stats: { key: Category; icon: typeof Recycle; label: string; bgClass: string }[] = [
  { key: 'recycle', icon: Recycle, label: 'Recycled', bgClass: 'bg-recycle/10 text-recycle' },
  { key: 'trash', icon: Trash2, label: 'Trash', bgClass: 'bg-trash/10 text-trash' },
  { key: 'compost', icon: Leaf, label: 'Composted', bgClass: 'bg-compost/10 text-compost' },
];

export default function ImpactStats({ records }: { records: ScanRecord[] }) {
  const counts = records.reduce((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const total = records.length;
  const trashLabels = records.filter((r) => r.category === 'trash').map((r) => r.label);
  const topContamination = trashLabels.length > 0 ? trashLabels[0] : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ key, icon: Icon, label, bgClass }) => (
          <div key={key} className={`${bgClass} rounded-xl p-4 text-center`}>
            <Icon className="w-8 h-8 mx-auto mb-1" />
            <div className="text-2xl font-bold">{counts[key] || 0}</div>
            <div className="text-xs font-medium">{label}</div>
          </div>
        ))}
      </div>

      <div className="bg-card border rounded-xl p-5 text-center">
        <div className="text-4xl font-bold text-primary">{total}</div>
        <div className="text-sm text-muted-foreground mt-1">Total Items Scanned</div>
      </div>

      {topContamination && (
        <div className="bg-accent/10 border border-accent/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-accent mt-0.5 shrink-0" />
          <div>
            <div className="font-medium text-sm">Contamination Warning</div>
            <div className="text-xs text-muted-foreground">
              Most common trash item: <strong>{topContamination}</strong>. Keep recyclables clean!
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
