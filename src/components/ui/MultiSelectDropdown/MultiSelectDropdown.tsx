import React, { useState } from 'react';
import {
  Checkbox,
  Chip,
  Menu,
  MenuItem,
  Box,
  ButtonBase,
  Typography,
  TextField,
  InputAdornment,
  ListSubheader,
  SxProps,
} from '@mui/material';
import CloseRedIcon from '../../../assets/RedClose.svg';
import FilterCaret from '../../../assets/FilterCaret.svg';
import searchIcon from '../../../assets/searchLocationIcon.svg';
import { Theme } from '@emotion/react';

interface MultiSelectDropdownProps {
  label?: string;
  options: { label: string; value: string | number }[];
  value: (string | number)[];
  onChange: (values: (string | number)[]) => void;
  placeholder?: string;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  sx?: SxProps<Theme>;
  enableSearch?: boolean;
  searchPlaceholder?: string;
  height?: string;
}

const MultiSelectDropdown = ({
  options,
  value,
  onChange,
  placeholder = 'Select options',
  error,
  helperText,
  disabled,
  sx,
  enableSearch = false,
  searchPlaceholder = 'Search...',
}: MultiSelectDropdownProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSearchTerm('');
  };

  const handleToggle = (optionValue: string | number) => {
    const newValue = value.includes(optionValue)
      ? value.filter((v) => v !== optionValue)
      : [...value, optionValue];
    onChange(newValue);
  };

  const handleChipDelete = (
    valueToDelete: string | number,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    const newValue = value.filter((v) => v !== valueToDelete);
    onChange(newValue);
  };

  return (
    <Box sx={{ ...sx }} className="multi-select-with-search">
      <ButtonBase onClick={handleMenuOpen} disabled={disabled}>
        <>
          {value.length === 0 ? (
            <Typography>{placeholder}</Typography>
          ) : (
            <div className="MuiBox-root">
              {value.map((selectedValue) => {
                const option = options.find(
                  (opt) => opt.value === selectedValue,
                );
                return (
                  <Chip
                    key={String(selectedValue)}
                    label={option?.label || String(selectedValue)}
                    onDelete={(e) => handleChipDelete(selectedValue, e)}
                    deleteIcon={<img src={CloseRedIcon} alt="remove" />}
                    sx={{
                      backgroundColor: '#F8F8F8',
                      '& .MuiChip-label': {
                        color: '#01ADEF',
                        paddingLeft: 1,
                        paddingRight: 1.5,
                      },
                      '& .MuiChip-deleteIcon': {
                        width: 16,
                        height: 16,
                      },
                    }}
                  />
                );
              })}
            </div>
          )}
        </>
        <img src={FilterCaret} alt="caret" />
      </ButtonBase>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        className="multi-select-with-search-popup"
        disableAutoFocusItem
        keepMounted
        sx={{
          '& .MuiPaper-root': {
            width: anchorEl?.offsetWidth || 200,
            // maxHeight: 300,
          },
        }}
      >
        {enableSearch && (
          <ListSubheader
          // sx={{
          //     padding: '8px 16px',
          //     backgroundColor: 'white',
          //     borderBottom: '1px solid #f0f0f0',
          //     position: 'sticky',
          //     top: 0,
          //     zIndex: 1,
          // }}
          >
            <TextField
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              fullWidth
              onKeyDown={(e) => e.stopPropagation()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img
                      src={searchIcon}
                      alt="search"
                      style={{ width: 16, height: 16 }}
                    />
                  </InputAdornment>
                ),
              }}
              // sx={{
              //     '& .MuiOutlinedInput-root': {
              //         fontSize: '14px',
              //         height: '36px',
              //         '& fieldset': {
              //             border: 'none',
              //         },
              //         '&:hover fieldset': {
              //             border: 'none',
              //         },
              //         '&.Mui-focused fieldset': {
              //             border: 'none',
              //         },
              //     },
              // }}
            />
          </ListSubheader>
        )}
        {filteredOptions.length === 0 ? (
          <MenuItem disabled>
            <Typography fontSize={14} color="text.secondary">
              No options found
            </Typography>
          </MenuItem>
        ) : (
          filteredOptions.map((option) => {
            const checked = value.includes(option.value);
            return (
              <MenuItem
                key={String(option.value)}
                onClick={() => handleToggle(option.value)}
                sx={{
                  py: 1,
                  gap: 1,
                  alignItems: 'center',
                  whiteSpace: 'normal',
                  '&:hover': {
                    backgroundColor: 'rgba(1, 173, 239, 0.1)',
                    color: '#01ADEF',
                  },
                }}
              >
                <Checkbox
                  checked={checked}
                  icon={
                    <img
                      src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                      alt="unchecked"
                      style={{ minWidth: '20px', minHeight: '20px' }}
                    />
                  }
                  checkedIcon={
                    <img
                      src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                      alt="checked"
                      style={{ minWidth: '20px', minHeight: '20px' }}
                    />
                  }
                />
                <Typography fontSize={14}>{option.label}</Typography>
              </MenuItem>
            );
          })
        )}
      </Menu>
      {helperText && (
        <Typography
          variant="caption"
          sx={{
            color: error ? '#d32f2f' : 'text.secondary',
            marginTop: '4px',
            marginLeft: '14px',
            display: 'block',
          }}
        >
          {helperText}
        </Typography>
      )}
    </Box>
  );
};

export default MultiSelectDropdown;
