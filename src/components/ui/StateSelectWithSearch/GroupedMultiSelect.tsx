import CloseIcon from '@mui/icons-material/Close';
import ExpandMore from '@mui/icons-material/ExpandMore';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import {
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  ListSubheader,
  InputAdornment,
  TextField,
  OutlinedInput,
  Box,
  IconButton,
  Collapse,
  Typography,
} from '@mui/material';
import React, { useEffect, useState, useRef } from 'react';

import searchIcon from '@/assets/searchLocationIcon.svg';
import SelectIcon from '@/assets/FilterCaret.svg';
import { getRelativeColor } from '@/utils/utility';

const selectArrowIcon = () => (
  <span className="MuiSelect-icon">
    <img src={SelectIcon} alt="" />
  </span>
);

export interface AreaOption {
  label: string;
  value: string;
  locationName?: string;
  areaColor: string;
  tenantLocationId: string;
}

interface GroupedMultiSelectProps {
  options: AreaOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  onHierarchicalChange?: (hierarchicalNames: string[]) => void;
  placeholder?: string;
  placeholderSearch?: string;
  disabled?: boolean;
  getHierarchicalChangeID?: (hierarchicalNames: string[]) => void;
  error?: boolean;
}

const GroupedMultiSelect: React.FC<GroupedMultiSelectProps> = ({
  options,
  selected,
  onChange,
  onHierarchicalChange,
  placeholder = 'Select Area',
  placeholderSearch = 'Search Area',
  disabled = false,
  getHierarchicalChangeID,
  error = false,
}) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const searchRef = useRef<HTMLInputElement>(null);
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

  const getHierarchicalNames = (selectedValues: string[]): string[] => {
    return selectedValues.map((value) => {
      const area = options.find(
        (opt) => opt.value == value || opt.value === value.toString(),
      );

      if (!area) {
        return 'Unknown>Unknown';
      }

      const locationName = area.locationName || 'Unknown Location';
      const areaName = area.label || 'Unknown Area';

      return `${locationName}>${areaName}`;
    });
  };

  const getHierarchicalID = (selectedValues: string[]): string[] => {
    return selectedValues
      .map((value) => {
        const area = options.find(
          (opt) => opt.value === value || opt.value.toString() === value,
        );
        return area?.tenantLocationId
          ? `${area.tenantLocationId} > ${area.value}`
          : null;
      })
      .filter(Boolean) as string[];
  };

  const handleToggle = (value: string) => {
    const updated = selected.includes(value.toString())
      ? selected.filter((v) => v !== value.toString())
      : [...selected, value.toString()];

    onChange(updated);

    if (onHierarchicalChange) {
      const hierarchicalNames = getHierarchicalNames(updated);
      onHierarchicalChange(hierarchicalNames);
    }
    if (getHierarchicalChangeID) {
      const hierarchicalNames = getHierarchicalID(updated);
      getHierarchicalChangeID(hierarchicalNames);
    }
  };

  const handleLocationCheckbox = (
    e: React.MouseEvent,
    location: string,
    areas: AreaOption[],
  ) => {
    e.stopPropagation();
    const areaIds = areas.map((a) => a.value.toString());
    const allSelected = areaIds.every((id) => selected.includes(id));
    const updated = allSelected
      ? selected.filter((id) => !areaIds.includes(id.toString()))
      : [...new Set([...selected, ...areaIds.map((id) => id.toString())])];

    onChange(updated);

    // Call the new hierarchical callback if provided
    if (onHierarchicalChange) {
      const hierarchicalNames = getHierarchicalNames(updated);
      onHierarchicalChange(hierarchicalNames);
    }

    if (getHierarchicalChangeID) {
      const hierarchicalNames = getHierarchicalID(updated);
      getHierarchicalChangeID(hierarchicalNames);
    }
  };

  const handleSelectAll = () => {
    const allIds = options.map((a) => a.value.toString());
    const allSelected = allIds.every((id) => selected.includes(id.toString()));
    const updated = allSelected ? [] : allIds;

    onChange(updated);
    if (onHierarchicalChange) {
      const hierarchicalNames = getHierarchicalNames(updated);
      onHierarchicalChange(hierarchicalNames);
    }

    if (getHierarchicalChangeID) {
      const hierarchicalNames = getHierarchicalID(updated);
      getHierarchicalChangeID(hierarchicalNames);
    }
  };

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => searchRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [open, filteredGroups.length]);

  useEffect(() => {
    if (open && selectRef.current) {
      const rect = selectRef.current.getBoundingClientRect();
      setMenuWidth(rect.width);
    }
  }, [open]);

  useEffect(() => {
    if (Object.keys(collapsed).length === 0 && options.length > 0) {
      const initial = options.reduce(
        (acc, item) => {
          acc[item.tenantLocationId] = true;
          return acc;
        },
        {} as Record<string, boolean>,
      );
      setCollapsed(initial);
    }
  }, [options, filteredGroups.length]);

  useEffect(() => {
    if (selected.length > 0) {
      const hierarchicalNames = getHierarchicalNames(selected);
    }
  }, [selected, options]);

  return (
    <Select
      ref={selectRef}
      disabled={disabled}
      multiple
      fullWidth
      open={open}
      error={error}
      displayEmpty
      onOpen={() => setOpen(true)}
      onClose={() => {
        setOpen(false);
        setSearch('');
      }}
      name="area-selector"
      value={selected || []}
      onChange={() => {}}
      input={
        <OutlinedInput
          sx={{
            '& .MuiSelect-select': {
              color: '#000000 !important',
            },
            '& .MuiInputBase-input': {
              color: '#000000 !important',
            },
          }}
        />
      }
      renderValue={(selected: any[]) => {
        if (!selected || selected.length === 0) {
          return (
            <span style={{ color: '#999', fontSize: '14px', fontWeight: 400 }}>
              {placeholder}
            </span>
          );
        }
        return `${selected.length} Area(s) Selected`;
      }}
      IconComponent={selectArrowIcon}
      MenuProps={{
        PaperProps: {
          style: {
            maxHeight: 300,
            marginTop: 8,
            width: menuWidth || 'auto',

            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          },
        },
        onKeyDown: (e: any) => {
          if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
            e.stopPropagation();
          }
        },
      }}
      onKeyDown={(e) => {
        if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
          e.stopPropagation();
        }
      }}
    >
      <ListSubheader sx={{ padding: '0 !important' }}>
        <Box
          display="flex"
          alignItems="center"
          p={0}
          sx={{
            paddingLeft: '15px !important',
            paddingRight: '7px !important',
            borderBottom: '1px solid #e0e0e0',
          }}
        >
          <TextField
            variant="standard"
            placeholder={placeholderSearch}
            fullWidth
            inputRef={searchRef}
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              if (val.length <= 40) {
                setSearch(val);
              }
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
            }}
            onClick={(e) => e.stopPropagation()}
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
                py: 1.5,
                fontFamily: 'DM Sans',
              },
            }}
          />
        </Box>
      </ListSubheader>

      {filteredGroups.length === 0 && (
        <MenuItem disabled>No results for "{search}"</MenuItem>
      )}

      {filteredGroups.length !== 0 && (
        <MenuItem
          onClick={handleSelectAll}
          sx={{
            padding: '10px 0px 10px 15px !important',
            borderBottom: '1px solid #e0e0e0',
          }}
        >
          <Checkbox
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
            checked={
              options.length > 0 &&
              options.every((a) => selected.includes(a.value.toString()))
            }
            style={{ padding: 0, marginRight: '10px' }}
          />

          <span className="multi-select-level-1">All Areas</span>
        </MenuItem>
      )}

      {filteredGroups?.map(({ location, areas }) => {
        const selectedInGroup = areas.filter((a) =>
          selected.includes(a.value.toString()),
        );
        const allSelected = selectedInGroup.length === areas.length;

        return (
          <Box key={location}>
            <MenuItem
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#F4FCFF',
                pl: 2,
                borderBottom: '1px solid #e0e0e0',
              }}
            >
              <Box
                display="flex"
                alignItems="center"
                flex="1"
                sx={{ px: 1, py: 0.5, paddingLeft: '10px !important' }}
              >
                <Checkbox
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
                  checked={allSelected}
                  onClick={(e) => {
                    handleLocationCheckbox(e, location, areas);
                    setCollapsed((prev) => ({ ...prev, [location]: false })); // force open
                  }}
                  style={{ padding: 0, marginRight: '10px' }}
                />

                <Box
                  display="flex"
                  flexDirection="row"
                  alignItems="center"
                  justifyContent="space-between"
                  flex="1"
                  gap={2}
                  onClick={() =>
                    setCollapsed((prev) => ({
                      ...prev,
                      [location]: !prev[location],
                    }))
                  }
                >
                  <span className="multi-select-level-1">
                    {location}
                    {areas.length > 0 && ` (${areas.length})`}
                  </span>

                  {selectedInGroup.length > 0 && (
                    <span className="multi-selected-label">
                      {`${selectedInGroup.length} Area(s) Selected`}
                    </span>
                  )}
                </Box>
              </Box>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setCollapsed((prev) => ({
                    ...prev,
                    [location]: !prev[location],
                  }));
                }}
              >
                {collapsed[location] ? (
                  <KeyboardArrowDownIcon sx={{ color: '#01ADEF' }} />
                ) : (
                  <KeyboardArrowUpIcon sx={{ color: '#01ADEF' }} />
                )}
              </IconButton>
            </MenuItem>

            <Collapse in={!collapsed[location]}>
              {areas.map((area) => (
                <MenuItem
                  key={area.value}
                  value={area.value}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleToggle(area.value);
                  }}
                  sx={{
                    padding: '10px 10px 10px 26px !important',
                    borderLeft: `3px solid ${getRelativeColor(area.areaColor) || '#4C65FD'}`,
                    backgroundColor: '#fff',
                    borderBottom: '1px solid #e0e0e0',
                  }}
                >
                  <Checkbox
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
                    checked={selected.includes(area.value.toString())}
                    style={{ padding: 0, marginRight: '10px' }}
                  />

                  <span className="multi-select-level-2">{area.label}</span>
                </MenuItem>
              ))}
            </Collapse>
          </Box>
        );
      })}
    </Select>
  );
};

export default GroupedMultiSelect;
