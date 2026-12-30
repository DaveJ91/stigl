import type { BavariaRoute, RouteCheckpoint } from "../types/game";
import { ROAD_GEOMETRIES } from "./road-geometries";

export const BAVARIA_ROUTES: Record<string, BavariaRoute> = {
  alpenstrasse: {
    id: "alpenstrasse",
    name: "Deutsche Alpenstraße",
    subtitle: "Bodensee · Allgäu · Oberland · Chiemsee · Königssee",
    maxKm: 350,
    waypoints: ROAD_GEOMETRIES.alpenstrasse.points,
    checkpoints: [
      {
        name: "Lindau am Bodensee",
        region: "Bodensee",
        km: 0,
        lat: 47.5461,
        lon: 9.6844,
        elevationM: 401,
        note: "Start am Bayerischen Löwen und Leuchtturm",
      },
      {
        name: "Oberstdorf",
        region: "Allgäu",
        km: 55,
        lat: 47.4098,
        lon: 10.2797,
        elevationM: 813,
        note: "Über B308 & Oberstaufen ins Allgäuer Illertal",
      },
      {
        name: "Füssen & Neuschwanstein",
        region: "Ostallgäu",
        km: 110,
        lat: 47.568,
        lon: 10.7,
        elevationM: 808,
        note: "Über den Oberjochpass zu Forggensee & Königsschlössern",
      },
      {
        name: "Garmisch & Zugspitze",
        region: "Werdenfelser Land",
        km: 165,
        lat: 47.4921,
        lon: 11.0955,
        elevationM: 2962,
        note: "Über Kloster Ettal an den Fuß der Zugspitze",
      },
      {
        name: "Kochelsee · Bad Tölz · Tegernsee",
        region: "Oberland",
        km: 225,
        lat: 47.716,
        lon: 11.737,
        elevationM: 747,
        note: "Entlang Walchensee, Kesselberg, Isar & Schliersee",
      },
      {
        name: "Chiemsee",
        region: "Chiemgau",
        km: 285,
        lat: 47.856,
        lon: 12.346,
        elevationM: 518,
        note: "Über Bayrischzell & Sudelfeld ans Bayerische Meer",
      },
      {
        name: "Königssee & Watzmann",
        region: "Berchtesgadener Land",
        km: 350,
        lat: 47.589,
        lon: 12.989,
        elevationM: 2713,
        note: "Ziel: Über Ruhpolding bis St. Bartholomä",
      },
    ],
  },
  "augsburg-koenigssee": {
    id: "augsburg-koenigssee",
    name: "Augsburg → Seen → Königssee",
    subtitle: "Augsburg · Ammersee · Weilheim · Starnberg · München · Oberland",
    maxKm: 350,
    waypoints: ROAD_GEOMETRIES["augsburg-koenigssee"].points,
    checkpoints: [
      {
        name: "Augsburg",
        region: "Schwaben",
        km: 0,
        lat: 48.3705,
        lon: 10.8978,
        elevationM: 494,
        note: "Start am Perlachturm und Lech",
      },
      {
        name: "Herrsching & Weilheim",
        region: "Fünfseenland & Pfaffenwinkel",
        km: 65,
        lat: 48.0,
        lon: 11.174,
        elevationM: 568,
        note: "Ammersee-Promenade, Andechs und Weilheim i. OB",
      },
      {
        name: "Starnberg & München",
        region: "München & Umland",
        km: 125,
        lat: 48.1372,
        lon: 11.5755,
        elevationM: 519,
        note: "Vom Starnberger See direkt an den Marienplatz",
      },
      {
        name: "Bad Tölz & Tegernsee",
        region: "Isarwinkel & Oberland",
        km: 195,
        lat: 47.76,
        lon: 11.557,
        elevationM: 656,
        note: "Über Wolfratshausen an der Isar ins Tegernseer Tal",
      },
      {
        name: "Schliersee & Rosenheim",
        region: "Mangfalltal & Inntal",
        km: 250,
        lat: 47.856,
        lon: 12.128,
        elevationM: 447,
        note: "Vorbei am Schliersee über den Inn",
      },
      {
        name: "Chiemsee",
        region: "Chiemgau",
        km: 295,
        lat: 47.856,
        lon: 12.346,
        elevationM: 518,
        note: "Herreninsel & Fraueninsel im Blick",
      },
      {
        name: "Königssee & Watzmann",
        region: "Berchtesgadener Land",
        km: 350,
        lat: 47.589,
        lon: 12.989,
        elevationM: 2713,
        note: "Ziel im Nationalpark Berchtesgaden",
      },
    ],
  },
  "muenchen-alpenrunde": {
    id: "muenchen-alpenrunde",
    name: "Münchner Oberbayern-Runde",
    subtitle:
      "München · Starnberg · Herrsching · Weilheim · Kochelsee · Tegernsee · Königssee",
    maxKm: 350,
    waypoints: ROAD_GEOMETRIES["muenchen-alpenrunde"].points,
    checkpoints: [
      {
        name: "München",
        region: "Landeshauptstadt",
        km: 0,
        lat: 48.1372,
        lon: 11.5755,
        elevationM: 519,
        note: "Start unter den Türmen der Frauenkirche",
      },
      {
        name: "Starnberg & Herrsching",
        region: "Fünfseenland",
        km: 45,
        lat: 48.0,
        lon: 11.174,
        elevationM: 568,
        note: "Zwischen Starnberger See und Ammersee",
      },
      {
        name: "Weilheim & Garmisch",
        region: "Pfaffenwinkel & Werdenfels",
        km: 115,
        lat: 47.4921,
        lon: 11.0955,
        elevationM: 2962,
        note: "Über Staffelsee bis unter die Zugspitze",
      },
      {
        name: "Walchensee & Kochelsee",
        region: "Tölzer Land",
        km: 165,
        lat: 47.658,
        lon: 11.368,
        elevationM: 801,
        note: "Über die Kesselberg-Serpentinen ins Voralpenland",
      },
      {
        name: "Bad Tölz · Tegernsee · Schliersee",
        region: "Oberland",
        km: 220,
        lat: 47.734,
        lon: 11.86,
        elevationM: 777,
        note: "Mitten durch das klassische Oberbayern",
      },
      {
        name: "Chiemsee",
        region: "Chiemgau",
        km: 280,
        lat: 47.856,
        lon: 12.346,
        elevationM: 518,
        note: "Über Rosenheim ans Bayerische Meer",
      },
      {
        name: "Königssee & Watzmann",
        region: "Berchtesgadener Land",
        km: 350,
        lat: 47.589,
        lon: 12.989,
        elevationM: 2713,
        note: "Ziel: St. Bartholomä am Königssee",
      },
    ],
  },
};

export function getRouteById(id: string): BavariaRoute {
  return BAVARIA_ROUTES[id] ?? BAVARIA_ROUTES.alpenstrasse;
}

export function getReachedCheckpoint(
  route: BavariaRoute,
  km: number
): RouteCheckpoint {
  let reached = route.checkpoints[0];
  for (const cp of route.checkpoints) {
    if (km >= cp.km) {
      reached = cp;
    }
  }
  return reached;
}

export function getNextCheckpoint(
  route: BavariaRoute,
  km: number
): RouteCheckpoint | null {
  for (const cp of route.checkpoints) {
    if (cp.km > km) return cp;
  }
  return null;
}

/**
 * Interpolates an exact [lat, lon] position along the real road-following polyline
 * for a given game distance (0..route.maxKm).
 */
export function interpolateRoutePosition(
  route: BavariaRoute,
  km: number
): {
  lat: number;
  lon: number;
  progressRatio: number;
  traveledWaypoints: [number, number][];
} {
  const ratio = Math.max(0, Math.min(1, km / route.maxKm));
  const pts = route.waypoints;
  if (pts.length < 2) {
    return {
      lat: pts[0][0],
      lon: pts[0][1],
      progressRatio: ratio,
      traveledWaypoints: pts,
    };
  }

  const segLens: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const dLat = pts[i][0] - pts[i - 1][0];
    const dLon = (pts[i][1] - pts[i - 1][1]) * 0.671;
    const len = Math.hypot(dLat, dLon);
    segLens.push(len);
    total += len;
  }

  const target = ratio * total;
  let acc = 0;
  const traveled: [number, number][] = [pts[0]];

  for (let i = 0; i < segLens.length; i++) {
    const seg = segLens[i];
    if (acc + seg >= target || i === segLens.length - 1) {
      const localT =
        seg > 0 ? Math.max(0, Math.min(1, (target - acc) / seg)) : 1;
      const lat = pts[i][0] + localT * (pts[i + 1][0] - pts[i][0]);
      const lon = pts[i][1] + localT * (pts[i + 1][1] - pts[i][1]);
      traveled.push([lat, lon]);
      return { lat, lon, progressRatio: ratio, traveledWaypoints: traveled };
    }
    acc += seg;
    traveled.push(pts[i + 1]);
  }

  const last = pts[pts.length - 1];
  return { lat: last[0], lon: last[1], progressRatio: 1, traveledWaypoints: pts };
}
