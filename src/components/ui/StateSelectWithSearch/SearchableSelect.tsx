import React, { useEffect, useRef, useState } from 'react';
import {
  Select,
  MenuItem,
  TextField,
  ListSubheader,
  InputAdornment,
  SelectProps,
  Box,
  SelectChangeEvent,
  IconButton,
} from '@mui/material';
import FilterCaret from '@/assets/FilterCaret.svg';
import searchIcon from '@/assets/searchLocationIcon.svg';
import CloseIcon from '@mui/icons-material/Close';

type OptionType = {
  label: string | number;
  value: string | number;
};

type SearchMethod = 'includes' | 'startsWith' | 'exact';

export type SearchConfig = {
  placeholder?: string;
  maxHeight?: number;
  width?: string;
  maxLength?: number;
  fontSize?: string;
  searchMethod?: SearchMethod;
};

type Props = {
  disabled?: boolean;
  isLoading?: boolean;
  options: OptionType[];
  placeholder?: string;
  value: string | number | null | undefined;
  onChange: (e: SelectChangeEvent<string>) => void;
  error?: boolean;
  height?: string;
  name?: string;
  required?: boolean;
  searchConfig?: SearchConfig;
  className?: any;
  customSelectStyle?: any;
  customInputStyle?: any;
};

const SearchableSelect: React.FC<Props & Omit<SelectProps, 'onChange'>> = ({
  disabled = false,
  isLoading = false,
  options,
  value,
  onChange,
  placeholder = 'Select',
  error = false,
  height = '50px',
  name,
  required = true,
  searchConfig,
  className,
  customSelectStyle,
  customInputStyle,
  ...selectProps
}) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectRef = useRef<HTMLDivElement | null>(null);
  const [menuWidth, setMenuWidth] = useState<number | undefined>();

  const getFilteredOptions = (
    opts: OptionType[],
    term: string,
    method: SearchMethod = 'includes',
  ) => {
    const lowerSearch = term.toLowerCase();
    return opts.filter((opt) => {
      const label = String(opt.label).toLowerCase();
      if (method === 'startsWith') return label.startsWith(lowerSearch);
      if (method === 'exact') return label === lowerSearch;
      return label.includes(lowerSearch);
    });
  };

  const filteredOptions = getFilteredOptions(
    options,
    search,
    searchConfig?.searchMethod,
  );

  useEffect(() => {
    if (open && searchRef.current) {
      const timer = setTimeout(() => searchRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [open, filteredOptions.length]);

  useEffect(() => {
    if (open && selectRef.current) {
      const rect = selectRef.current.getBoundingClientRect();
      setMenuWidth(rect.width);
    }
  }, [open]);

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => setSearch(''), 100);
  };

  const stopPropagation = (e: any) => e.stopPropagation();

  return (
    <Select
      ref={selectRef}
      disabled={disabled}
      displayEmpty
      fullWidth
      name={name}
      color="info"
      size="small"
      open={open}
      onOpen={() => setOpen(true)}
      onClose={handleClose}
      value={
        typeof value === 'string' || typeof value === 'number' ? value : ''
      }
      onChange={(e) => {
        stopPropagation(e);
        onChange(e as SelectChangeEvent<string>);
      }}
      error={error}
      className={className}
      IconComponent={() => (
        <span className="MuiSelect-icon" style={{ pointerEvents: 'none' }}>
          <img src={FilterCaret} alt="caret" />
        </span>
      )}
      renderValue={(selected) =>
        selected ? (
          options.find((opt) => opt.value === selected)?.label
        ) : (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              height: '100%',
            }}
          >
            <span>{placeholder}</span>
          </Box>
        )
      }
      MenuProps={{
        PaperProps: {
          style: {
            maxHeight: searchConfig?.maxHeight || 200,
            // width: searchConfig?.width || 'auto',
            width: menuWidth || 'auto', // dynamically set
            marginTop: 5, // ✅ use px or number (8 = 8px)
          },
          sx: {
            '& .MuiMenu-list': {
              maxHeight: '200px', // Limit height again for list
              overflowY: 'auto',

              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              scrollbarWidth: 'thin', // For Firefox
              '&::-webkit-scrollbar': {
                width: '6px',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#888',
                borderRadius: '4px',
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
      {...selectProps}
    >
      {options.length > 0 ? (
        <ListSubheader sx={{ padding: 0 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              padding: '2px 0px 1px 0px',
              backgroundColor: '#fff',
            }}
            onClick={stopPropagation}
            onKeyDown={stopPropagation}
          >
            <TextField
              size="small"
              placeholder={searchConfig?.placeholder || 'Search...'}
              fullWidth
              inputRef={searchRef}
              value={search}
              onChange={(e) => {
                e.stopPropagation();
                if (e.target.value.length <= (searchConfig?.maxLength || 30)) {
                  setSearch(e.target.value);
                }
              }}
              onClick={stopPropagation}
              onKeyDown={stopPropagation}
              variant="standard"
              inputProps={{
                maxLength: searchConfig?.maxLength || 30,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <img
                      src={searchIcon}
                      alt="search"
                      style={{
                        width: '18px',
                        height: '18px',
                      }}
                    />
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
              }}
              sx={{
                '& .MuiInput-underline:before': { borderBottom: 'none' },
                '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                  borderBottom: 'none',
                },
                '& .MuiInput-underline:after': { borderBottom: 'none' },
                '& .MuiInputBase-input': {
                  padding: '0px',
                  fontSize: searchConfig?.fontSize || 'var(--font-16)',
                  color: '#222',
                  height: '100%',
                  fontFamily: 'DM Sans',
                  display: 'flex',
                  alignItems: 'center',
                  '&::placeholder': {
                    opacity: 0.5,
                    fontSize: searchConfig?.fontSize || 'var(--font-16)',
                  },
                },
              }}
            />
          </Box>
        </ListSubheader>
      ) : (
        <MenuItem disabled>No options available</MenuItem>
      )}

      {filteredOptions.length === 0 && search && (
        <MenuItem disabled>No results for "{search}"</MenuItem>
      )}

      {filteredOptions.map((opt, index) => (
        <MenuItem
          key={index}
          value={opt.value}
          disabled={(opt as any).disabled || false}
          sx={{
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            lineHeight: 1.4,
          }}
        >
          {opt.label}
        </MenuItem>
      ))}
    </Select>
  );
};

export default SearchableSelect;
