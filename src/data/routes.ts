import type { BavariaRoute, RouteCheckpoint } from "@/types/game";

export const BAVARIA_ROUTES: Record<string, BavariaRoute> = {
  alpenstrasse: {
    id: "alpenstrasse",
    name: "Deutsche Alpenstraße",
    subtitle: "Bodensee · Allgäu · Oberland · Chiemsee · Königssee",
    maxKm: 350,
    waypoints: [
      [47.546, 9.684], // Lindau (Bodensee)
      [47.561, 10.024], // Oberstaufen
      [47.498, 10.281], // Sonthofen
      [47.409, 10.279], // Oberstdorf
      [47.515, 10.422], // Bad Hindelang
      [47.568, 10.700], // Füssen / Neuschwanstein
      [47.571, 10.960], // Kloster Ettal / Oberammergau
      [47.492, 11.095], // Garmisch-Partenkirchen (Zugspitze)
      [47.596, 11.346], // Walchensee
      [47.651, 11.368], // Kochelsee
      [47.760, 11.557], // Bad Tölz
      [47.716, 11.737], // Tegernsee
      [47.729, 11.862], // Schliersee
      [47.674, 12.012], // Bayrischzell
      [47.856, 12.128], // Rosenheim
      [47.862, 12.375], // Chiemsee (Prien)
      [47.760, 12.648], // Ruhpolding
      [47.630, 13.000], // Berchtesgaden
      [47.555, 12.976], // Königssee & Watzmann
    ],
    checkpoints: [
      {
        name: "Lindau am Bodensee",
        region: "Bodensee",
        km: 0,
        lat: 47.546,
        lon: 9.684,
        elevationM: 401,
        note: "Start am Bayerischen Löwen und Leuchtturm",
      },
      {
        name: "Oberstdorf",
        region: "Allgäu",
        km: 55,
        lat: 47.409,
        lon: 10.279,
        elevationM: 813,
        note: "Südlichste Gemeinde Deutschlands im Illertal",
      },
      {
        name: "Füssen & Neuschwanstein",
        region: "Ostallgäu",
        km: 110,
        lat: 47.568,
        lon: 10.700,
        elevationM: 808,
        note: "Forggensee und die Königsschlösser",
      },
      {
        name: "Garmisch & Zugspitze",
        region: "Werdenfelser Land",
        km: 165,
        lat: 47.492,
        lon: 11.095,
        elevationM: 2962,
        note: "Am Fuße von Deutschlands höchstem Gipfel",
      },
      {
        name: "Kochelsee · Bad Tölz · Tegernsee",
        region: "Oberland",
        km: 225,
        lat: 47.716,
        lon: 11.737,
        elevationM: 747,
        note: "Über Kesselberg und Isarwinkel bis zum Schliersee",
      },
      {
        name: "Chiemsee",
        region: "Chiemgau",
        km: 285,
        lat: 47.862,
        lon: 12.375,
        elevationM: 518,
        note: "Über Rosenheim zum Bayerischen Meer",
      },
      {
        name: "Königssee & Watzmann",
        region: "Berchtesgadener Land",
        km: 350,
        lat: 47.555,
        lon: 12.976,
        elevationM: 2713,
        note: "Ziel: St. Bartholomä unter der Watzmann-Ostwand",
      },
    ],
  },
  "augsburg-koenigssee": {
    id: "augsburg-koenigssee",
    name: "Augsburg → Seen → Königssee",
    subtitle: "Augsburg · Ammersee · Weilheim · Starnberg · München · Oberland",
    maxKm: 350,
    waypoints: [
      [48.371, 10.898], // Augsburg
      [48.185, 11.010], // Mering / Paartal
      [48.000, 11.174], // Herrsching (Ammersee)
      [47.840, 11.142], // Weilheim i. OB
      [47.997, 11.341], // Starnberg
      [48.137, 11.576], // München
      [47.913, 11.425], // Wolfratshausen
      [47.760, 11.557], // Bad Tölz
      [47.716, 11.737], // Tegernsee
      [47.729, 11.862], // Schliersee
      [47.856, 12.128], // Rosenheim
      [47.862, 12.375], // Chiemsee
      [47.868, 12.643], // Traunstein
      [47.630, 13.000], // Berchtesgaden
      [47.555, 12.976], // Königssee
    ],
    checkpoints: [
      {
        name: "Augsburg",
        region: "Schwaben",
        km: 0,
        lat: 48.371,
        lon: 10.898,
        elevationM: 494,
        note: "Start am Perlachturm und Lech",
      },
      {
        name: "Herrsching & Weilheim",
        region: "Fünfseenland & Pfaffenwinkel",
        km: 65,
        lat: 48.000,
        lon: 11.174,
        elevationM: 568,
        note: "Ammersee-Promenade, Andechs und Weilheim",
      },
      {
        name: "Starnberg & München",
        region: "München & Umland",
        km: 125,
        lat: 48.137,
        lon: 11.576,
        elevationM: 519,
        note: "Vom Starnberger See an den Marienplatz",
      },
      {
        name: "Bad Tölz & Tegernsee",
        region: "Isarwinkel & Oberland",
        km: 195,
        lat: 47.760,
        lon: 11.557,
        elevationM: 656,
        note: "Marktstraße an der Isar bis ins Tegernseer Tal",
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
        lat: 47.862,
        lon: 12.375,
        elevationM: 518,
        note: "Herreninsel & Fraueninsel im Blick",
      },
      {
        name: "Königssee & Watzmann",
        region: "Berchtesgadener Land",
        km: 350,
        lat: 47.555,
        lon: 12.976,
        elevationM: 2713,
        note: "Ziel im Nationalpark Berchtesgaden",
      },
    ],
  },
  "muenchen-alpenrunde": {
    id: "muenchen-alpenrunde",
    name: "Münchner Oberbayern-Runde",
    subtitle: "München · Starnberg · Herrsching · Weilheim · Kochelsee · Tegernsee · Königssee",
    maxKm: 350,
    waypoints: [
      [48.137, 11.576], // München
      [47.997, 11.341], // Starnberg
      [48.000, 11.174], // Herrsching (Ammersee)
      [47.840, 11.142], // Weilheim i. OB
      [47.684, 11.198], // Murnau / Staffelsee
      [47.492, 11.095], // Garmisch-Partenkirchen
      [47.596, 11.346], // Walchensee
      [47.651, 11.368], // Kochelsee
      [47.760, 11.557], // Bad Tölz
      [47.716, 11.737], // Tegernsee
      [47.729, 11.862], // Schliersee
      [47.856, 12.128], // Rosenheim
      [47.862, 12.375], // Chiemsee
      [47.630, 13.000], // Berchtesgaden
      [47.555, 12.976], // Königssee
    ],
    checkpoints: [
      {
        name: "München",
        region: "Landeshauptstadt",
        km: 0,
        lat: 48.137,
        lon: 11.576,
        elevationM: 519,
        note: "Start unter den Türmen der Frauenkirche",
      },
      {
        name: "Starnberg & Herrsching",
        region: "Fünfseenland",
        km: 45,
        lat: 48.000,
        lon: 11.174,
        elevationM: 568,
        note: "Zwischen Starnberger See und Ammersee",
      },
      {
        name: "Weilheim & Garmisch",
        region: "Pfaffenwinkel & Werdenfels",
        km: 115,
        lat: 47.492,
        lon: 11.095,
        elevationM: 2962,
        note: "Über Staffelsee bis unter die Zugspitze",
      },
      {
        name: "Walchensee & Kochelsee",
        region: "Tölzer Land",
        km: 165,
        lat: 47.651,
        lon: 11.368,
        elevationM: 801,
        note: "Über den Kesselberg ins Voralpenland",
      },
      {
        name: "Bad Tölz · Tegernsee · Schliersee",
        region: "Oberland",
        km: 220,
        lat: 47.729,
        lon: 11.862,
        elevationM: 777,
        note: "Mitten durch das klassische Oberbayern",
      },
      {
        name: "Chiemsee",
        region: "Chiemgau",
        km: 280,
        lat: 47.862,
        lon: 12.375,
        elevationM: 518,
        note: "Über Rosenheim ans Bayerische Meer",
      },
      {
        name: "Königssee & Watzmann",
        region: "Berchtesgadener Land",
        km: 350,
        lat: 47.555,
        lon: 12.976,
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
 * Interpolates a [lat, lon] point along a route's waypoint polyline for a given km.
 */
export function interpolateRoutePosition(
  route: BavariaRoute,
  km: number
): { lat: number; lon: number; progressRatio: number; traveledWaypoints: [number, number][] } {
  const ratio = Math.max(0, Math.min(1, km / route.maxKm));
  const pts = route.waypoints;
  if (pts.length < 2) {
    return { lat: pts[0][0], lon: pts[0][1], progressRatio: ratio, traveledWaypoints: pts };
  }

  // Compute cumulative Euclidean-corrected lengths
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
      const localT = seg > 0 ? Math.max(0, Math.min(1, (target - acc) / seg)) : 1;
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
