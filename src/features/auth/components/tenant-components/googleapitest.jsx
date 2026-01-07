import React, { useRef, useState } from 'react';
import { TextField } from '@mui/material';
import Autocomplete from 'react-google-autocomplete';
import { usePlacesWidget } from 'react-google-autocomplete';

function App() {
  const [country, setCountry] = useState('in'); // Default country restriction

  // Places Widget for Material UI TextField
  const { ref: materialRef } = usePlacesWidget({
    apiKey: 'AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg',
    onPlaceSelected: (place) => {
      console.log('Material UI Autocomplete Place Selected:', place);
    },
    options: {
      componentRestrictions: { country },
    },
  });

  return (
    <div className="App" style={{ padding: '20px' }}>
      <h2>Google Places Autocomplete Examples</h2>

      {/* Standard HTML Input */}
      <div style={{ marginBottom: '20px' }}>
        <h4>Standard HTML Input</h4>
        <Autocomplete
          style={{ width: '100%', padding: '10px', border: '1px solid #ccc' }}
          apiKey="AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg"
          onPlaceSelected={(place) => {
            console.log('Standard Input Place Selected:', place);
          }}
          options={{
            types: ['geocode', 'establishment'],
            componentRestrictions: { country },
          }}
        />
      </div>

      {/* Dropdown to Change Country */}
      <div style={{ marginBottom: '20px' }}>
        <h4>Change Country Restriction</h4>
        <select
          onChange={(e) => setCountry(e.target.value)}
          style={{
            width: '100%',
            padding: '10px',
            border: '1px solid #ccc',
            background: '#f9f9f9',
          }}
        >
          <option value="us">United States</option>
          <option value="ru">Russia</option>
          <option value="in">India</option>
          <option value="fr">France</option>
        </select>
      </div>

      {/* Material UI Input with Google Autocomplete */}
      <div style={{ marginBottom: '20px' }}>
        <h4>Material UI - Input</h4>
        <TextField
          fullWidth
          variant="outlined"
          inputRef={materialRef} // Connect usePlacesWidget ref
          label="Search Location"
        />
      </div>
    </div>
  );
}

export default App;
