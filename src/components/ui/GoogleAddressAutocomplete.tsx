import React from 'react';
import { TextField, InputAdornment } from '@mui/material';
import { usePlacesWidget } from 'react-google-autocomplete';
import GoogleMapsIcon from '@/assets/GoogleMapsIcon.svg';
import { fetchPlaceDetails } from '@/utils/utility';

// Utility to parse Google address components into form fields
export function parseGoogleAddress(
  components: any[],
  formatted_address: string,
  businessName?: string,
) {
  const get = (type: string) => {
    const comp = components.find((c) => c.types.includes(type));
    return comp ? comp.long_name : '';
  };
  let addressLine1 = '';
  if (businessName) {
    addressLine1 = businessName;
  } else {
    const streetNumber = get('street_number');
    const route = get('route');
    addressLine1 = [streetNumber, route].filter(Boolean).join(' ');
  }
  const premise = get('premise');
  const subpremise = get('subpremise');
  const floor = get('floor');
  let addressLine2 = '';
  if (premise && subpremise && floor) {
    addressLine2 = `${premise}, Level ${floor}, Unit ${subpremise}`;
  } else if (premise && subpremise) {
    addressLine2 = `${premise}, Unit ${subpremise}`;
  } else if (premise && floor) {
    addressLine2 = `${premise}, Level ${floor}`;
  } else if (premise) {
    addressLine2 = premise;
  } else if (subpremise && floor) {
    addressLine2 = `Level ${floor}, Unit ${subpremise}`;
  } else if (subpremise) {
    addressLine2 = `Unit ${subpremise}`;
  } else if (floor) {
    addressLine2 = `Level ${floor}`;
  }
  const city =
    get('locality') || get('sublocality') || get('administrative_area_level_2');
  const stateComp = components.find((c) =>
    c.types.includes('administrative_area_level_1'),
  );
  let googleStateShort = '';
  let googleStateLong = '';
  if (stateComp) {
    googleStateShort = stateComp.short_name || '';
    googleStateLong = stateComp.long_name || '';
  }
  const postalCode = get('postal_code');
  return {
    addressLine1,
    addressLine2,
    city,
    googleStateShort,
    googleStateLong,
    postalCode,
  };
}

interface GoogleAddressAutocompleteProps {
  apiKey: string;
  country?: string;
  onAddressParsed: (
    parsed: ReturnType<typeof parseGoogleAddress>,
    lat: string,
    lng: string,
    place?: any,
  ) => void;
  placeholder?: string;
}

const GoogleAddressAutocomplete: React.FC<GoogleAddressAutocompleteProps> = ({
  apiKey,
  country = 'au',
  onAddressParsed,
  placeholder = 'Search Address',
}) => {
  const { ref: materialRef } = usePlacesWidget({
    apiKey,
    onPlaceSelected: async (place: any) => {
      const businessName = await fetchPlaceDetails(place.place_id);
      const parsed = parseGoogleAddress(
        place.address_components,
        place.formatted_address,
        businessName,
      );
      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();
      onAddressParsed(parsed, lat.toString(), lng.toString(), place);
    },
    options: {
      types: ['geocode', 'establishment'],
      componentRestrictions: { country },
    },
  });

  return (
    <TextField
      id="searchAddress"
      placeholder={placeholder}
      type="text"
      color="info"
      inputRef={materialRef}
      size="small"
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end" className="map-icon">
              <img alt="micro" src={GoogleMapsIcon} />
            </InputAdornment>
          ),
        },
      }}
    />
  );
};

export default GoogleAddressAutocomplete;
