import { useState, useEffect } from 'react';
import { generateRoutePoints, calculateHaversineDistance, LatLng } from '../services/locationService';

export function useLiveTracking(startCoord: LatLng, endCoord: LatLng) {
  const [routePoints] = useState<LatLng[]>(() => generateRoutePoints(startCoord, endCoord, 12));
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isLive, setIsLive] = useState<boolean>(true);

  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev < routePoints.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [isLive, routePoints]);

  const currentCoord = routePoints[currentIndex] || startCoord;
  const remainingDistance = calculateHaversineDistance(
    currentCoord.latitude,
    currentCoord.longitude,
    endCoord.latitude,
    endCoord.longitude
  );
  const etaMinutes = Math.max(1, Math.round((remainingDistance / 30) * 60)); // assume 30km/h avg speed

  return {
    currentCoord,
    routePoints,
    remainingDistance,
    etaMinutes,
    progressPercentage: Math.round((currentIndex / (routePoints.length - 1)) * 100),
    isLive,
    setIsLive,
  };
}
