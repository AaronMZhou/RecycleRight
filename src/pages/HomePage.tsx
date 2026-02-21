import { Link } from 'react-router-dom';
import { Camera, MapPin, Recycle, Leaf, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-[calc(100dvh-60px)] p-6">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto">
        <div className="relative">
          <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center">
            <Recycle className="w-12 h-12 text-primary" />
          </div>
          <div className="absolute -top-2 -right-3 w-8 h-8 rounded-full bg-compost/20 flex items-center justify-center">
            <Leaf className="w-4 h-4 text-compost" />
          </div>
          <div className="absolute -bottom-1 -left-3 w-8 h-8 rounded-full bg-trash/20 flex items-center justify-center">
            <Trash2 className="w-4 h-4 text-trash" />
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-black tracking-tight text-foreground">
            Recycle<span className="text-primary">Right</span>
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Snap a photo or type an item name — AI tells you exactly where it goes.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <Button asChild size="lg" className="flex-1 text-base h-14 rounded-2xl shadow-lg">
            <Link to="/scan">
              <Camera className="w-5 h-5 mr-2" />
              Scan an Item
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="flex-1 text-base h-14 rounded-2xl">
            <Link to="/map">
              <MapPin className="w-5 h-5 mr-2" />
              Find a Bin
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3 mt-8 mb-2">
        {[
          { icon: Recycle, label: 'Recycle', color: 'text-primary bg-primary/10' },
          { icon: Trash2, label: 'Trash', color: 'text-trash bg-trash/10' },
          { icon: Leaf, label: 'Compost', color: 'text-compost bg-compost/10' },
        ].map(({ icon: Icon, label, color }) => (
          <div key={label} className="flex flex-col items-center gap-1 rounded-xl bg-card border p-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>

      <p className="text-center text-[10px] text-muted-foreground/60 mt-2">
        Powered by AI · Built for OSU Campus
      </p>
    </div>
  );
}
