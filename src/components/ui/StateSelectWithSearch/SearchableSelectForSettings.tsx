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

type OptionType = { label: string | number; value: string | number };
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

type FilterIconProps = {
  iconSrc: string;
  alt?: string;
  style?: React.CSSProperties;
};

const FilterIcon: React.FC<FilterIconProps> = React.memo(
  ({ iconSrc, alt = 'caret', style }) => (
    <span
      className="MuiSelect-icon"
      style={{ pointerEvents: 'none', paddingRight: '8px', ...style }}
    >
      <img src={iconSrc} alt={alt} />
    </span>
  ),
);

const SelectFilterIcon = () => <FilterIcon iconSrc={FilterCaret} />;

const SearchableSelectForSettings: React.FC<
  Props & Omit<SelectProps, 'onChange'>
> = ({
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
  const searchRef = useRef<HTMLInputElement | null>(null);

  // ref to the Select root element
  const selectRef = useRef<HTMLElement | null>(null);
  const [menuWidth, setMenuWidth] = useState<number | undefined>();

  // container where Menu should mount (e.g. the Popover root)
  const [menuContainer, setMenuContainer] = useState<HTMLElement | null>(null);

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

  // focus input when open
  useEffect(() => {
    if (open && searchRef.current) {
      const timer = setTimeout(() => searchRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [open, filteredOptions.length]);

  // measure menu width when open and element exists
  useEffect(() => {
    if (open && selectRef.current) {
      const rect = selectRef.current.getBoundingClientRect();
      setMenuWidth(rect.width);
    }
  }, [open]);

  // find the closest Popover root when the menu opens.
  // This is the crucial bit — we set the container only when open and selectRef is present.
  useEffect(() => {
    if (!open) {
      setMenuContainer(null);
      return;
    }

    // small timeout to let parent Popover mount (if any)
    const t = setTimeout(() => {
      try {
        if (!selectRef.current) return;
        // look for the closest ancestor with popover root class
        const popoverRoot =
          selectRef.current.closest('.MuiPopover-root') ||
          document.querySelector('.MuiPopover-root');

        // fallback: if no popover root, attach to body
        setMenuContainer((popoverRoot as HTMLElement) || document.body);
      } catch (err) {
        console.error('Failed to set menu container:', err);
        setMenuContainer(document.body);
      }
    }, 50);

    return () => clearTimeout(t);
  }, [open]);

  const handleClose = () => {
    setOpen(false);
    setTimeout(() => setSearch(''), 100);
  };

  const stopPropagation = (e: any) => e.stopPropagation();

  // helper ref setter because MUI Select may forward ref differently; ensure we capture HTMLElement
  const setSelectRef = (node: any) => {
    // prefer the DOM node if available, otherwise try to find container element
    if (!node) {
      selectRef.current = null;
      return;
    }
    // if ref is the native element
    if (node instanceof HTMLElement) {
      selectRef.current = node;
      return;
    }
    // if MUI gives an object with querySelector
    const el =
      node && 'ownerDocument' in node
        ? node.ownerDocument?.querySelector(':scope > div')
        : null;
    selectRef.current = el;
  };

  return (
    <Select
      // capture the underlying DOM node using ref callback
      ref={setSelectRef as any}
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
      IconComponent={SelectFilterIcon}
      renderValue={(selected) =>
        selected ? (
          options.find((opt) => opt.value === selected)?.label
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
            <span>{placeholder}</span>
          </Box>
        )
      }
      MenuProps={{
        // render inside the popover root if found
        disablePortal: true,
        container: menuContainer || document.body,
        PaperProps: {
          style: {
            maxHeight: searchConfig?.maxHeight || 200,
            width: menuWidth || 'auto',
            marginTop: 5,
          },
          sx: {
            overflow: 'visible',
            zIndex: 2000,
            '& .MuiMenu-list': {
              maxHeight: '200px',
              overflowY: 'auto',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              scrollbarWidth: 'thin',
              '&::-webkit-scrollbar': { width: '6px' },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#888',
                borderRadius: '4px',
              },
              '&::-webkit-scrollbar-thumb:hover': { backgroundColor: '#555' },
              '&::-webkit-scrollbar-track': { backgroundColor: '#f0f0f0' },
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
              slotProps={{
                input: {
                  inputProps: { maxLength: searchConfig?.maxLength || 30 },
                  startAdornment: (
                    <InputAdornment position="start">
                      <img
                        src={searchIcon}
                        alt="search"
                        style={{ width: 18, height: 18 }}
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
                          '&:hover': { backgroundColor: '#f0f0f0' },
                        }}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                },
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
          key={opt.value}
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

export default SearchableSelectForSettings;
