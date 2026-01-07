import { Close } from '@mui/icons-material';
import {
  Autocomplete,
  Box,
  Chip,
  IconButton,
  InputAdornment,
  Popper,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';

import DeleteTagIcons from '@/assets/DeleteTagIcons.svg';
import { PRESET_COLORS } from '@/constants/presetColors';

interface ColorPickerTextFieldProps {
  color: any;
  setColor: any;
  modalType?: string;
  errorMessage?: string;
}

const CustomColorPickerTextField: React.FC<ColorPickerTextFieldProps> = ({
  color,
  setColor,
  modalType,
  errorMessage,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  useEffect(() => {
    if (modalType === 'edit') {
      setSelectedColor(color);
    }
  }, [modalType, color]);

  const handleColorChange = (newColor: string) => {
    setSelectedColor(newColor);
    setColor(newColor);
    setShowPicker(false);
  };

  const handleDeleteColor = (event: React.MouseEvent) => {
    event.stopPropagation(); 
    setSelectedColor(null);
    setColor('');
  };

  const handleOpenPicker = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
    setShowPicker(!showPicker);
  };

  const handleInputClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setAnchorEl(event.currentTarget as HTMLElement);
    setShowPicker(!showPicker);
  };

  return (
    <Box position="relative">
      <Box
        onClick={handleInputClick}
        sx={{
          cursor: 'pointer',
          '& .MuiAutocomplete-root': {
            pointerEvents: 'none',
          },
        }}
      >
        <Autocomplete
          multiple
          freeSolo
          options={[]}
          value={selectedColor ? [selectedColor] : []}
          disabled={true}
          renderTags={(value) =>
            value.map((col) => (
              <Chip
                key={col}
                label={col.replace('#', '').toUpperCase()}
                onDelete={handleDeleteColor}
                sx={{
                  backgroundColor: col,
                  fontWeight: 500,
                  fontSize: '12px',
                  marginRight: 0.5,
                  pointerEvents: 'auto', 
                  '& .MuiChip-label': {
                    paddingRight: '25px',
                  },
                  '& .MuiChip-deleteIcon': {
                    pointerEvents: 'auto', 
                  },
                }}
                deleteIcon={
                  <div
                    className="rounded-full bg-white p-1"
                    onClick={handleDeleteColor}
                    style={{ pointerEvents: 'auto' }}
                  >
                    <img className="size-4" src={DeleteTagIcons} alt="" />
                  </div>
                }
              />
            ))
          }
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder={selectedColor ? '' : 'Select color'}
              helperText={errorMessage || ''}
              error={errorMessage != '' ? true : false}
              sx={{
                '& .MuiOutlinedInput-root': {
                  cursor: 'pointer',
                  '&.Mui-error .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'error.main',
                    borderWidth: '1px',
                  },
                  '&:hover fieldset': {
                    borderColor: errorMessage ? 'error.main' : undefined,
                  },
                },
                '& .MuiInputBase-input': {
                  cursor: 'pointer',
                  '&::placeholder': {
                    opacity: 1,
                  },
                },
              }}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {params.InputProps.endAdornment}
                    <InputAdornment position="end">
                      <Box
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenPicker(e);
                        }}
                        sx={{
                          width: 24,
                          height: 24,
                          backgroundColor: color || '#9747FF',
                          borderRadius: '50%',
                          cursor: 'pointer',
                          border: '1px solid #ddd',
                          marginLeft: 1,
                          pointerEvents: 'auto',
                        }}
                      />
                    </InputAdornment>
                  </>
                ),
              }}
            />
          )}
        />
      </Box>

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
          <Box
            bgcolor="white"
            boxShadow={3}
            borderRadius={2}
            padding={2}
            marginTop={1}
            position="relative"
          >
            <IconButton
              size="small"
              onClick={() => setShowPicker(false)}
              sx={{ position: 'absolute', top: 1, right: 2, color: '#666' }}
            >
              <Close />
            </IconButton>
            <Typography fontSize={14} fontWeight={500}>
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
                  onClick={() => handleColorChange(col)}
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    backgroundColor: col,
                    cursor: 'pointer',
                    border: color === col ? '2px solid #01adef' : '',
                  }}
                />
              ))}
            </Box>
          </Box>
        </Popper>
      )}
    </Box>
  );
};

export default CustomColorPickerTextField;
