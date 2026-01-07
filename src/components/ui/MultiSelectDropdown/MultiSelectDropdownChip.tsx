/* eslint-disable */
import React, { Dispatch, SetStateAction, useState } from 'react';
import {
  Checkbox,
  Chip,
  Menu,
  MenuItem,
  Box,
  Typography,
  ListSubheader,
  TextField,
  InputAdornment,
  IconButton,
} from '@mui/material';
import CloseRedIcon from '../../../assets/RedClose.svg';
import FilterCaret from '../../../assets/FilterCaret.svg';
import searchIcon from '../../../assets/searchLocationIcon.svg';
import CloseIcon from '@mui/icons-material/Close';

export interface MultiSelectDropdownChipProps {
  anchorEl: HTMLElement | null;
  setAnchorEl: Dispatch<SetStateAction<HTMLElement | null>>;
  selectedQualification: { label: string; value: number | string | null }[];
  setSelectedQualification: Dispatch<
    SetStateAction<{ label: string; value: number | string | null }[]>
  >;
  options: { label: string; value: number | string | null }[];
  title: string;
  searchTitle?: string;
  inputPlaceholder?: string;
  error?: boolean;
}

const MultiSelectDropdownChip = ({
  anchorEl,
  setAnchorEl,
  selectedQualification,
  setSelectedQualification,
  options,
  title,
  searchTitle = 'Search qualifications...',
  inputPlaceholder = '',
  error = false,
}: MultiSelectDropdownChipProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [menuWidth, setMenuWidth] = useState<number>(200);

  const handleToggle = (option: (typeof options)[number]) => {
    const exists = selectedQualification.some((q) => q.value === option.value);
    if (exists) {
      setSelectedQualification((prev) =>
        prev.filter((q) => q.value !== option.value),
      );
    } else {
      setSelectedQualification((prev) => [...prev, option]);
    }
  };

  const handleChipDelete = (
    value: number | string | null,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    setSelectedQualification((prev) => prev.filter((q) => q.value !== value));
  };

  const filteredQualifications = options.filter((qualification) =>
    qualification.label.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <Box className="multi-select-with-search">
      <button
        className="MuiButtonBase-root"
        type="button"
        style={error ? { border: '1px solid #d32f2f', borderRadius: 10 } : {}}
        onClick={(e) => {
          e.preventDefault();
          setAnchorEl(e.currentTarget);
          setMenuWidth(e.currentTarget.offsetWidth);
        }}
      >
        {selectedQualification.length === 0 ? (
          <Typography>{inputPlaceholder}</Typography>
        ) : (
          <div className="MuiBox-root">
            {selectedQualification.map((item) => (
              <Chip
                key={item.value ?? item.label}
                label={item.label}
                onDelete={(e) => handleChipDelete(item.value, e)}
                deleteIcon={<img src={CloseRedIcon} alt="remove" />}
              />
            ))}
          </div>
        )}
        <img src={FilterCaret} alt="caret" />
      </button>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        disableAutoFocusItem
        keepMounted
        className="multi-select-with-search-popup"
        sx={{
          '& .MuiPaper-root': {
            width: menuWidth,
            border: error ? '1px solid #d32f2f' : undefined,
          },
        }}
      >
        <ListSubheader>
          <TextField
            placeholder={searchTitle}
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
              endAdornment: searchTerm && (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search"
                    sx={{
                      padding: '2px',
                      color: '#666',
                      '&:hover': {
                        backgroundColor: '#f0f0f0',
                      },
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </ListSubheader>
        {filteredQualifications.map((option) => {
          const checked = selectedQualification.some(
            (q) => q.value === option.value,
          );
          return (
            <MenuItem
              key={option.value ?? option.label}
              onClick={() => handleToggle(option)}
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
        })}
      </Menu>
    </Box>
  );
};

export default MultiSelectDropdownChip;
