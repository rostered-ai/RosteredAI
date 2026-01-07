import React, { useState, useEffect } from 'react';
import { TextField, Autocomplete, CircularProgress, InputAdornment } from '@mui/material';
import { useLoadScript } from '@react-google-maps/api';
import classes from './TenantRegistrationMain.module.css';
import GoogleMapsIcon from '../../../../assets/GoogleMapsIcon.svg';

const libraries = ['places']; // Libraries for Places API

const GooglePlacesAutocomplete = () => {
  const [inputValue, setInputValue] = useState(''); // For input field value
  const [places, setPlaces] = useState([]); // For autocomplete suggestions
  const [loading, setLoading] = useState(false); // For loading state
  const [selectedLocation, setSelectedLocation] = useState(null); // For selected place

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyCRkms8AShLepntgmYkJJz8sOcYtH6oPWU',
    libraries,
  });

  useEffect(() => {
    const fetchPredictions = async () => {
      if (!inputValue.trim() || !isLoaded) {
        setPlaces([]);
        return;
      }

      setLoading(true);
      const autocompleteService = new window.google.maps.places.AutocompleteService();

      autocompleteService.getPlacePredictions(
        { input: inputValue },
        (predictions, status) => {
          if (status === window.google.maps.places.PlacesServiceStatus.OK) {
            setPlaces(predictions || []);
          } else {
            setPlaces([]); // Clear suggestions if there's an error
          }
          setLoading(false);
        }
      );
    };

    fetchPredictions();
  }, [inputValue, isLoaded]);

  if (loadError) {
    return <div>Error loading Google Maps API</div>;
  }

  if (!isLoaded) {
    return <CircularProgress />;
  }

  return (
    <div>
      <label className={classes.fontSubheaderorbutton}>
        Search your Business Address
      </label>
      <Autocomplete
        options={places}
        getOptionLabel={(option) => option.description || ''}
        onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
        onChange={(event, value) => setSelectedLocation(value)} // Set selected location
        loading={loading}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Select a Location"
            variant="outlined"
            fullWidth
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <React.Fragment>
                  {loading ? (
                    <CircularProgress color="inherit" size={20} />
                  ) : (
                    <InputAdornment position="end">
                      <img alt="micro" src={GoogleMapsIcon} />
                    </InputAdornment>
                  )}
                  {params.InputProps.endAdornment}
                </React.Fragment>
              ),
            }}
          />
        )}
      />
      {selectedLocation && (
        <div>
          <h3>Selected Location:</h3>
          <p>{selectedLocation.description}</p>
        </div>
      )}
    </div>
  );
};

export default GooglePlacesAutocomplete;
