export interface LatLng {
  latitude: number;
  longitude: number;
}

/**
 * Calculates straight-line distance in kilometers using the Haversine formula
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Generates intermediate polyline points for dispatch tracking simulation
 */
export function generateRoutePoints(start: LatLng, end: LatLng, steps = 10): LatLng[] {
  const points: LatLng[] = [];
  for (let i = 0; i <= steps; i++) {
    const factor = i / steps;
    const lat = start.latitude + (end.latitude - start.latitude) * factor;
    const lng = start.longitude + (end.longitude - start.longitude) * factor;
    points.push({ latitude: lat, longitude: lng });
  }
  return points;
}
