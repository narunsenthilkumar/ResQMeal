import { LocationCoordinates } from '../../types/location';
import { ETAInfo } from '../../types/routing';
import { locationService } from '../location/locationService';

const GOOGLE_MAPS_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyDb3ppNayHKYJWZFMZ7OD6Qh3dT_i-bNT4';

export const distanceService = {
  /**
   * Fetch Distance Matrix from Google Distance Matrix API with fallback calculation
   */
  getDistanceMatrix: async (
    origins: LocationCoordinates[],
    destinations: LocationCoordinates[]
  ): Promise<ETAInfo[]> => {
    if (origins.length === 0 || destinations.length === 0) return [];

    try {
      const origStr = origins.map((o) => `${o.latitude},${o.longitude}`).join('|');
      const destStr = destinations.map((d) => `${d.latitude},${d.longitude}`).join('|');
      const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${origStr}&destinations=${destStr}&key=${GOOGLE_MAPS_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.rows && data.rows.length > 0) {
        const results: ETAInfo[] = [];
        data.rows.forEach((row: any) => {
          row.elements?.forEach((elem: any) => {
            if (elem.status === 'OK') {
              const distanceKm = Math.round((elem.distance.value / 1000) * 10) / 10;
              const durationMins = Math.ceil(elem.duration.value / 60);
              results.push({
                distanceKm,
                durationMins,
                trafficDelayMins: elem.duration_in_traffic
                  ? Math.ceil((elem.duration_in_traffic.value - elem.duration.value) / 60)
                  : 0,
                formattedEta: `${durationMins} mins (${distanceKm} km)`,
              });
            }
          });
        });

        if (results.length > 0) return results;
      }
    } catch (err) {
      console.warn('[DistanceService] Google Distance Matrix API failed, using fallback:', err);
    }

    // Fallback: Compute via Haversine / Geolib distance & average city driving speed (30 km/h)
    return origins.map((orig) => {
      const dest = destinations[0];
      const dist = locationService.calculateDistance(
        orig.latitude,
        orig.longitude,
        dest.latitude,
        dest.longitude
      );
      const mins = Math.ceil((dist / 30) * 60);
      return {
        distanceKm: dist,
        durationMins: Math.max(mins, 3),
        trafficDelayMins: 2,
        formattedEta: `${Math.max(mins, 3)} mins (${dist} km)`,
      };
    });
  },

  /**
   * Helper function to calculate ETA given distance and travel speed
   */
  calculateETA: (distanceKm: number, speedKmh = 30): number => {
    if (distanceKm <= 0) return 0;
    return Math.max(Math.ceil((distanceKm / speedKmh) * 60), 2);
  },
};
