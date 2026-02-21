import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { getBinStations, haversineDistance } from '@/lib/storage';
import { BinStation, Category } from '@/lib/types';
import { Locate, List, MapIcon, Navigation, Box, Layers } from 'lucide-react';
import BinStationDrawer from '@/components/BinStationDrawer';

const CATEGORY_COLORS: Record<Category, string> = {
  recycle: '#2f9e6e',
  trash: '#e53e3e',
  compost: '#a0622e',
};

const FILTER_CLASSES: Record<Category, { active: string; inactive: string }> = {
  recycle: { active: 'bg-recycle text-recycle-foreground', inactive: 'bg-muted text-muted-foreground' },
  trash: { active: 'bg-trash text-trash-foreground', inactive: 'bg-muted text-muted-foreground' },
  compost: { active: 'bg-compost text-compost-foreground', inactive: 'bg-muted text-muted-foreground' },
};

const getStationColor = (station: BinStation): string => {
  if (station.types.includes('recycle')) return CATEGORY_COLORS.recycle;
  if (station.types.includes('compost')) return CATEGORY_COLORS.compost;
  return CATEGORY_COLORS.trash;
};

export default function MapPage() {
  const [stations] = useState<BinStation[]>(() => getBinStations());
  const [filters, setFilters] = useState<Set<Category>>(new Set(['recycle', 'trash', 'compost']));
  const [selectedStation, setSelectedStation] = useState<BinStation | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [is3D, setIs3D] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
      () => {}
    );
  }, []);

  const filteredStations = useMemo(
    () => stations.filter((s) => s.types.some((t) => filters.has(t))),
    [stations, filters]
  );

  const sortedByDistance = useMemo(() => {
    if (!userLocation) return filteredStations;
    return [...filteredStations].sort(
      (a, b) =>
        haversineDistance(userLocation[0], userLocation[1], a.lat, a.lon) -
        haversineDistance(userLocation[0], userLocation[1], b.lat, b.lon)
    );
  }, [filteredStations, userLocation]);

  const toggleFilter = (cat: Category) => {
    setFilters((prev) => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  };

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
      center: [-83.0145, 39.9995],
      zoom: 16,
      pitch: 0,
      bearing: 0,
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [viewMode]);

  // Update markers when filters change
  const updateMarkers = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove old markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    filteredStations.forEach((station) => {
      const color = getStationColor(station);
      const el = document.createElement('div');
      el.style.cssText = `width:20px;height:20px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);cursor:pointer;`;

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([station.lon, station.lat])
        .addTo(map);

      el.addEventListener('click', () => setSelectedStation(station));
      markersRef.current.push(marker);
    });
  }, [filteredStations]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (map.loaded()) {
      updateMarkers();
    } else {
      map.on('load', updateMarkers);
      return () => { map.off('load', updateMarkers); };
    }
  }, [updateMarkers, viewMode]);

  // Toggle 3D
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const apply = () => {
      map.easeTo({
        pitch: is3D ? 60 : 0,
        bearing: is3D ? -20 : 0,
        duration: 800,
      });
    };

    if (map.loaded()) {
      apply();
    } else {
      map.on('load', apply);
      return () => { map.off('load', apply); };
    }
  }, [is3D]);

  const handleLocate = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.longitude, pos.coords.latitude];
        setUserLocation([pos.coords.latitude, pos.coords.longitude]);
        mapRef.current?.flyTo({ center: coords, zoom: 17 });
      },
      () => alert('Could not get your location')
    );
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 space-y-2 bg-card border-b shrink-0">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold">Bin Map</h1>
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            <button
              onClick={() => setViewMode('map')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'map' ? 'bg-card shadow-sm' : ''}`}
            >
              <MapIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-card shadow-sm' : ''}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {(['recycle', 'trash', 'compost'] as Category[]).map((cat) => {
              const isActive = filters.has(cat);
              return (
                <button
                  key={cat}
                  onClick={() => toggleFilter(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors ${
                    isActive ? FILTER_CLASSES[cat].active : FILTER_CLASSES[cat].inactive
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          {viewMode === 'map' && (
            <button
              onClick={() => setIs3D((v) => !v)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                is3D ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >
              {is3D ? <Box className="w-3.5 h-3.5" /> : <Layers className="w-3.5 h-3.5" />}
              {is3D ? '3D' : '2D'}
            </button>
          )}
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="flex-1 relative">
          <div ref={mapContainerRef} className="h-full w-full" />
          <button
            onClick={handleLocate}
            className="absolute top-3 right-3 z-10 bg-card shadow-lg rounded-full p-2.5 border hover:bg-muted transition-colors"
            aria-label="Locate me"
          >
            <Locate className="w-5 h-5 text-primary" />
          </button>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {sortedByDistance.length === 0 && (
            <p className="text-center text-muted-foreground py-12">No stations match your filters.</p>
          )}
          {sortedByDistance.map((station) => (
            <button
              key={station.id}
              onClick={() => setSelectedStation(station)}
              className="w-full text-left bg-card border rounded-xl p-3 space-y-1 hover:border-primary transition-colors"
            >
              <div className="font-medium text-sm">{station.name}</div>
              <div className="flex gap-1.5">
                {station.types.map((t) => (
                  <span
                    key={t}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium capitalize ${FILTER_CLASSES[t].active}`}
                  >
                    {t}
                  </span>
                ))}
              </div>
              {station.notes && <div className="text-xs text-muted-foreground">{station.notes}</div>}
              {userLocation && (
                <div className="text-xs text-muted-foreground flex items-center gap-1">
                  <Navigation className="w-3 h-3" />
                  {Math.round(haversineDistance(userLocation[0], userLocation[1], station.lat, station.lon))}m away
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      <BinStationDrawer station={selectedStation} onClose={() => setSelectedStation(null)} userLocation={userLocation} />
    </div>
  );
}
