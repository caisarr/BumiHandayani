// Koordinat Puncak / Kawah Aktif Gunung Merapi
export const MERAPI_SUMMIT = {
  lat: -7.540718,
  lng: 110.445724,
  elevasi: 2968,
  nama: "Puncak Gunung Merapi",
};

// Hitung Jarak Geodesi ke Kawah Merapi & Klasifikasi Zona KRB (PVMBG/BPPTKG)
export function getDistanceToMerapi(
  lat: number,
  lon: number
): { distanceKm: number; krbZone: string; color: string; badgeBg: string } {
  const R = 6371; // km
  const dLat = ((lat - MERAPI_SUMMIT.lat) * Math.PI) / 180;
  const dLon = ((lon - MERAPI_SUMMIT.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((MERAPI_SUMMIT.lat * Math.PI) / 180) *
      Math.cos((lat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c * 100) / 100;

  if (distanceKm <= 5.0) {
    return {
      distanceKm,
      krbZone: "KRB III (Sangat Rawan)",
      color: "#DC2626",
      badgeBg: "bg-[#DC2626]",
    };
  } else if (distanceKm <= 7.0) {
    return {
      distanceKm,
      krbZone: "KRB II (Rawan Sedang)",
      color: "#EA580C",
      badgeBg: "bg-[#EA580C]",
    };
  } else {
    return {
      distanceKm,
      krbZone: "KRB I (Waspada Lahar)",
      color: "#CA8A04",
      badgeBg: "bg-[#CA8A04]",
    };
  }
}

// Hitung Jarak Polyline Antar Titik Pengukuran (Meter)
export function calculatePolylineDistance(points: [number, number][]): number {
  if (points.length < 2) return 0;
  const R = 6371000; // meter
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const dLat = ((p2[0] - p1[0]) * Math.PI) / 180;
    const dLon = ((p2[1] - p1[1]) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((p1[0] * Math.PI) / 180) *
        Math.cos((p2[0] * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    total += R * c;
  }
  return total;
}

// Hitung Luas Poligon Geodesi Bola (Spherical Polygon Area dalam m2)
export function calculateSphericalPolygonArea(points: [number, number][]): number {
  if (points.length < 3) return 0;
  const R = 6378137; // radius bumi
  let total = 0;
  const len = points.length;

  for (let i = 0; i < len; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % len];
    const lat1Rad = (p1[0] * Math.PI) / 180;
    const lat2Rad = (p2[0] * Math.PI) / 180;
    const lon1Rad = (p1[1] * Math.PI) / 180;
    const lon2Rad = (p2[1] * Math.PI) / 180;

    total += (lon2Rad - lon1Rad) * (2 + Math.sin(lat1Rad) + Math.sin(lat2Rad));
  }

  return Math.abs((total * R * R) / 2);
}

