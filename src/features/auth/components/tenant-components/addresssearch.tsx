/* eslint-disable prettier/prettier */
import { GoogleMap, LoadScript, Autocomplete } from '@react-google-maps/api';
import React, { useState } from 'react';

const mapContainerStyle = {
    height: '400px',
    width: '100%',
};

const center = {
    lat: -3.745,
    lng: -73.985,
};

export const AddressSearch: React.FC = () => {
    const [address, setAddress] = useState('');
    const [autocomplete, setAutocomplete] =
        useState<google.maps.places.Autocomplete | null>(null); // Explicitly typing

    const onLoad = (autocompleteInstance: google.maps.places.Autocomplete) => {
        setAutocomplete(autocompleteInstance);
    };

    const onPlaceChanged = () => {
        if (autocomplete) {
            const place = autocomplete.getPlace();
            if (place && place.formatted_address) {
                setAddress(place.formatted_address);
            }
        }
    };

    return (
        <LoadScript
            googleMapsApiKey="YOUR_GOOGLE_API_KEY" // replace with your actual API key
            libraries={['places']}
        >
            <div className="p-4">
                <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
                    <input
                        type="text"
                        placeholder="Search for an address..."
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 p-2"
                    />
                </Autocomplete>
                <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={center}
                    zoom={10}
                >
                    {/* Map Content */}
                </GoogleMap>
            </div>
        </LoadScript>
    );
};
