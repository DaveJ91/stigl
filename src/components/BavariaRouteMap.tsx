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
import { assetPath } from "@/lib/assets";
import { getUi } from "@/lib/i18n";

interface BavariaRouteMapProps {
  route: BavariaRoute;
  currentKm: number;
  locale: Locale;
  expandedDefault?: boolean;
  onPoiDiscovered?: (poiId: string) => void;
  discoveredPoiIds?: string[];
}

type TileStyle = "berann" | "topo" | "wander";

const TILE_CONFIG: Record<
  TileStyle,
  {
    url: string;
    attribution: string;
    maxZoom: number;
    filterClass: string;
    tileOpacity?: number;
  }
> = {
  berann: {
    // OpenTopoMap sits subtly behind the geo-referenced Berann painting for seamless edges outside Südbayern
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution:
      'Heinrich-Berann-Stil Panorama · Geodaten © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
    maxZoom: 13,
    filterClass: "stigl-map-berann",
    tileOpacity: 0.72,
  },
  topo: {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · <a href="https://opentopomap.org" target="_blank" rel="noreferrer">OpenTopoMap</a>',
    maxZoom: 15,
    filterClass: "stigl-map-topo",
    tileOpacity: 1,
  },
  wander: {
    url: "https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png",
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · CyclOSM',
    maxZoom: 16,
    filterClass: "stigl-map-wander",
    tileOpacity: 1,
  },
};

/**
 * Calibrated geographic bounds matching the hand-painted Berann Südbayern panorama:
 * Bodensee (lower-left) -> Augsburg -> Ammersee -> Starnberger See -> München -> Chiemsee -> Königssee.
 */
const BERANN_IMAGE_BOUNDS: L.LatLngBoundsExpression = [
  [47.24, 9.4],
  [48.65, 13.35],
];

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
  const berannOverlayRef = useRef<L.ImageOverlay | null>(null);
  const baseRouteGroupRef = useRef<L.LayerGroup | null>(null);
  const dynamicProgressGroupRef = useRef<L.LayerGroup | null>(null);
  const traveledBgRef = useRef<L.Polyline | null>(null);
  const traveledDashRef = useRef<L.Polyline | null>(null);
  const wayfinderMarkerRef = useRef<L.Marker | null>(null);
  const checkpointMarkersRef = useRef<
    Array<{ km: number; reached: boolean; marker: L.CircleMarker }>
  >([]);
  const poiLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const poiMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const renderedKmRef = useRef<number>(currentKm);
  const onPoiDiscoveredRef = useRef(onPoiDiscovered);
  onPoiDiscoveredRef.current = onPoiDiscovered;

  const [tileStyle, setTileStyle] = useState<TileStyle>("berann");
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
      maxZoom: 13.5,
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
      opacity: cfg.tileOpacity ?? 1,
    }).addTo(map);

    // Geo-referenced Heinrich Berann hand-painted Südbayern panorama layer
    berannOverlayRef.current = L.imageOverlay(
      assetPath("/art/berann-suedbayern-map.jpg"),
      BERANN_IMAGE_BOUNDS,
      { opacity: 1, interactive: false }
    ).addTo(map);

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
      berannOverlayRef.current = null;
      baseRouteGroupRef.current = null;
      dynamicProgressGroupRef.current = null;
      poiLayerGroupRef.current = null;
      poiMarkersRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Render & update all 22 illustrated Bavarian countryside POIs in-place so open postcard popups stay open!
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

      const popupHtml = `<div style="min-width:195px;max-width:240px">
          <div style="display:flex;align-items:center;gap:8px">
            <div style="width:32px;height:32px;flex-shrink:0">${poi.svg}</div>
            <div>
              <div style="font-weight:800;color:#153B5E;font-size:13px;line-height:1.2">${name}</div>
              <div style="color:#9A562E;font-size:11px;font-weight:700;margin-top:1px">${poi.region}</div>
            </div>
          </div>
          <div style="color:#2D3F50;font-size:11.5px;margin-top:6px;line-height:1.45">${fact}</div>
          <div style="margin-top:7px;padding-top:5px;border-top:1px solid #E6DEC8;font-size:10.5px;font-weight:700;color:#2C6B43">
            ✨ ${locale === "en" ? "Panorama stamp collected!" : "Panorama-Stempel gesammelt!"}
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

  // Switch tile / Berann panorama overlay cleanly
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
      opacity: cfg.tileOpacity ?? 1,
    }).addTo(map);

    if (berannOverlayRef.current) {
      if (tileStyle === "berann") {
        if (!map.hasLayer(berannOverlayRef.current)) {
          berannOverlayRef.current.addTo(map);
        }
        berannOverlayRef.current.bringToFront();
      } else {
        if (map.hasLayer(berannOverlayRef.current)) {
          map.removeLayer(berannOverlayRef.current);
        }
      }
    }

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

  // Render static full base road route in warm Berann alpine cartography style
  useEffect(() => {
    const group = baseRouteGroupRef.current;
    if (!group) return;
    group.clearLayers();

    // Soft dark-spruce shadow casing
    L.polyline(route.waypoints, {
      color: "#162C42",
      weight: 9.5,
      opacity: 0.34,
      lineCap: "round",
      lineJoin: "round",
      smoothFactor: 1,
    }).addTo(group);

    // Warm parchment cream road casing
    L.polyline(route.waypoints, {
      color: "#FFFDF8",
      weight: 6.5,
      opacity: 0.94,
      lineCap: "round",
      lineJoin: "round",
      smoothFactor: 1,
    }).addTo(group);

    // Unvisited scenic alpine road dashes
    L.polyline(route.waypoints, {
      color: "#153B5E",
      weight: 3.1,
      opacity: 0.62,
      dashArray: "6 7",
      lineCap: "round",
      lineJoin: "round",
      smoothFactor: 1,
    }).addTo(group);

    // Initialize persistent progress layers once per route (zero DOM churn during 60fps glide!)
    const dynGroup = dynamicProgressGroupRef.current;
    if (!dynGroup) return;
    dynGroup.clearLayers();

    const startPos = interpolateRoutePosition(route, renderedKmRef.current);

    traveledBgRef.current = L.polyline(
      renderedKmRef.current > 0 ? startPos.traveledWaypoints : [],
      {
        color: "#B83B3B",
        weight: 7.2,
        opacity: 0.96,
        lineCap: "round",
        lineJoin: "round",
        smoothFactor: 1,
      }
    ).addTo(dynGroup);

    traveledDashRef.current = L.polyline(
      renderedKmRef.current > 0 ? startPos.traveledWaypoints : [],
      {
        color: "#FFD86B",
        weight: 3.1,
        opacity: 0.98,
        dashArray: "8 6",
        className: "stigl-marching-trail",
        lineCap: "round",
        lineJoin: "round",
        smoothFactor: 1,
      }
    ).addTo(dynGroup);

    checkpointMarkersRef.current = route.checkpoints.map((cp) => {
      const isReached = renderedKmRef.current >= cp.km;
      const marker = L.circleMarker([cp.lat, cp.lon], {
        radius: isReached ? 7 : 5.5,
        color: "#FFFDF8",
        weight: 2.2,
        fillColor: isReached ? "#D4962A" : "#153B5E",
        fillOpacity: 1,
      }).addTo(dynGroup);

      marker.bindPopup(
        `<div style="min-width:170px">
          <div style="font-weight:700;color:#153B5E;font-size:13px">${cp.name}</div>
          <div style="color:#9A562E;font-size:11px;font-weight:600;margin-top:2px">${cp.region} · ${cp.km} km · ${cp.elevationM.toLocaleString("de-DE")} m</div>
          <div style="color:#2D3F50;font-size:11.5px;margin-top:4px">${cp.note}</div>
        </div>`
      );
      return { km: cp.km, reached: isReached, marker };
    });

    const wayfinderIcon = L.divIcon({
      className: "",
      html: `<div class="stigl-wayfinder">
        <div class="stigl-wayfinder-ring"></div>
        <div class="stigl-wayfinder-core">
          <svg viewBox="0 0 24 24" width="15" height="15">
            <polygon points="12,3 20,12 12,21 4,12" fill="#FFD86B" stroke="#153B5E" stroke-width="1.5"/>
            <circle cx="12" cy="12" r="3" fill="#153B5E"/>
          </svg>
        </div>
      </div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });

    wayfinderMarkerRef.current = L.marker([startPos.lat, startPos.lon], {
      icon: wayfinderIcon,
      zIndexOffset: 1000,
    }).addTo(dynGroup);
  }, [route]);

  // Smooth 60fps in-place road gliding animation (zero layer teardown/recreation!)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const startKm = renderedKmRef.current;
    const endKm = currentKm;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateProgressInPlace = (kmVal: number) => {
      const { lat, lon, traveledWaypoints } = interpolateRoutePosition(
        route,
        kmVal
      );

      const linePts = kmVal > 0 && traveledWaypoints.length >= 2 ? traveledWaypoints : [];
      traveledBgRef.current?.setLatLngs(linePts);
      traveledDashRef.current?.setLatLngs(linePts);
      wayfinderMarkerRef.current?.setLatLng([lat, lon]);

      for (const entry of checkpointMarkersRef.current) {
        const shouldReach = kmVal >= entry.km;
        if (shouldReach !== entry.reached) {
          entry.reached = shouldReach;
          entry.marker.setStyle({
            radius: shouldReach ? 7 : 5.5,
            fillColor: shouldReach ? "#D4962A" : "#153B5E",
          });
        }
      }
    };

    if (reduced || Math.abs(endKm - startKm) < 0.5) {
      renderedKmRef.current = endKm;
      updateProgressInPlace(endKm);
      return;
    }

    const duration = 780;
    const t0 = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = startKm + (endKm - startKm) * eased;
      renderedKmRef.current = val;
      updateProgressInPlace(val);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        renderedKmRef.current = endKm;
        if (focusMode === "position" && endKm > 0) {
          const { lat, lon } = interpolateRoutePosition(route, endKm);
          map.flyTo([lat, lon], 10.5, { duration: 0.65 });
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
    berann: locale === "en" ? "Berann Panorama" : "Berann-Panorama",
    topo: ui.mapTopo,
    wander: ui.mapWander,
  };

  const discoveredCount = discoveredPoiIds.length;
  const totalPois = CARTOONY_POIS.length;

  return (
    <div className="rounded-2xl border-2 border-[#C8B99D] heimat-paper overflow-hidden shadow-[0_10px_30px_rgba(21,59,94,0.08)]">
      {/* Warm Berann Parchment Map Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#F2EBD9] border-b border-[#D8CCB6]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#153B5E] text-white shrink-0 shadow-xs">
            <Mountain className="h-4 w-4 text-[#FFD86B]" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-serif-display text-xs sm:text-sm font-bold text-[#153B5E] truncate">
                {route.name}
              </span>
              <span
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#FFFDF8] border border-[#D4962A]/45 text-[10px] font-bold text-[#7C500A] shrink-0"
                title={
                  locale === "en"
                    ? "Tap the countryside icons on the Berann panorama to collect stamps!"
                    : "Tippe auf die Panorama-Symbole zum Sammeln von Entdecker-Stempeln!"
                }
              >
                <Sparkles className="h-2.5 w-2.5 text-[#D4962A]" />
                {discoveredCount}/{totalPois}
              </span>
            </div>
            <div className="text-[11px] text-[#4E5F6E] truncate">
              {ui.mapReached}{" "}
              <strong className="text-[#162C42]">{reached.name}</strong> (
              {currentKm} / {route.maxKm} km)
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Camera Focus Controls */}
          <div className="inline-flex rounded-lg border border-[#D8CCB6] bg-[#FFFDF8] p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => handleFocus("all")}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                focusMode === "all"
                  ? "bg-[#153B5E] text-white"
                  : "text-[#162C42] hover:bg-[#F2EBD9]"
              }`}
            >
              {ui.mapSouthBavaria}
            </button>
            <button
              type="button"
              onClick={() => handleFocus("oberland")}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                focusMode === "oberland"
                  ? "bg-[#153B5E] text-white"
                  : "text-[#162C42] hover:bg-[#F2EBD9]"
              }`}
            >
              {ui.mapOberland}
            </button>
            <button
              type="button"
              onClick={() => handleFocus("position")}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer inline-flex items-center gap-1 ${
                focusMode === "position"
                  ? "bg-[#153B5E] text-white"
                  : "text-[#162C42] hover:bg-[#F2EBD9]"
              }`}
            >
              <Compass className="h-3 w-3" />
              {ui.mapPosition}
            </button>
          </div>

          {/* 3-Way Map Style Switcher: Berann Panorama | Alpen-Topo | Wanderkarte */}
          <div className="inline-flex items-center rounded-lg border border-[#D8CCB6] bg-[#FFFDF8] p-0.5 text-[11px] font-medium">
            <Layers className="h-3 w-3 text-[#2C6B43] ml-1.5 mr-1 hidden sm:block" />
            {(["berann", "topo", "wander"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTileStyle(key)}
                className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                  tileStyle === key
                    ? "bg-[#2C6B43] text-white"
                    : "text-[#162C42] hover:bg-[#F2EBD9]"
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
            className="inline-flex items-center justify-center h-7 w-7 rounded-lg border border-[#D8CCB6] bg-[#FFFDF8] text-[#153B5E] hover:bg-[#F2EBD9] transition-colors cursor-pointer"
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

      {/* Interactive Geo-Referenced Heinrich Berann Panorama Map Container */}
      <div
        className={`relative w-full transition-all duration-300 overflow-hidden ${activeCfg.filterClass} ${
          expanded ? "h-[480px] sm:h-[580px]" : "h-[330px] sm:h-[420px]"
        }`}
      >
        <div ref={containerRef} className="w-full h-full" />

        {/* Ambient Alpine Clouds & Soaring Golden Eagle (fades out cleanly while a popup is open) */}
        <svg
          viewBox="0 0 800 120"
          className={`pointer-events-none absolute top-0 left-0 right-0 z-[440] w-full h-20 transition-opacity duration-200 ${
            popupOpen ? "opacity-0" : "opacity-75"
          }`}
          preserveAspectRatio="xMidYMin slice"
          aria-hidden="true"
        >
          <g className="map-cloud-a" fill="#FFFDF8" fillOpacity="0.62">
            <path d="M90 26 C90 19 100 15 108 19 C114 10 130 10 136 19 C145 18 152 24 150 30 L90 30 Z" />
          </g>
          <g className="map-cloud-b" fill="#FFFDF8" fillOpacity="0.54">
            <path d="M560 22 C560 15 569 12 576 15 C581 8 594 9 599 16 C606 15 612 20 610 26 L560 26 Z" />
          </g>
          <g className="map-eagle" fill="#3B2416" fillOpacity="0.68">
            <path d="M360 40 Q367 33 375 39 Q383 33 390 40 Q383 38 375 42 Q367 38 360 40 Z" />
          </g>
        </svg>

        {/* Subtle Antique Berann Compass Rose Watermark (top-right corner) */}
        <svg
          viewBox="0 0 64 64"
          className={`pointer-events-none absolute top-2.5 right-2.5 z-[445] w-11 h-11 transition-opacity duration-200 ${
            popupOpen ? "opacity-0" : "opacity-85"
          }`}
          aria-hidden="true"
        >
          <circle cx="32" cy="32" r="28" fill="#FFFDF8" fillOpacity="0.72" stroke="#9A562E" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="23" fill="none" stroke="#9A562E" strokeWidth="0.7" strokeDasharray="2 2" />
          <polygon points="32,8 36,32 32,27 28,32" fill="#B83B3B" />
          <polygon points="32,56 36,32 32,37 28,32" fill="#153B5E" />
          <polygon points="8,32 32,28 27,32 32,36" fill="#153B5E" />
          <polygon points="56,32 32,28 37,32 32,36" fill="#153B5E" />
          <circle cx="32" cy="32" r="3" fill="#D4962A" stroke="#153B5E" strokeWidth="1" />
        </svg>

        {/* Warm Classic Panorama Frame Vignette */}
        <div
          className="pointer-events-none absolute inset-0 z-[450] rounded-b-2xl"
          style={{
            boxShadow:
              "inset 0 0 28px rgba(22, 44, 66, 0.2), inset 0 0 0 2px rgba(255, 253, 248, 0.45)",
          }}
        />
      </div>
    </div>
  );
}
