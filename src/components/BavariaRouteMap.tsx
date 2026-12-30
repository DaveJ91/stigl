"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import {
  Compass,
  Layers,
  Maximize2,
  Minimize2,
  Mountain,
  Sparkles,
} from "lucide-react";
import type { BavariaRoute, Locale } from "@/types/game";
import { getReachedCheckpoint, interpolateRoutePosition } from "@/data/routes";
import { CARTOONY_POIS } from "@/data/map-pois";
import { getUi } from "@/lib/i18n";

interface BavariaRouteMapProps {
  route: BavariaRoute;
  currentKm: number;
  locale: Locale;
  expandedDefault?: boolean;
  onPoiDiscovered?: (poiId: string) => void;
  discoveredPoiIds?: string[];
}

type TileStyle = "storybook" | "topo" | "wander";

const TILE_CONFIG: Record<
  TileStyle,
  {
    url: string;
    attribution: string;
    maxZoom: number;
    filterClass: string;
  }
> = {
  storybook: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}",
    attribution:
      "© National Geographic, Esri, Garmin, HERE, UNEP-WCMC, OpenStreetMap",
    maxZoom: 12,
    filterClass: "stigl-map-storybook",
  },
  topo: {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · <a href="https://opentopomap.org" target="_blank" rel="noreferrer">OpenTopoMap</a>',
    maxZoom: 15,
    filterClass: "stigl-map-topo",
  },
  wander: {
    url: "https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png",
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · CyclOSM',
    maxZoom: 16,
    filterClass: "stigl-map-wander",
  },
};

const REGION_BOUNDS: L.LatLngBoundsExpression = [
  [47.34, 9.75],
  [48.32, 12.96],
];

const OBERLAND_BOUNDS: L.LatLngBoundsExpression = [
  [47.52, 10.92],
  [48.18, 12.16],
];

const DEFAULT_CENTER: L.LatLngExpression = [47.84, 11.45];
const DEFAULT_ZOOM = 9;

export default function BavariaRouteMap({
  route,
  currentKm,
  locale,
  expandedDefault = false,
  onPoiDiscovered,
  discoveredPoiIds = [],
}: BavariaRouteMapProps) {
  const ui = getUi(locale);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const baseRouteGroupRef = useRef<L.LayerGroup | null>(null);
  const dynamicProgressGroupRef = useRef<L.LayerGroup | null>(null);
  const poiLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const poiMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const renderedKmRef = useRef<number>(currentKm);
  const onPoiDiscoveredRef = useRef(onPoiDiscovered);
  onPoiDiscoveredRef.current = onPoiDiscovered;

  const [tileStyle, setTileStyle] = useState<TileStyle>("storybook");
  const [expanded, setExpanded] = useState(expandedDefault);
  const [popupOpen, setPopupOpen] = useState(false);
  const [focusMode, setFocusMode] = useState<"all" | "oberland" | "position">(
    "oberland"
  );

  const reached = getReachedCheckpoint(route, currentKm);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
      minZoom: 7.5,
      maxZoom: 14,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
    });

    map.setView(DEFAULT_CENTER, DEFAULT_ZOOM);

    L.control
      .scale({ imperial: false, maxWidth: 140, position: "bottomleft" })
      .addTo(map);

    const cfg = TILE_CONFIG[tileStyle];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);

    baseRouteGroupRef.current = L.layerGroup().addTo(map);
    dynamicProgressGroupRef.current = L.layerGroup().addTo(map);
    poiLayerGroupRef.current = L.layerGroup().addTo(map);
    map.on("popupopen", () => setPopupOpen(true));
    map.on("popupclose", () => setPopupOpen(false));
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      baseRouteGroupRef.current = null;
      dynamicProgressGroupRef.current = null;
      poiLayerGroupRef.current = null;
      poiMarkersRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Render & update all 18 illustrated cartoon POIs in-place so open postcard popups stay open!
  useEffect(() => {
    const group = poiLayerGroupRef.current;
    if (!group) return;

    const discoveredSet = new Set(discoveredPoiIds);
    const markerMap = poiMarkersRef.current;

    for (const poi of CARTOONY_POIS) {
      const isDiscovered = discoveredSet.has(poi.id);
      const name = locale === "en" ? poi.nameEn : poi.nameDe;
      const fact = locale === "en" ? poi.factEn : poi.factDe;
      const stampBadge = isDiscovered
        ? `<div class="stigl-poi-check">✓</div>`
        : "";

      const icon = L.divIcon({
        className: "stigl-landmark-pin",
        html: `<div class="stigl-poi-wrap ${poi.animClass}">${poi.svg}${stampBadge}</div>`,
        iconSize: [poi.size, poi.size],
        iconAnchor: [poi.size / 2, poi.size / 2],
      });

      const popupHtml = `<div style="min-width:190px;max-width:235px">
          <div style="display:flex;align-items:center;gap:8px">
            <div style="width:32px;height:32px;flex-shrink:0">${poi.svg}</div>
            <div>
              <div style="font-weight:800;color:#004B87;font-size:13px;line-height:1.2">${name}</div>
              <div style="color:#008CD2;font-size:11px;font-weight:700;margin-top:1px">${poi.region}</div>
            </div>
          </div>
          <div style="color:#334155;font-size:11.5px;margin-top:6px;line-height:1.42">${fact}</div>
          <div style="margin-top:7px;padding-top:5px;border-top:1px solid #E2E8F0;font-size:10.5px;font-weight:700;color:#2E8B57">
            ✨ ${locale === "en" ? "Map stamp collected!" : "Entdecker-Stempel gesammelt!"}
          </div>
        </div>`;

      const existing = markerMap.get(poi.id);
      if (existing) {
        existing.setIcon(icon);
        existing.setZIndexOffset(isDiscovered ? 340 : 280);
        existing.setPopupContent(popupHtml);
      } else {
        const marker = L.marker([poi.lat, poi.lon], {
          icon,
          zIndexOffset: isDiscovered ? 340 : 280,
        }).addTo(group);

        marker.bindPopup(popupHtml);
        marker.on("click", () => {
          onPoiDiscoveredRef.current?.(poi.id);
        });
        markerMap.set(poi.id, marker);
      }
    }
  }, [locale, discoveredPoiIds]);

  // Switch tile layer cleanly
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
    if (map.getZoom() > cfg.maxZoom) {
      map.setZoom(cfg.maxZoom);
    }
  }, [tileStyle]);

  // Invalidate map size on expand/collapse
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 230);
    return () => window.clearTimeout(timer);
  }, [expanded]);

  // Render static full base road route
  useEffect(() => {
    const group = baseRouteGroupRef.current;
    if (!group) return;
    group.clearLayers();

    // Soft cartoon road drop shadow
    L.polyline(route.waypoints, {
      color: "#092742",
      weight: 10.5,
      opacity: 0.24,
      lineCap: "round",
      lineJoin: "round",
      smoothFactor: 1,
    }).addTo(group);

    // Cream storybook road casing
    L.polyline(route.waypoints, {
      color: "#FFFDF7",
      weight: 7.5,
      opacity: 0.96,
      lineCap: "round",
      lineJoin: "round",
      smoothFactor: 1,
    }).addTo(group);

    // Unvisited scenic road track
    L.polyline(route.waypoints, {
      color: "#004B87",
      weight: 3.4,
      opacity: 0.5,
      dashArray: "6 8",
      lineCap: "round",
      lineJoin: "round",
      smoothFactor: 1,
    }).addTo(group);
  }, [route]);

  // Smooth physics-eased road gliding animation along the real Bavarian roads
  useEffect(() => {
    const map = mapRef.current;
    const group = dynamicProgressGroupRef.current;
    if (!map || !group) return;

    const startKm = renderedKmRef.current;
    const endKm = currentKm;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const drawProgressAt = (kmVal: number) => {
      group.clearLayers();
      const { lat, lon, traveledWaypoints } = interpolateRoutePosition(
        route,
        kmVal
      );

      if (kmVal > 0 && traveledWaypoints.length >= 2) {
        // Bold royal Bavarian road ribbon
        L.polyline(traveledWaypoints, {
          color: "#004B87",
          weight: 7,
          opacity: 0.96,
          lineCap: "round",
          lineJoin: "round",
          smoothFactor: 1,
        }).addTo(group);

        // Glowing animated gold marching-ants trail core!
        L.polyline(traveledWaypoints, {
          color: "#FFD65A",
          weight: 3.2,
          opacity: 0.98,
          dashArray: "8 6",
          className: "stigl-marching-trail",
          lineCap: "round",
          lineJoin: "round",
          smoothFactor: 1,
        }).addTo(group);
      }

      for (const cp of route.checkpoints) {
        const isReached = kmVal >= cp.km;
        const marker = L.circleMarker([cp.lat, cp.lon], {
          radius: isReached ? 7 : 5.5,
          color: "#FFFFFF",
          weight: 2.2,
          fillColor: isReached ? "#E2A528" : "#004B87",
          fillOpacity: 1,
        }).addTo(group);

        marker.bindPopup(
          `<div style="min-width:170px">
            <div style="font-weight:700;color:#004B87;font-size:13px">${cp.name}</div>
            <div style="color:#008CD2;font-size:11px;font-weight:600;margin-top:2px">${cp.region} · ${cp.km} km · ${cp.elevationM.toLocaleString("de-DE")} m</div>
            <div style="color:#475569;font-size:11.5px;margin-top:4px">${cp.note}</div>
          </div>`
        );
      }

      // Cute Bouncing Bavarian Hiker Wayfinder Token!
      const wayfinderIcon = L.divIcon({
        className: "",
        html: `<div class="stigl-wayfinder">
          <div class="stigl-wayfinder-ring"></div>
          <div class="stigl-wayfinder-core">
            <svg viewBox="0 0 24 24" width="15" height="15">
              <polygon points="12,3 20,12 12,21 4,12" fill="#FFD65A" stroke="#004B87" stroke-width="1.5"/>
              <circle cx="12" cy="12" r="3" fill="#004B87"/>
            </svg>
          </div>
        </div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      L.marker([lat, lon], { icon: wayfinderIcon, zIndexOffset: 1000 }).addTo(
        group
      );
    };

    if (reduced || Math.abs(endKm - startKm) < 1) {
      renderedKmRef.current = endKm;
      drawProgressAt(endKm);
      return;
    }

    const duration = 820;
    const t0 = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = startKm + (endKm - startKm) * eased;
      renderedKmRef.current = val;
      drawProgressAt(val);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        renderedKmRef.current = endKm;
        if (focusMode === "position" && endKm > 0) {
          const { lat, lon } = interpolateRoutePosition(route, endKm);
          map.flyTo([lat, lon], 10, { duration: 0.65 });
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [route, currentKm, focusMode]);

  const handleFocus = (mode: "all" | "oberland" | "position") => {
    setFocusMode(mode);
    const map = mapRef.current;
    if (!map) return;

    if (mode === "all") {
      map.flyToBounds(REGION_BOUNDS, { padding: [10, 10], duration: 0.65 });
    } else if (mode === "oberland") {
      map.flyToBounds(OBERLAND_BOUNDS, { padding: [10, 10], duration: 0.65 });
    } else {
      const { lat, lon } = interpolateRoutePosition(route, currentKm);
      map.flyTo([lat, lon], 10.5, { duration: 0.65 });
    }
  };

  const activeCfg = TILE_CONFIG[tileStyle];
  const styleLabels: Record<TileStyle, string> = {
    storybook: locale === "en" ? "Storybook" : "Bilderbuch",
    topo: ui.mapTopo,
    wander: ui.mapWander,
  };

  const discoveredCount = discoveredPoiIds.length;
  const totalPois = CARTOONY_POIS.length;

  return (
    <div className="rounded-2xl border-2 border-[#004B87]/20 bg-white overflow-hidden shadow-sm">
      {/* Compact Map Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#EFF6FC] border-b border-[#004B87]/12">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#004B87] text-white shrink-0 shadow-xs">
            <Mountain className="h-4 w-4 text-[#FFD65A]" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#004B87] truncate">
                {route.name}
              </span>
              <span
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#FFF8E6] border border-[#E2A528]/35 text-[10px] font-bold text-[#8C5B0A] shrink-0"
                title={
                  locale === "en"
                    ? "Tap the illustrated icons on the map to collect stamps!"
                    : "Tippe auf die illustrierten Symbole auf der Karte zum Sammeln!"
                }
              >
                <Sparkles className="h-2.5 w-2.5 text-[#E2A528]" />
                {discoveredCount}/{totalPois}
              </span>
            </div>
            <div className="text-[11px] text-[#475569] truncate">
              {ui.mapReached}{" "}
              <strong className="text-[#0F2438]">{reached.name}</strong> (
              {currentKm} / {route.maxKm} km)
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
              {ui.mapSouthBavaria}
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
              {ui.mapOberland}
            </button>
            <button
              type="button"
              onClick={() => handleFocus("position")}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1 ${
                focusMode === "position"
                  ? "bg-[#004B87] text-white"
                  : "text-[#0F2438] hover:bg-[#EFF6FC]"
              }`}
            >
              <Compass className="h-3 w-3" />
              {ui.mapPosition}
            </button>
          </div>

          {/* 3-Way Illustrated Map Style Switcher */}
          <div className="inline-flex items-center rounded-lg border border-[#004B87]/15 bg-white p-0.5 text-[11px] font-medium">
            <Layers className="h-3 w-3 text-[#008CD2] ml-1.5 mr-1 hidden sm:block" />
            {(["storybook", "topo", "wander"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTileStyle(key)}
                className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                  tileStyle === key
                    ? "bg-[#008CD2] text-white"
                    : "text-[#0F2438] hover:bg-[#EFF6FC]"
                }`}
              >
                {styleLabels[key]}
              </button>
            ))}
          </div>

          {/* Expand / Collapse Map */}
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center justify-center h-7 w-7 rounded-lg border border-[#004B87]/15 bg-white text-[#004B87] hover:bg-[#EFF6FC] transition-colors cursor-pointer"
            aria-label={
              expanded
                ? locale === "en"
                  ? "Collapse map"
                  : "Karte verkleinern"
                : locale === "en"
                  ? "Expand map"
                  : "Karte vergrößern"
            }
          >
            {expanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Real Illustrated Leaflet Map Container + Animated Cartoon Clouds & Soaring Eagle */}
      <div
        className={`relative w-full transition-all duration-300 overflow-hidden ${activeCfg.filterClass} ${
          expanded ? "h-[450px] sm:h-[520px]" : "h-[300px] sm:h-[360px]"
        }`}
      >
        <div ref={containerRef} className="w-full h-full" />

        {/* Ambient Cartoon Sky Drifting Clouds & Soaring Eagle (fades out cleanly while a postcard popup is open) */}
        <svg
          viewBox="0 0 800 120"
          className={`pointer-events-none absolute top-0 left-0 right-0 z-[440] w-full h-24 transition-opacity duration-200 ${
            popupOpen ? "opacity-0" : "opacity-80"
          }`}
          preserveAspectRatio="xMidYMin slice"
          aria-hidden="true"
        >
          <g className="map-cloud-a" fill="#FFFFFF" fillOpacity="0.68">
            <path d="M90 28 C90 20 100 16 108 20 C114 11 130 11 136 20 C145 19 152 25 150 32 L90 32 Z" />
          </g>
          <g className="map-cloud-b" fill="#FFFFFF" fillOpacity="0.58">
            <path d="M560 22 C560 15 569 12 576 15 C581 8 594 9 599 16 C606 15 612 20 610 26 L560 26 Z" />
          </g>
          <g className="map-eagle" fill="#3B2416" fillOpacity="0.65">
            <path d="M360 44 Q367 37 375 43 Q383 37 390 44 Q383 42 375 46 Q367 42 360 44 Z" />
          </g>
        </svg>

        {/* Warm Storybook Frame Vignette */}
        <div
          className="pointer-events-none absolute inset-0 z-[450] rounded-b-2xl"
          style={{
            boxShadow:
              "inset 0 0 26px rgba(15, 36, 56, 0.16), inset 0 0 0 2px rgba(255, 253, 247, 0.35)",
          }}
        />
      </div>
    </div>
  );
}
