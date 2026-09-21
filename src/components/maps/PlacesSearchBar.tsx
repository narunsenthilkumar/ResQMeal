import React, { useState, useEffect, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { Search, MapPin, X } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { locationService } from '../../services/location/locationService';
import { PlacePrediction, ReverseGeocodeResult } from '../../types/location';

interface PlacesSearchBarProps {
  placeholder?: string;
  onPlaceSelected?: (placeDetails: {
    latitude: number;
    longitude: number;
    formattedAddress: string;
  }) => void;
  onCoordinatesChanged?: (latitude: number, longitude: number) => void;
  onAddressResolved?: (addressResult: ReverseGeocodeResult) => void;
  style?: any;
}

export const PlacesSearchBarComponent: React.FC<PlacesSearchBarProps> = ({
  placeholder = 'Search cities, streets, landmarks, NGOs, donors...',
  onPlaceSelected,
  onCoordinatesChanged,
  onAddressResolved,
  style,
}) => {
  const { colors } = useTheme();
  const [queryText, setQueryText] = useState('');
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Debounced places search
  useEffect(() => {
    if (!queryText.trim() || queryText.length < 2) {
      setPredictions([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await locationService.searchPlacesAutocomplete(queryText);
      setPredictions(results);
      setShowDropdown(results.length > 0);
      setIsSearching(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [queryText]);

  const handleSelectPrediction = async (item: PlacePrediction) => {
    Keyboard.dismiss();
    setQueryText(item.mainText);
    setShowDropdown(false);
    setIsSearching(true);

    const details = await locationService.getPlaceDetails(item.placeId);
    setIsSearching(false);

    if (details) {
      if (onCoordinatesChanged) {
        onCoordinatesChanged(details.latitude, details.longitude);
      }
      if (onPlaceSelected) {
        onPlaceSelected(details);
      }

      const fullAddress = await locationService.reverseGeocode(
        details.latitude,
        details.longitude
      );
      if (onAddressResolved) {
        onAddressResolved(fullAddress);
      }
    }
  };

  const handleClearText = () => {
    setQueryText('');
    setPredictions([]);
    setShowDropdown(false);
  };

  return (
    <View style={[styles.container, style]}>
      {/* Search Input Box */}
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.surfaceContainerHigh,
            borderColor: colors.outlineVariant,
          },
        ]}
      >
        <Search size={18} color={colors.onSurfaceVariant} style={{ marginRight: 8 }} />
        <TextInput
          style={[styles.input, { color: colors.onSurface }]}
          placeholder={placeholder}
          placeholderTextColor={colors.onSurfaceVariant}
          value={queryText}
          onChangeText={setQueryText}
          onFocus={() => {
            if (predictions.length > 0) setShowDropdown(true);
          }}
        />

        {isSearching ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : queryText ? (
          <TouchableOpacity onPress={handleClearText}>
            <X size={16} color={colors.onSurfaceVariant} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Autocomplete Predictions Dropdown */}
      {showDropdown && predictions.length > 0 && (
        <View
          style={[
            styles.dropdown,
            {
              backgroundColor: colors.surfaceContainer,
              borderColor: colors.outlineVariant,
            },
          ]}
        >
          <FlatList
            data={predictions}
            keyExtractor={(item) => item.placeId}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.dropdownItem,
                  { borderBottomColor: colors.outlineVariant },
                ]}
                onPress={() => handleSelectPrediction(item)}
              >
                <MapPin size={16} color={colors.primary} style={{ marginTop: 2 }} />
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={[styles.mainText, { color: colors.onSurface }]}>
                    {item.mainText}
                  </Text>
                  {item.secondaryText ? (
                    <Text
                      style={[styles.subText, { color: colors.onSurfaceVariant }]}
                      numberOfLines={1}
                    >
                      {item.secondaryText}
                    </Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
};

export const PlacesSearchBar = memo(PlacesSearchBarComponent);

const styles = StyleSheet.create({
  container: { position: 'relative', width: '100%' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  input: { flex: 1, fontSize: 13, fontWeight: '600', paddingVertical: 0 },
  dropdown: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    maxHeight: 220,
    borderRadius: 14,
    borderWidth: 1,
    elevation: 5,
    overflow: 'hidden',
    zIndex: 100,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderBottomWidth: 1,
  },
  mainText: { fontSize: 13, fontWeight: '700' },
  subText: { fontSize: 11, marginTop: 2 },
});
