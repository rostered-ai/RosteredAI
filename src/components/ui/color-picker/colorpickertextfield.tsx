import { Close } from '@mui/icons-material';
import {
  Autocomplete,
  Box,
  FormHelperText,
  InputAdornment,
  TextField,
  IconButton,
  Popper,
  Typography,
  ClickAwayListener,
} from '@mui/material';
import { useState } from 'react';

import { PRESET_COLORS } from '@/constants/presetColors';

interface ColorPickerTextFieldProps {
  setAllvalue: any;
  color: any;
  setColor: any;
  helperText?: boolean;
  errorMessageDefault?: boolean;
  errorMessage?: string | any;
  placeholder?: string;
}

const ColorPickerTextField: React.FC<ColorPickerTextFieldProps> = ({
  setAllvalue,
  color,
  setColor,
  errorMessage,
  errorMessageDefault = true,
  helperText = true,
  placeholder = 'Add Tag and Select Color',
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const handleColorChange = (newColor: string) => {
    setColor(newColor);
    // setShowPicker(false);
  };

  return (
    <Box position="relative" className="input-color">
      <Autocomplete
        freeSolo
        options={[]}
        multiple
        size="small"
        value={[]}
        sx={{
          '& .MuiInputBase-root': {
            display: 'flex',
            alignItems: 'center',
          },
          '& .MuiInputBase-input': {
            boxSizing: 'border-box',
            padding: '0 14px',
            display: 'flex',
            alignItems: 'center',
          },
        }}
        onChange={(e, v: string[]) => {
          return;
        }}
        renderInput={(params) => (
          <TextField
            placeholder={placeholder}
            {...params}
            inputProps={{
              ...params.inputProps,
              maxLength: 20,
            } as any}
            error={errorMessage != '' && errorMessage != null ? true : false}
            helperText={errorMessageDefault ? errorMessage || '' : ''}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const inputValue = (e.target as HTMLInputElement).value;
                if (inputValue && inputValue.trim() !== '') {
                  const newTag = { tag: inputValue.trim(), color };
                  setAllvalue((prevTags: any) => [...prevTags, newTag]);
                  (e.target as HTMLInputElement).value = '';
                }
              }
            }}
            sx={{
              '& .MuiInputBase-root': {
                display: 'flex',
                alignItems: 'center',
              },
              '& .MuiOutlinedInput-input.MuiInputBase-inputSizeSmall.MuiInputBase-inputAdornedEnd.MuiAutocomplete-input': {
                padding: '0 12px',
              },
            }}
            slotProps={{
              input: {
                endAdornment: (
                  <>
                    {params.InputProps?.endAdornment}
                    <InputAdornment position="end" className="color-selected"
                      onClick={(event) => {
                        setAnchorEl(event.currentTarget);
                        setShowPicker(!showPicker);
                      }}
                      sx={{
                        backgroundColor: color || '#9747FF',
                      }}
                    >
                    </InputAdornment>
                  </>
                ),
              },
            }}
          />
        )}
      />
      {showPicker && (
        <Popper
          open={showPicker}
          anchorEl={anchorEl}
          placement="bottom-end"
          modifiers={[
            {
              name: 'preventOverflow',
              options: {
                boundary: 'window',
              },
            },
          ]}
          sx={{ zIndex: 1301 }}
        >
          <ClickAwayListener onClickAway={() => setShowPicker(false)}>
            <Box
              position="relative"
              top="100%"
              right={0}
              bgcolor="white"
              boxShadow={3}
              borderRadius={2}
              marginTop={1}
              padding={2}
            >
              <IconButton
                size="small"
                onClick={() => setShowPicker(false)}
                sx={{
                  position: 'absolute',
                  top: 1,
                  right: 2,
                  color: '#666',
                }}
              >
                <Close />
              </IconButton>
              <Typography
                sx={{ fontFamily: 'DM Sans', fontWeight: '500' }}
                fontSize={14}
              >
                Choose Tag Color
              </Typography>

              <Box
                display="grid"
                marginTop={1}
                gridTemplateColumns="repeat(7, 1fr)"
                gap={1.5}
              >
                {PRESET_COLORS.map((col) => (
                  <Box
                    key={col}
                    sx={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      backgroundColor: col,
                      cursor: 'pointer',
                      border: color === col ? '2px solid #01adef' : '',
                    }}
                    onClick={() => handleColorChange(col)}
                  />
                ))}
              </Box>
            </Box>
          </ClickAwayListener>
        </Popper>
      )}

      {helperText && (
        <FormHelperText>
          <small>After typing the tag name, hit 'Enter' to confirm. </small>
        </FormHelperText>
      )}
    </Box>
  );
};

export default ColorPickerTextField;
