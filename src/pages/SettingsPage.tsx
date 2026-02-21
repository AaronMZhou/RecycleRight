import { useState } from 'react';
import { getMode, setMode } from '@/lib/storage';
import CsvUpload from '@/components/CsvUpload';
import { Settings, MapPin, Info } from 'lucide-react';

export default function SettingsPage() {
  const [currentMode, setCurrentMode] = useState(getMode());

  const handleModeChange = (mode: string) => {
    setMode(mode);
    setCurrentMode(mode);
  };

  return (
    <div className="p-4 space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <section className="space-y-3">
        <h2 className="font-semibold flex items-center gap-2 text-sm">
          <Settings className="w-4 h-4" /> Mode
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: 'osu', label: 'OSU Campus', desc: 'Optimized for Ohio State' },
            { value: 'off-campus', label: 'Off-Campus', desc: 'General guidelines' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleModeChange(opt.value)}
              className={`p-4 rounded-xl border text-left transition-all ${
                currentMode === opt.value
                  ? 'border-primary bg-primary/5 shadow-sm'
                  : 'bg-card hover:border-primary/30'
              }`}
            >
              <div className="text-sm font-semibold">{opt.label}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{opt.desc}</div>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold flex items-center gap-2 text-sm">
          <MapPin className="w-4 h-4" /> Bin Stations Data
        </h2>
        <p className="text-xs text-muted-foreground">
          Upload a CSV or GeoJSON file to replace the demo bin station pins on the map.
        </p>
        <CsvUpload />
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold flex items-center gap-2 text-sm">
          <Info className="w-4 h-4" /> About
        </h2>
        <div className="bg-card border rounded-xl p-4 text-sm text-muted-foreground space-y-2">
          <p>
            <strong className="text-foreground">RecycleRight</strong> helps OSU students sort waste
            correctly and find nearby recycling and compost bins on campus.
          </p>
          <p>
            Classification uses a mock model — connect a real ML API at{' '}
            <code className="text-xs bg-muted px-1 py-0.5 rounded">src/lib/classifier.ts</code> for production.
          </p>
          <p className="text-xs pt-1 border-t">v1.0.0 · Demo Version · Built for OSU Hackathon</p>
        </div>
      </section>
    </div>
  );
}
