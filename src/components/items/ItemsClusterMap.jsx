import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import { DEFAULT_MAP_CENTER } from '../../utils/constants';

/**
 * Interactive OpenStreetMap view plotting public Lost (amber) and Found (emerald) reports.
 */
export function ItemsClusterMap({ items }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: DEFAULT_MAP_CENTER,
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const validCoords = [];

    items.forEach((item) => {
      if (!Array.isArray(item.coordinates) || item.coordinates.length !== 2) return;
      validCoords.push(item.coordinates);

      const isFound = item.type === 'found';
      const marker = L.circleMarker(item.coordinates, {
        radius: 10,
        color: '#14243A',
        weight: 2.5,
        fillColor: isFound ? '#0E9F6E' : '#D97706',
        fillOpacity: 0.9,
      });

      const popupContainer = document.createElement('div');
      popupContainer.className = 'text-xs space-y-1 min-w-[170px]';

      const badge = document.createElement('span');
      badge.textContent = isFound ? 'FOUND' : 'LOST';
      badge.className = `inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
        isFound ? 'bg-[#DDF7EC] text-[#0B6E4F]' : 'bg-amber-100 text-amber-800'
      }`;

      const title = document.createElement('p');
      title.textContent = item.name;
      title.className = 'font-bold text-[#14243A] mt-1';

      const loc = document.createElement('p');
      loc.textContent = item.location;
      loc.className = 'text-[#64748B]';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Inspect Item →';
      btn.className = 'mt-1.5 font-semibold text-[#0E9F6E] hover:underline';
      btn.onclick = () => navigate(`/items/${item.id}`);

      popupContainer.append(badge, title, loc, btn);
      marker.bindPopup(popupContainer);
      marker.addTo(group);
    });

    if (validCoords.length > 0) {
      map.fitBounds(validCoords, { padding: [36, 36], maxZoom: 14 });
    }
  }, [items, navigate]);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5EAF0] bg-[#F7F9FC] px-4 py-2.5 text-xs">
        <span className="font-semibold text-[#14243A]">
          Public Recovery Map ({items.length} plotted items)
        </span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#64748B]">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-600" aria-hidden="true" />
            Lost
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#64748B]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0E9F6E]" aria-hidden="true" />
            Found
          </span>
        </div>
      </div>
      <div
        ref={containerRef}
        className="h-[460px] w-full"
        aria-label="Interactive OpenStreetMap showing public lost and found reports"
      />
    </div>
  );
}
