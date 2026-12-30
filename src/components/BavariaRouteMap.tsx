"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Compass, Layers, Maximize2, Minimize2, Mountain } from "lucide-react";
import type { BavariaRoute, Locale } from "@/types/game";
import { getReachedCheckpoint, interpolateRoutePosition } from "@/data/routes";
import { getUi } from "@/lib/i18n";

interface BavariaRouteMapProps {
  route: BavariaRoute;
  currentKm: number;
  locale: Locale;
  expandedDefault?: boolean;
}

type TileStyle = "atlas" | "topo" | "wander";

const TILE_CONFIG: Record<
  TileStyle,
  {
    url: string;
    attribution: string;
    maxZoom: number;
    filterClass: string;
  }
> = {
  atlas: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}",
    attribution:
      "© National Geographic, Esri, Garmin, HERE, UNEP-WCMC, OpenStreetMap",
    maxZoom: 12,
    filterClass: "stigl-map-atlas",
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
  [47.24, 9.56],
  [48.46, 13.14],
];

const OBERLAND_BOUNDS: L.LatLngBoundsExpression = [
  [47.46, 10.95],
  [48.18, 12.18],
];

interface IllustratedLandmark {
  name: string;
  subtitle: string;
  lat: number;
  lon: number;
  svg: string;
}

const ILLUSTRATED_LANDMARKS: IllustratedLandmark[] = [
  {
    name: "Frauenkirche · München",
    subtitle: "519 m · Twin domes of Munich",
    lat: 48.1386,
    lon: 11.5736,
    svg: `<svg viewBox="0 0 32 32" width="28" height="28">
      <circle cx="16" cy="16" r="14.5" fill="#FFFDF7" stroke="#004B87" stroke-width="1.8"/>
      <rect x="8.5" y="16" width="15" height="9" rx="1" fill="#C96F53"/>
      <rect x="10" y="9" width="4.5" height="15" fill="#D57B5E"/>
      <path d="M10 9.5 C10 6 12.25 4.8 12.25 4 C12.25 4.8 14.5 6 14.5 9.5 Z" fill="#2E8B57"/>
      <rect x="17.5" y="9" width="4.5" height="15" fill="#C46A4E"/>
      <path d="M17.5 9.5 C17.5 6 19.75 4.8 19.75 4 C19.75 4.8 22 6 22 9.5 Z" fill="#237047"/>
    </svg>`,
  },
  {
    name: "Perlachturm · Augsburg",
    subtitle: "494 m · Fuggerstadt am Lech",
    lat: 48.3689,
    lon: 10.8986,
    svg: `<svg viewBox="0 0 32 32" width="24" height="24">
      <circle cx="16" cy="16" r="14.5" fill="#FFFDF7" stroke="#004B87" stroke-width="1.8"/>
      <rect x="12.5" y="11" width="7" height="13.5" fill="#E8D7B9" stroke="#7A5A3E" stroke-width="0.8"/>
      <path d="M11.5 11.5 C12 7.5 16 5.5 16 4.5 C16 5.5 20 7.5 20.5 11.5 Z" fill="#2E8B57"/>
      <circle cx="16" cy="15" r="1.5" fill="#004B87"/>
    </svg>`,
  },
  {
    name: "Leuchtturm · Lindau (Bodensee)",
    subtitle: "401 m · Lake Constance Harbour Island",
    lat: 47.5435,
    lon: 9.6838,
    svg: `<svg viewBox="0 0 32 32" width="24" height="24">
      <circle cx="16" cy="16" r="14.5" fill="#E8F6FD" stroke="#008CD2" stroke-width="1.8"/>
      <path d="M4 22 Q16 19 28 22 L28 28 L4 28 Z" fill="#008CD2"/>
      <polygon points="13,22 14.5,10 17.5,10 19,22" fill="#FFFDF7" stroke="#7A5A3E" stroke-width="0.8"/>
      <rect x="14" y="8" width="4" height="2.5" fill="#E2A528"/>
      <polygon points="13.5,8 16,5 18.5,8" fill="#C94B4B"/>
    </svg>`,
  },
  {
    name: "Schloss Neuschwanstein · Füssen",
    subtitle: "965 m · Fairytale Castle in Ostallgäu",
    lat: 47.5576,
    lon: 10.7498,
    svg: `<svg viewBox="0 0 32 32" width="26" height="26">
      <circle cx="16" cy="16" r="14.5" fill="#FFFDF7" stroke="#004B87" stroke-width="1.8"/>
      <rect x="9" y="16" width="14" height="8" fill="#FFFFFF" stroke="#475569" stroke-width="0.8"/>
      <rect x="10.5" y="10" width="3.8" height="14" fill="#FFFFFF" stroke="#475569" stroke-width="0.7"/>
      <polygon points="9.8,10.5 12.4,5.5 15,10.5" fill="#004B87"/>
      <rect x="18.5" y="12" width="3.5" height="12" fill="#FFFFFF" stroke="#475569" stroke-width="0.7"/>
      <polygon points="18,12.5 20.25,8 22.5,12.5" fill="#004B87"/>
    </svg>`,
  },
  {
    name: "Zugspitze · 2.962 m",
    subtitle: "Germany's Highest Peak · Werdenfels",
    lat: 47.4211,
    lon: 10.9854,
    svg: `<svg viewBox="0 0 32 32" width="27" height="27">
      <circle cx="16" cy="16" r="14.5" fill="#EFF6FC" stroke="#E2A528" stroke-width="2"/>
      <polygon points="5,24 16,10 27,24" fill="#355B7D"/>
      <polygon points="16,10 11.5,16 14.5,14.5 17,16.5 20.5,15.5" fill="#FFFFFF"/>
      <line x1="16" y1="10" x2="16" y2="4.5" stroke="#E2A528" stroke-width="2" stroke-linecap="round"/>
      <line x1="13.5" y1="6.8" x2="18.5" y2="6.8" stroke="#E2A528" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    name: "Oberland · Tegernsee & Schliersee",
    subtitle: "747 m · Farmhouses, Alpine Meadows & Peaks",
    lat: 47.716,
    lon: 11.737,
    svg: `<svg viewBox="0 0 32 32" width="25" height="25">
      <circle cx="16" cy="16" r="14.5" fill="#ECF8F1" stroke="#2E8B57" stroke-width="1.8"/>
      <rect x="8.5" y="15" width="15" height="8.5" rx="1" fill="#FFFDF7" stroke="#6E3F24" stroke-width="0.9"/>
      <polygon points="6.5,15.5 16,8.5 25.5,15.5" fill="#8C5230"/>
      <line x1="10" y1="18" x2="22" y2="18" stroke="#D94B5A" stroke-width="2" stroke-dasharray="2 2"/>
      <rect x="14.2" y="19.5" width="3.6" height="4" fill="#6E3F24"/>
    </svg>`,
  },
  {
    name: "St. Bartholomä · Königssee",
    subtitle: "603 m · Berchtesgaden National Park",
    lat: 47.545,
    lon: 12.972,
    svg: `<svg viewBox="0 0 32 32" width="26" height="26">
      <circle cx="16" cy="16" r="14.5" fill="#E8F6FD" stroke="#D94B5A" stroke-width="1.8"/>
      <rect x="8.5" y="16" width="15" height="8" rx="1" fill="#FFFFFF" stroke="#64748B" stroke-width="0.8"/>
      <circle cx="12.5" cy="14.2" r="2.7" fill="#D94B5A"/>
      <circle cx="19.5" cy="12.8" r="3" fill="#D94B5A"/>
      <line x1="19.5" y1="9.8" x2="19.5" y2="7.5" stroke="#E2A528" stroke-width="1.4"/>
    </svg>`,
  },
];

export default function BavariaRouteMap({
  route,
  currentKm,
  locale,
  expandedDefault = false,
}: BavariaRouteMapProps) {
  const ui = getUi(locale);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const baseRouteGroupRef = useRef<L.LayerGroup | null>(null);
  const dynamicProgressGroupRef = useRef<L.LayerGroup | null>(null);
  const renderedKmRef = useRef<number>(currentKm);

  const [tileStyle, setTileStyle] = useState<TileStyle>("atlas");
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

    map.fitBounds(REGION_BOUNDS, { padding: [16, 16] });

    L.control
      .scale({ imperial: false, maxWidth: 140, position: "bottomleft" })
      .addTo(map);

    const cfg = TILE_CONFIG[tileStyle];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);

    // Static illustrated Bavarian landmarks pinned at true GPS coordinates
    const lmGroup = L.layerGroup().addTo(map);
    for (const lm of ILLUSTRATED_LANDMARKS) {
      const icon = L.divIcon({
        className: "stigl-landmark-pin",
        html: lm.svg,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      L.marker([lm.lat, lm.lon], { icon, zIndexOffset: 250 })
        .addTo(lmGroup)
        .bindPopup(
          `<div style="min-width:155px">
            <div style="font-weight:700;color:#004B87;font-size:12.5px">${lm.name}</div>
            <div style="color:#475569;font-size:11px;margin-top:2px">${lm.subtitle}</div>
          </div>`
        );
    }

    baseRouteGroupRef.current = L.layerGroup().addTo(map);
    dynamicProgressGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      baseRouteGroupRef.current = null;
      dynamicProgressGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  // Invalidate size on expand/collapse
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 230);
    return () => window.clearTimeout(timer);
  }, [expanded]);

  // Render static full base road route when route changes
  useEffect(() => {
    const group = baseRouteGroupRef.current;
    if (!group) return;
    group.clearLayers();

    L.polyline(route.waypoints, {
      color: "#092742",
      weight: 9,
      opacity: 0.22,
      lineCap: "round",
      lineJoin: "round",
      smoothFactor: 1,
    }).addTo(group);

    L.polyline(route.waypoints, {
      color: "#FFFDF7",
      weight: 6.8,
      opacity: 0.92,
      lineCap: "round",
      lineJoin: "round",
      smoothFactor: 1,
    }).addTo(group);

    L.polyline(route.waypoints, {
      color: "#004B87",
      weight: 3,
      opacity: 0.45,
      dashArray: "5 7",
      lineCap: "round",
      lineJoin: "round",
      smoothFactor: 1,
    }).addTo(group);
  }, [route]);

  // Smooth physics-eased road gliding animation whenever currentKm updates!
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
        L.polyline(traveledWaypoints, {
          color: "#004B87",
          weight: 6.2,
          opacity: 0.95,
          lineCap: "round",
          lineJoin: "round",
          smoothFactor: 1,
        }).addTo(group);

        L.polyline(traveledWaypoints, {
          color: "#FFD65A",
          weight: 2.6,
          opacity: 0.95,
          lineCap: "round",
          lineJoin: "round",
          smoothFactor: 1,
        }).addTo(group);
      }

      for (const cp of route.checkpoints) {
        const isReached = kmVal >= cp.km;
        const marker = L.circleMarker([cp.lat, cp.lon], {
          radius: isReached ? 6.5 : 5,
          color: "#FFFFFF",
          weight: 2,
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

      const wayfinderIcon = L.divIcon({
        className: "",
        html: `<div class="stigl-wayfinder">
          <div class="stigl-wayfinder-ring"></div>
          <div class="stigl-wayfinder-core"><div class="stigl-wayfinder-diamond"></div></div>
        </div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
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

    const duration = 760;
    const t0 = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      // Cubic-out physical deceleration along the mountain road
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
      map.flyToBounds(REGION_BOUNDS, { padding: [16, 16], duration: 0.65 });
    } else if (mode === "oberland") {
      map.flyToBounds(OBERLAND_BOUNDS, { padding: [12, 12], duration: 0.65 });
    } else {
      const { lat, lon } = interpolateRoutePosition(route, currentKm);
      map.flyTo([lat, lon], 10, { duration: 0.65 });
    }
  };

  const activeCfg = TILE_CONFIG[tileStyle];
  const styleLabels: Record<TileStyle, string> = {
    atlas: ui.mapAtlas,
    topo: ui.mapTopo,
    wander: ui.mapWander,
  };

  return (
    <div className="rounded-2xl border border-[#004B87]/18 bg-white overflow-hidden shadow-xs">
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
            {(["atlas", "topo", "wander"] as const).map((key) => (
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

      {/* Real Illustrated Leaflet Map Container */}
      <div
        className={`relative w-full transition-all duration-200 ${activeCfg.filterClass} ${
          expanded ? "h-[390px] sm:h-[460px]" : "h-[240px] sm:h-[280px]"
        }`}
      >
        <div ref={containerRef} className="w-full h-full" />
        <div
          className="pointer-events-none absolute inset-0 z-[450] rounded-b-2xl"
          style={{
            boxShadow: "inset 0 0 24px rgba(15, 36, 56, 0.14)",
          }}
        />
      </div>
    </div>
  );
}
