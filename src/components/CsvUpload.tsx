import { useState } from 'react';
import { setBinStations } from '@/lib/storage';
import { BinStation, Category } from '@/lib/types';
import { Upload, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function CsvUpload() {
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        let stations: BinStation[];

        if (file.name.endsWith('.json') || file.name.endsWith('.geojson')) {
          const data = JSON.parse(text);
          if (data.features) {
            stations = data.features.map((f: any, i: number) => ({
              id: f.properties?.id || `imported-${i}`,
              name: f.properties?.name || `Station ${i + 1}`,
              lat: f.geometry.coordinates[1],
              lon: f.geometry.coordinates[0],
              types: (f.properties?.types || 'recycle,trash').split(',').map((t: string) => t.trim()) as Category[],
              notes: f.properties?.notes || '',
            }));
          } else {
            stations = Array.isArray(data) ? data : [data];
          }
        } else {
          const lines = text.trim().split('\n');
          const header = lines[0].toLowerCase().split(',').map((h) => h.trim());
          stations = lines
            .slice(1)
            .map((line, i) => {
              const values = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
              const get = (key: string) => values[header.indexOf(key)] || '';
              return {
                id: get('id') || `imported-${i}`,
                name: get('name') || `Station ${i + 1}`,
                lat: parseFloat(get('lat')) || 0,
                lon: parseFloat(get('lon')) || 0,
                types: (get('types') || 'recycle,trash').split(/[;|,]/).map((t) => t.trim()) as Category[],
                notes: get('notes') || '',
              };
            })
            .filter((s) => s.lat !== 0 && s.lon !== 0);
        }

        setBinStations(stations);
        toast.success(`Imported ${stations.length} bin stations. Refresh the Map to see them.`);
      } catch {
        toast.error('Failed to parse file. Check format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-3">
      <label className="flex flex-col items-center gap-2 border-2 border-dashed rounded-xl p-6 cursor-pointer hover:border-primary transition-colors">
        <Upload className="w-8 h-8 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Upload CSV or GeoJSON</span>
        <span className="text-xs text-muted-foreground">Columns: name, lat, lon, types, notes</span>
        <input type="file" accept=".csv,.json,.geojson" className="hidden" onChange={handleFile} />
      </label>
      {fileName && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileText className="w-4 h-4" /> {fileName}
        </div>
      )}
    </div>
  );
}
