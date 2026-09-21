import { useState, useEffect, useCallback } from 'react';
import { locationService } from '../services/location/locationService';
import { LocationCoordinates, LocationPermissionStatus, AccuracyCategory } from '../types/location';

export function useLocation(watchUpdates = false) {
  const [location, setLocation] = useState<LocationCoordinates | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [permissionStatus, setPermissionStatus] = useState<LocationPermissionStatus>('undetermined');
  const [isPrecise, setIsPrecise] = useState<boolean>(true);
  const [servicesEnabled, setServicesEnabled] = useState<boolean>(true);
  const [sampleProgress, setSampleProgress] = useState<{ sampleNum: number; accuracy: number; category: AccuracyCategory } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchLocation = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setSampleProgress(null);
    try {
      const permState = await locationService.checkLocationServicesAndPrecise();
      setPermissionStatus(permState.permissionStatus);
      setIsPrecise(permState.isPrecise);
      setServicesEnabled(permState.servicesEnabled);

      if (!permState.servicesEnabled) {
        setErrorMsg('Location services are turned off. Please enable GPS on your device.');
        setIsLoading(false);
        return;
      }

      if (permState.permissionStatus === 'denied') {
        setErrorMsg('Location permission was denied. Please grant location access in device settings.');
        setIsLoading(false);
        return;
      }

      const coords = await locationService.getCurrentAccurateLocation((sampleNum, accuracy, category) => {
        setSampleProgress({ sampleNum, accuracy, category });
      });

      if (coords) {
        setLocation(coords);
        setPermissionStatus('granted');
      } else {
        setErrorMsg('Unable to obtain a reliable GPS location. Please move outdoors or enable Precise Location.');
      }
    } catch (err: any) {
      console.warn('[useLocation Hook Error]:', err);
      setErrorMsg(err?.message || 'Failed to fetch current location.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const requestPermissionAndFetch = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setSampleProgress(null);
    const state = await locationService.requestLocationPermissions();
    setPermissionStatus(state.permissionStatus);
    setIsPrecise(state.isPrecise);
    setServicesEnabled(state.servicesEnabled);

    if (state.permissionStatus === 'granted') {
      const coords = await locationService.getCurrentAccurateLocation((sampleNum, accuracy, category) => {
        setSampleProgress({ sampleNum, accuracy, category });
      });
      if (coords) setLocation(coords);
    } else {
      setErrorMsg('Location permission is required for accurate food pickup tracking.');
    }
    setIsLoading(false);
  }, []);

  const openSettings = useCallback(async () => {
    await locationService.openAppSettings();
  }, []);

  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    if (watchUpdates && permissionStatus === 'granted') {
      locationService.watchLocationUpdates((newCoords) => {
        setLocation(newCoords);
      }).then((unsub) => {
        unsubscribe = unsub;
      });
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [watchUpdates, permissionStatus]);

  return {
    location,
    isLoading,
    permissionStatus,
    isPrecise,
    servicesEnabled,
    sampleProgress,
    errorMsg,
    openSettings,
    refreshLocation: fetchLocation,
    requestPermission: requestPermissionAndFetch,
  };
}

