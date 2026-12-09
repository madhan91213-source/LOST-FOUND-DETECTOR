import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { DEFAULT_MAP_CENTER } from '../../utils/constants';

function validCoords(coords) {
  return Array.isArray(coords) && coords.length === 2 && Number.isFinite(coords[0]) && Number.isFinite(coords[1]);
}

/**
 * OpenStreetMap + Leaflet map wrapper.
 * Supports read-only display and interactive pin selection when `interactive` is true.
 */
export function LocationMap({
  coordinates,
  label = 'Reported general area',
  interactive = false,
  onSelectCoordinates,
  heightClass = 'h-64',
}) {
  const safeCoords = validCoords(coordinates) ? coordinates : DEFAULT_MAP_CENTER;
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const initialCoordsRef = useRef(safeCoords);
  const initialLabelRef = useRef(label);
  const onSelectRef = useRef(onSelectCoordinates);

  useEffect(() => {
    onSelectRef.current = onSelectCoordinates;
  }, [onSelectCoordinates]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initial = initialCoordsRef.current;
    const map = L.map(containerRef.current, {
      center: initial,
      zoom: 14,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.circleMarker(initial, {
      radius: 10,
      color: '#14243A',
      weight: 3,
      fillColor: '#0E9F6E',
      fillOpacity: 0.85,
    }).addTo(map);

    if (initialLabelRef.current) {
      marker.bindPopup(initialLabelRef.current);
    }

    if (interactive) {
      map.on('click', (event) => {
        const nextCoords = [
          Number(event.latlng.lat.toFixed(5)),
          Number(event.latlng.lng.toFixed(5)),
        ];
        marker.setLatLng(nextCoords);
        onSelectRef.current?.(nextCoords);
      });
    }

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [interactive]);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !validCoords(coordinates)) return;
    markerRef.current.setLatLng(coordinates);
    mapRef.current.setView(coordinates, mapRef.current.getZoom());
  }, [coordinates]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white">
      <div
        ref={containerRef}
        className={`w-full ${heightClass}`}
        aria-label={interactive ? 'Interactive OpenStreetMap pin selector' : 'Item general location map'}
      />
      <div className="flex items-center justify-between border-t border-[#E5EAF0] bg-[#F7F9FC] px-3.5 py-2 text-xs text-[#64748B]">
        <span>
          {interactive
            ? 'Click anywhere on the map to adjust approximate area coordinates.'
            : 'Approximate public area shown for privacy protection.'}
        </span>
        <span className="font-mono text-[11px] text-[#14243A]">
          {safeCoords[0].toFixed(4)}, {safeCoords[1].toFixed(4)}
        </span>
      </div>
    </div>
  );
}
