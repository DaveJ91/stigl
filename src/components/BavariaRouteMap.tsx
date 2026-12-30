"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Compass, Layers, Maximize2, Minimize2, Mountain } from "lucide-react";
import type { BavariaRoute } from "@/types/game";
import { getReachedCheckpoint, interpolateRoutePosition } from "@/data/routes";

interface BavariaRouteMapProps {
  route: BavariaRoute;
  currentKm: number;
  expandedDefault?: boolean;
}

type TileStyle = "topo" | "clean";

const TILE_CONFIG: Record<
  TileStyle,
  { url: string; attribution: string; label: string; maxZoom: number }
> = {
  topo: {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · <a href="https://opentopomap.org" target="_blank" rel="noreferrer">OpenTopoMap</a>',
    label: "Alpen-Topo",
    maxZoom: 15,
  },
  clean: {
    url: "https://tile.openstreetmap.de/{z}/{x}/{y}.png",
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> (OSM.de)',
    label: "Klare Karte",
    maxZoom: 17,
  },
};

// True Southern Bavaria + Allgäu/Bodensee + Augsburg + Austrian borderlands bounds
const REGION_BOUNDS: L.LatLngBoundsExpression = [
  [47.22, 9.55], // SW: Bodensee / Vorarlberg / Allgäu
  [48.46, 13.15], // NE: Augsburg / München / Salzburg
];

const OBERLAND_BOUNDS: L.LatLngBoundsExpression = [
  [47.46, 10.95], // Garmisch / Weilheim / Kochelsee
  [48.18, 12.18], // München / Starnberg / Herrsching / Bad Tölz / Tegernsee / Schliersee / Rosenheim
];

export default function BavariaRouteMap({
  route,
  currentKm,
  expandedDefault = false,
}: BavariaRouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const routeLayerGroupRef = useRef<L.LayerGroup | null>(null);

  const [tileStyle, setTileStyle] = useState<TileStyle>("topo");
  const [expanded, setExpanded] = useState(expandedDefault);
  const [focusMode, setFocusMode] = useState<"all" | "oberland" | "position">(
    "all"
  );

  const reached = getReachedCheckpoint(route, currentKm);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
      minZoom: 7,
      maxZoom: 14,
    });

    map.fitBounds(REGION_BOUNDS, { padding: [18, 18] });

    L.control.scale({ imperial: false, maxWidth: 140, position: "bottomleft" }).addTo(map);

    const cfg = TILE_CONFIG[tileStyle];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);

    routeLayerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      routeLayerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch map tile style cleanly
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const cfg = TILE_CONFIG[tileStyle];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
  }, [tileStyle]);

  // Invalidate size when expanded height toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [expanded]);

  // Render route polyline, checkpoints, and animated wayfinder
  useEffect(() => {
    const map = mapRef.current;
    const group = routeLayerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const { lat, lon, traveledWaypoints } = interpolateRoutePosition(
      route,
      currentKm
    );

    // 1. White casing for crisp legibility over topo/roads
    L.polyline(route.waypoints, {
      color: "#FFFFFF",
      weight: 8,
      opacity: 0.85,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(group);

    // 2. Full unvisited dashed route
    L.polyline(route.waypoints, {
      color: "#004B87",
      weight: 3.5,
      opacity: 0.38,
      dashArray: "7 8",
      lineCap: "round",
      lineJoin: "round",
    }).addTo(group);

    // 3. Illuminated traveled progress path
    if (currentKm > 0 && traveledWaypoints.length >= 2) {
      L.polyline(traveledWaypoints, {
        color: "#008CD2",
        weight: 5,
        opacity: 0.96,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(group);
    }

    // 4. Checkpoint markers with interactive Bavarian popups
    for (const cp of route.checkpoints) {
      const isReached = currentKm >= cp.km;
      const marker = L.circleMarker([cp.lat, cp.lon], {
        radius: isReached ? 7.5 : 6,
        color: "#FFFFFF",
        weight: 2.2,
        fillColor: isReached ? "#E2A528" : "#004B87",
        fillOpacity: 1,
      }).addTo(group);

      marker.bindPopup(
        `<div style="min-width:165px">
          <div style="font-weight:700;color:#004B87;font-size:13px">${cp.name}</div>
          <div style="color:#008CD2;font-size:11px;font-weight:600;margin-top:2px">${cp.region} · ${cp.km} km · ${cp.elevationM.toLocaleString("de-DE")} m</div>
          <div style="color:#475569;font-size:11.5px;margin-top:4px">${cp.note}</div>
        </div>`
      );
    }

    // 5. Pulsing Bavarian Wayfinder at current exact position
    const wayfinderIcon = L.divIcon({
      className: "",
      html: `<div class="stigl-wayfinder">
        <div class="stigl-wayfinder-ring"></div>
        <div class="stigl-wayfinder-core"><div class="stigl-wayfinder-diamond"></div></div>
      </div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    L.marker([lat, lon], { icon: wayfinderIcon, zIndexOffset: 1000 })
      .addTo(group)
      .bindPopup(
        `<div style="font-weight:700;color:#004B87;font-size:13px">Aktuelle Position · ${currentKm} km</div>
         <div style="color:#475569;font-size:11.5px">Zuletzt erreicht: ${reached.name}</div>`
      );

    if (focusMode === "position" && currentKm > 0) {
      map.flyTo([lat, lon], 10, { duration: 0.7 });
    }
  }, [route, currentKm, reached.name, focusMode]);

  const handleFocus = (mode: "all" | "oberland" | "position") => {
    setFocusMode(mode);
    const map = mapRef.current;
    if (!map) return;

    if (mode === "all") {
      map.flyToBounds(REGION_BOUNDS, { padding: [18, 18], duration: 0.65 });
    } else if (mode === "oberland") {
      map.flyToBounds(OBERLAND_BOUNDS, { padding: [14, 14], duration: 0.65 });
    } else {
      const { lat, lon } = interpolateRoutePosition(route, currentKm);
      map.flyTo([lat, lon], 10, { duration: 0.65 });
    }
  };

  return (
    <div className="rounded-2xl border border-[#004B87]/15 bg-white overflow-hidden">
      {/* Compact Map Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#EFF6FC] border-b border-[#004B87]/10">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#004B87] text-white shrink-0">
            <Mountain className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#004B87] truncate">
              {route.name}
            </div>
            <div className="text-[11px] text-[#475569] truncate">
              Erreicht: <strong className="text-[#0F2438]">{reached.name}</strong> ({currentKm} / {route.maxKm} km)
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Camera Focus Controls */}
          <div className="inline-flex rounded-lg border border-[#004B87]/15 bg-white p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => handleFocus("all")}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                focusMode === "all"
                  ? "bg-[#004B87] text-white"
                  : "text-[#0F2438] hover:bg-[#EFF6FC]"
              }`}
            >
              Südbayern
            </button>
            <button
              type="button"
              onClick={() => handleFocus("oberland")}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                focusMode === "oberland"
                  ? "bg-[#004B87] text-white"
                  : "text-[#0F2438] hover:bg-[#EFF6FC]"
              }`}
            >
              Oberland
            </button>
            <button
              type="button"
              onClick={() => handleFocus("position")}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1 ${
                focusMode === "position"
                  ? "bg-[#004B87] text-white"
                  : "text-[#0F2438] hover:bg-[#EFF6FC]"
              }`}
              title="Auf aktuelle Position zoomen"
            >
              <Compass className="h-3 w-3" />
              Position
            </button>
          </div>

          {/* Tile Layer Toggle */}
          <button
            type="button"
            onClick={() =>
              setTileStyle((prev) => (prev === "clean" ? "topo" : "clean"))
            }
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#004B87]/15 bg-white text-[11px] font-medium text-[#004B87] hover:bg-[#EFF6FC] transition-colors cursor-pointer"
            title="Kartenstil wechseln"
          >
            <Layers className="h-3.5 w-3.5" />
            {tileStyle === "clean" ? "Topo-Relief" : "Klare Karte"}
          </button>

          {/* Expand / Collapse Map */}
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center justify-center h-7 w-7 rounded-lg border border-[#004B87]/15 bg-white text-[#004B87] hover:bg-[#EFF6FC] transition-colors cursor-pointer"
            aria-label={expanded ? "Karte verkleinern" : "Karte vergrößern"}
          >
            {expanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Real Leaflet Interactive Map Container */}
      <div
        ref={containerRef}
        className={`w-full transition-all duration-200 ${
          expanded ? "h-[380px] sm:h-[440px]" : "h-[225px] sm:h-[260px]"
        }`}
      />
    </div>
  );
}
