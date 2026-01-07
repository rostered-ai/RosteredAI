import { useState } from 'react';
import { usePlacesWidget } from 'react-google-autocomplete';
import { fetchPlaceDetails } from '@/utils/utility';

export interface GooglePlacesHookParams {
  apiKey: string;
  country?: string;
  onFieldsPopulated?: (place: google.maps.places.PlaceResult, businessName: string) => void;
}

export interface GooglePlacesHookReturn {
  materialRef: React.Ref<any>;
  mapCenter: { lat: number; lng: number };
  setMapCenter: React.Dispatch<React.SetStateAction<{ lat: number; lng: number }>>;
}

export function useGooglePlaces({ apiKey, country = 'au', onFieldsPopulated }: GooglePlacesHookParams): GooglePlacesHookReturn {
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({
    lat: -33.8688,
    lng: 151.2093,
  });

  const { ref: materialRef } = usePlacesWidget({
    apiKey,
    onPlaceSelected: async (place: google.maps.places.PlaceResult) => {
      let businessName = '';
      if (place.place_id) {
        businessName = await fetchPlaceDetails(place.place_id);
      }
      if (onFieldsPopulated) {
        onFieldsPopulated(place, businessName);
      }
      const lat = place.geometry?.location?.lat?.();
      const lng = place.geometry?.location?.lng?.();
      if (typeof lat === 'number' && typeof lng === 'number') {
        setMapCenter({ lat, lng });
      }
    },
    options: {
      types: ['geocode', 'establishment'],
      componentRestrictions: { country },
    },
  });

  return { materialRef, mapCenter, setMapCenter };
}