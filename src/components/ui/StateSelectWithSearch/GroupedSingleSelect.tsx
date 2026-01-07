import ExpandMore from '@mui/icons-material/ExpandMore';
import {
  Select,
  MenuItem,
  ListSubheader,
  InputAdornment,
  TextField,
  OutlinedInput,
  Box,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import searchIcon from '@/assets/searchLocationIcon.svg';
import { getRelativeColor } from '@/utils/utility';
import CloseIcon from '@mui/icons-material/Close';

import FilterCaret from '@/assets/FilterCaret.svg';

export interface AreaOption {
  label: string;
  value: string;
  locationName?: string;
  areaColor: string;
  tenantLocationId: string;
}

interface GroupedSingleSelectProps {
  options: AreaOption[];
  selected: string;
  onChange: (selected: any) => void;
  placeholder?: string;
  disabled?: boolean;
}

const GroupedSingleSelect: React.FC<GroupedSingleSelectProps> = ({
  options,
  selected,
  onChange,
  placeholder = 'Select Area',
  disabled = false,
}) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const selectedItemRef = useRef<HTMLLIElement>(null);
  const selectRef = useRef<HTMLDivElement | null>(null);

  const [menuWidth, setMenuWidth] = useState<number | undefined>();

  const grouped = options.reduce<Record<string, AreaOption[]>>((acc, opt) => {
    const loc = opt.locationName || opt.tenantLocationId || 'Unknown Location';
    acc[loc] = acc[loc] || [];
    acc[loc].push(opt);
    return acc;
  }, {});

  const filteredGroups = Object.entries(grouped)
    .map(([location, areas]) => ({
      location,
      areas: areas.filter((a) =>
        a.label.toLowerCase().includes(search.toLowerCase()),
      ),
    }))
    .filter((group) => group.areas.length > 0);

  useEffect(() => {
    if (open && selectRef.current) {
      const rect = selectRef.current.getBoundingClientRect();
      setMenuWidth(rect.width);
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        searchRef.current?.focus();
        selectedItemRef.current?.scrollIntoView({ block: 'center' });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  return (
    <Select
      ref={selectRef}
      disabled={disabled}
      fullWidth
      open={open}
      value={selected || ''}
      onOpen={() => setOpen(true)}
      onClose={() => {
        setOpen(false);
        setSearch('');
      }}
      onChange={() => { }}
      input={<OutlinedInput />}
      displayEmpty
      IconComponent={() => (
        <span>
          <img
            style={{ marginRight: '15px', pointerEvents: 'none' }}
            src={FilterCaret}
            alt="caret"
          />
        </span>
      )}
      renderValue={(val: any) =>
        !val ? (
          <span style={{ color: '#999', fontSize: '14px', fontWeight: 400 }}>
            {placeholder}
          </span>
        ) : (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              height: '100%', 
            }}
          >
            <span
              style={{
                borderLeft: `2px solid ${getRelativeColor(options.find((opt) => opt?.value === val)?.areaColor || '') || '#4C65FD'}`,
                paddingLeft: '8px', 
                display: 'inline-block',
              }}
            >
              {options.find((opt) => opt.value === val)?.label || val}
            </span>
          </Box>
        )
      }
      MenuProps={{
        PaperProps: {
          style: {
            maxHeight: 300,
            marginTop: 8,
            width: menuWidth || 'auto', 
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          },
        },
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
              placeholder={placeholder || 'Search...'}
              value={search}
              onChange={(e) => {
                const val = e.target.value;
                if (val.length <= 40) {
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
                  fontSize: '14px',
                  fontFamily: 'DM Sans',
                },
              }}
            />
          </Box>
        </ListSubheader>
      ) : (
        <MenuItem disabled>No options available</MenuItem>
      )}

      {filteredGroups.length === 0 && (
        <MenuItem disabled>No results for "{search}"</MenuItem>
      )}

      {filteredGroups.map(({ location, areas }) => (
        <Box key={location}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#F4FCFF',
              borderBottom: '1px solid #e0e0e0',
              px: 2,
              py: 1.5,
              cursor: 'default',
              userSelect: 'none',
            }}
          >
            <Tooltip title={location}>
              <Typography
                fontWeight={700}
                color="#222"
                fontFamily="DM Sans"
                fontSize="16px"
                lineHeight="100%"
                sx={{
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {location}
              </Typography>
            </Tooltip>
            {/* <EllipsisText text={location} /> */}
          </Box>
          {areas.map((area) => {
            const isSelected = selected === area.value;

            return (
              <MenuItem
                key={area.value}
                value={area.value}
                ref={isSelected ? selectedItemRef : null}
                sx={{
                  padding: '10px 10px 10px 20px !important',
                  borderLeft: `3px solid ${getRelativeColor(area.areaColor) || '#4C65FD'}`,
                  backgroundColor: isSelected
                    ? (area.areaColor ?? '#E4DFED')
                    : '#fff',
                  '&:hover': {
                    backgroundColor: isSelected ? area.areaColor : '#f5f5f5',
                  },
                  borderBottom: '1px solid #e0e0e0',
                  fontWeight: isSelected ? 600 : 400,
                }}
                onClick={() => onChange(area)}
              >
                <Tooltip title={area.label}>
                  <span
                    style={{
                      fontWeight: 400,
                      color: '#222',
                      fontFamily: 'DM Sans',
                      fontSize: '16px',
                      lineHeight: '100%',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {area.label}
                  </span>
                </Tooltip>
              </MenuItem>
            );
          })}
        </Box>
      ))}
    </Select>
  );
};

export default GroupedSingleSelect;

const EllipsisText: React.FC<{ text: string }> = ({ text }) => {
  const textRef = useRef<HTMLDivElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const el = textRef.current;
    if (el) {
      setIsTruncated(el.scrollWidth > el.clientWidth);
    }
  }, [text]);

  const textElement = (
    <Typography
      ref={textRef}
      fontWeight={700}
      color="#222"
      fontFamily="DM Sans"
      fontSize="16px"
      lineHeight="100%"
      sx={{
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        width: '100%',
      }}
    >
      {text}
    </Typography>
  );

  return isTruncated ? (
    <Tooltip title={text}>{textElement}</Tooltip>
  ) : (
    textElement
  );
};
