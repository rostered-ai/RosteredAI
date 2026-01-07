import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  ListSubheader,
  InputAdornment,
  TextField,
  Box,
  SelectChangeEvent,
  OutlinedInput,
  IconButton,
  Typography,
} from '@mui/material';
import searchIcon from '@/assets/searchLocationIcon.svg';
import FilterCaret from '@/assets/FilterCaret.svg';
import CloseIcon from '@mui/icons-material/Close';

export type OptionType = {
  label: string;
  value: string;
};

export type MultiSearchConfig = {
  placeholder?: string;
  maxHeight?: number;
  maxLength?: number;
  fontSize?: string;
  searchMethod?: 'includes' | 'startsWith' | 'exact';
  fontColor?: string;
  backgroundColor?: string;
  width?: string;
  borderColor?: string;
  fontWeight?: number;
  selectBoxHeight?: string;
};

interface Props {
  options: OptionType[];
  value: string | string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
  error?: boolean;
  name?: string;
  required?: boolean;
  searchConfig?: MultiSearchConfig;
  className?: string;
}

const MultiSelectSearch: React.FC<Props> = ({
  options,
  value,
  onChange,
  disabled = false,
  error = false,
  name,
  required = true,
  searchConfig,
  className,
  placeholder,
}) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const filteredOptions = useMemo(() => {
    if (!Array.isArray(options) || options.length === 0) return [];

    const method = searchConfig?.searchMethod || 'includes';
    const term = search.trim().toLowerCase();

    if (term === '') return options;

    return options.filter((opt) => {
      const label = opt.label.trim().toLowerCase();

      switch (method) {
        case 'startsWith':
          return label.startsWith(term);
        case 'exact':
          return label === term;
        case 'includes':
        default:
          return label.includes(term);
      }
    });
  }, [search, options, searchConfig?.searchMethod]);

  useEffect(() => {
    if (open && searchRef.current) {
      setTimeout(() => searchRef.current?.focus(), 100);
    }
  }, [open, filteredOptions.length]);

  const handleChange = (event: SelectChangeEvent<string[]>) => {
    const {
      target: { value },
    } = event;
    let finalArray: string[] = [];
    if (Array.isArray(value)) {
      finalArray = value.map(String);
    } else if (typeof value === 'string') {
      finalArray = value ? value.split(',').map((v) => v.trim()) : [];
    }
    // Remove empty and deduplicate
    const unique = Array.from(new Set(finalArray.filter((v) => v !== '')));
    onChange(unique);
  };

  // selectedValues is just value (already an array)
  const selectedValues = useMemo(
    () =>
      Array.isArray(value) ? value.map(String).filter((v) => v !== '') : [],
    [value],
  );

  return (
    <Select
      multiple
      name={name}
      disabled={disabled}
      displayEmpty
      open={open}
      color="info"
      size="small"
      onOpen={(e) => {
        setOpen(true);
        setAnchorEl(e.currentTarget as HTMLElement);
      }}
      onClose={() => {
        setOpen(false);
        setAnchorEl(null);
        setTimeout(() => setSearch(''), 100);
      }}
      value={selectedValues}
      onChange={handleChange}
      input={
        <OutlinedInput
          sx={{
            height: searchConfig?.selectBoxHeight || '40px',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: searchConfig?.borderColor || '#e5e7eb;',
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: searchConfig?.borderColor || '#e5e7eb;',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: searchConfig?.borderColor || '#e5e7eb;',
            },
          }}
        />
      }
      renderValue={(selected: any) => {
        const selectedArray = Array.isArray(selected) ? selected : [];
        // Always map selected IDs to their labels using options
        let selectedLabels: string[] = [];
        selectedLabels = selectedArray
          .map((id: string) => {
            const match = options.find((opt) => String(opt.value) === id);
            return match ? match.label : null;
          })
          .filter(Boolean) as string[];

        if (selectedLabels.length === 0) {
          return (
            <span
              style={{
                color: searchConfig?.fontColor || '#999',
                fontSize: searchConfig?.fontSize || '14px',
                fontWeight: searchConfig?.fontWeight || 400,
                fontFamily: 'DM Sans',
              }}
            >
              {placeholder || searchConfig?.placeholder || 'Select'}
            </span>
          );
        }

        return (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
            }}
          >
            <Box
              sx={{
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontFamily: 'DM Sans',
                color: '#222',
                fontSize: 14,
                fontWeight: searchConfig?.fontWeight || 400,
              }}
            >
              {selectedLabels.join(', ')}
            </Box>
            <Box
              sx={{
                color: '#222',
                fontSize: 14,
                ml: 2,
                background: '#e6e9ed',
                padding: '5px 10px',
                borderRadius: '16px',
                fontFamily: 'DM Sans',
                fontWeight: searchConfig?.fontWeight || 400,
              }}
            >
              {`${selectedLabels.length} selected`}
            </Box>
          </Box>
        );
      }}
      error={error}
      className={className}
      IconComponent={() => (
        <span className="MuiSelect-icon">
          <img src={FilterCaret} alt="caret" />
        </span>
      )}
      MenuProps={{
        PaperProps: {
          sx: {
            maxHeight: searchConfig?.maxHeight || 200,
            // width: searchConfig?.width || 'auto',
            minWidth: anchorEl?.clientWidth,
            maxWidth: anchorEl?.clientWidth,
            marginTop: 1,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            width: 'auto', // dynamically set
            '& .MuiMenu-list': {
              maxHeight: searchConfig?.maxHeight || '200px', // Limit height again for list
              overflowY: 'auto',
              scrollbarWidth: 'thin', // For Firefox
              '&::-webkit-scrollbar': {
                width: '6px',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#888',
                borderRadius: '4px',
                border: '2px solid black',
              },
              '&::-webkit-scrollbar-thumb:hover': {
                backgroundColor: '#555',
              },
              '&::-webkit-scrollbar-track': {
                backgroundColor: '#f0f0f0',
              },
            },
          },
          onKeyDown: (e: any) => {
            if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
              e.stopPropagation();
            }
          },
        },
      }}
      onKeyDown={(e) => {
        if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
          e.stopPropagation();
        }
      }}
    >
      {options.length > 0 ? (
        <ListSubheader
          sx={{
            p: 0,
            m: 0,
            '&.MuiListSubheader-root': {
              px: 2,
              // py: 1,
              m: 0,
            },
            // borderBottom: '1px solid #ccc',
          }}
        >
          <Box
            sx={{
              padding: '0px',
              m: 0,
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#fff',
            }}
          >
            <TextField
              inputRef={searchRef}
              fullWidth
              variant="standard"
              placeholder={searchConfig?.placeholder || 'Search...'}
              value={search}
              onChange={(e) => {
                const val = e.target.value;
                if (val.length <= (searchConfig?.maxLength || 40)) {
                  setSearch(val);
                }
              }}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                e.stopPropagation();
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img src={searchIcon} alt="search" width={18} height={18} />
                  </InputAdornment>
                ),
                endAdornment: search && (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => setSearch('')}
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
                disableUnderline: true,
              }}
              sx={{
                '& input': {
                  fontSize: searchConfig?.fontSize || '14px',
                  fontFamily: 'DM Sans',
                },
              }}
            />
          </Box>
        </ListSubheader>
      ) : (
        <MenuItem disabled>No options available</MenuItem>
      )}

      {!required && <MenuItem value="">None</MenuItem>}

      {filteredOptions.length === 0 && search ? (
        <MenuItem
          disabled
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          No results for "{search}"
        </MenuItem>
      ) : (
        filteredOptions.map((opt) => {
          const optValue = String(opt.value);
          const isSelected = selectedValues.includes(optValue);
          return (
            <MenuItem
              key={optValue}
              value={optValue}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                paddingY: '10px !important',
                backgroundColor: isSelected ? '#F4FCFF' : 'transparent',
                '&:hover': {
                  backgroundColor: isSelected ? '#E8F5FF' : '#f5f5f5',
                },
                whiteSpace: 'normal',
                maxWidth: '100%',
              }}
            >
              <Checkbox
                checked={isSelected}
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
                style={{ padding: 0, marginRight: '5px' }}
              />
              <ListItemText
                primary={
                  <Typography
                    fontSize="14px"
                    style={{
                      wordBreak: 'break-word',
                      whiteSpace: 'normal',
                      lineHeight: 1.3,
                      fontFamily: 'DM Sans',
                    }}
                  >
                    {opt.label}
                  </Typography>
                }
              />
            </MenuItem>
          );
        })
      )}
    </Select>
  );
};

export default MultiSelectSearch;
