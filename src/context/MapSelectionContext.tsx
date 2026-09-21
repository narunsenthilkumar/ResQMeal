import React, { createContext, useContext, useState } from 'react';
import { DonorMarkerItem, NGOMarkerItem, MapMarkerItem, ReverseGeocodeResult } from '../types/location';

interface MapSelectionContextType {
  selectedEntity: DonorMarkerItem | NGOMarkerItem | MapMarkerItem | null;
  setSelectedEntity: (entity: DonorMarkerItem | NGOMarkerItem | MapMarkerItem | null) => void;
  selectedAddressDetails: ReverseGeocodeResult | null;
  setSelectedAddressDetails: (details: ReverseGeocodeResult | null) => void;
  clearSelection: () => void;
}

const MapSelectionContext = createContext<MapSelectionContextType | undefined>(undefined);

export const MapSelectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedEntity, setSelectedEntity] = useState<DonorMarkerItem | NGOMarkerItem | MapMarkerItem | null>(null);
  const [selectedAddressDetails, setSelectedAddressDetails] = useState<ReverseGeocodeResult | null>(null);

  const clearSelection = () => {
    setSelectedEntity(null);
    setSelectedAddressDetails(null);
  };

  return (
    <MapSelectionContext.Provider
      value={{
        selectedEntity,
        setSelectedEntity,
        selectedAddressDetails,
        setSelectedAddressDetails,
        clearSelection,
      }}
    >
      {children}
    </MapSelectionContext.Provider>
  );
};

export const useMapSelection = () => {
  const context = useContext(MapSelectionContext);
  if (!context) {
    throw new Error('useMapSelection must be used within a MapSelectionProvider');
  }
  return context;
};
