import { GooglePlacesInputProps } from './type'
import { InputAdornment, TextField } from '@mui/material'
import { useGooglePlaces } from '@/hooks/useGooglePlaces';
import GoogleMapsIcon from '../../../../../assets/GoogleMapsIcon.svg';

const GooglePlacesInput = ({
    apiKey,
    countryCode = 'in',
    labelName = 'Search Your Business Address',
    placeholder = 'Search Address',
    name = 'locationName',
    onPlaceSelected
}: GooglePlacesInputProps) => {

    const { materialRef } = useGooglePlaces({
        apiKey,
        country: countryCode,
        onFieldsPopulated: onPlaceSelected,
    });

    return (
        <>
            <label htmlFor="#abc" className="form-label">
                {labelName}
            </label>
            <TextField
                placeholder={placeholder}
                type="text"
                color="info"
                inputRef={materialRef}
                size="small"
                name={name}
                slotProps={{
                    input: {
                        endAdornment: (
                            <InputAdornment position="end" sx={{ width: '25px !important' }}>
                                <img alt="Google Maps" src={GoogleMapsIcon} />
                            </InputAdornment>
                        ),
                    },
                }}
            />
        </>
    )
}

export default GooglePlacesInput