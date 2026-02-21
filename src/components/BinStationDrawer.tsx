import { BinStation, Category } from '@/lib/types';
import { haversineDistance } from '@/lib/storage';
import { Drawer, DrawerContent } from '@/components/ui/drawer';
import { MapPin, Navigation, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

const categoryClasses: Record<Category, string> = {
  recycle: 'bg-recycle text-recycle-foreground',
  trash: 'bg-trash text-trash-foreground',
  compost: 'bg-compost text-compost-foreground',
};

interface Props {
  station: BinStation | null;
  onClose: () => void;
  userLocation: [number, number] | null;
}

export default function BinStationDrawer({ station, onClose, userLocation }: Props) {
  if (!station) return null;

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lon}`;
  const distance = userLocation
    ? haversineDistance(userLocation[0], userLocation[1], station.lat, station.lon)
    : null;

  return (
    <Drawer open={!!station} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent>
        <div className="p-4 pb-8 space-y-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-6 h-6 text-primary mt-1 shrink-0" />
            <div>
              <h3 className="font-bold text-lg">{station.name}</h3>
              {station.notes && <p className="text-sm text-muted-foreground">{station.notes}</p>}
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            {station.types.map((t) => (
              <span key={t} className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${categoryClasses[t]}`}>
                {t}
              </span>
            ))}
          </div>

          {distance != null && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Navigation className="w-4 h-4" />
              {distance < 1000 ? `${Math.round(distance)}m away` : `${(distance / 1000).toFixed(1)}km away`}
            </div>
          )}

          <Button asChild className="w-full" size="lg">
            <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-4 h-4 mr-2" /> Get Directions
            </a>
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
