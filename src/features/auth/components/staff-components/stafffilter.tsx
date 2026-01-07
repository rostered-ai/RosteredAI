import {
  Menu,
  MenuItem,
  Button,
  Checkbox,
  Grid,
  Box,
  TextField,
} from '@mui/material';
import { useState, useEffect, MouseEvent } from 'react';

import FilterCaret from '../../../../assets/FilterCaret.svg';

interface FilterOption {
  id: string;
  label: string;
}

interface StaffData {
  [key: string]: any;
}

interface FilterMenuProps {
  selectedFilters: Record<string, string[]>;
  setSelectedFilters: (filters: Record<string, string[]>) => void;
  staffData: StaffData[];
}

const filterOptions: FilterOption[] = [
  { id: 'areas', label: 'Area' },
  { id: 'tags', label: 'Tags' },
  { id: 'qualification', label: 'Qualification' },
  { id: 'payrollId', label: 'Payroll ID' },
  { id: 'position', label: 'Position' },
  { id: 'document', label: 'Documents' },
];

const FilterMenu: React.FC<FilterMenuProps> = ({
  selectedFilters,
  setSelectedFilters,
  staffData,
}: {
  selectedFilters: any;
  setSelectedFilters: any;
  staffData: any;
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [currentFilter, setCurrentFilter] = useState<string | null>(null);
  const [filterOptionsData, setFilterOptionsData] = useState<
    Record<string, string[]>
  >({});
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (staffData.length) {
      const extractedFilters: any = {};
      filterOptions.forEach(({ id }) => {
        extractedFilters[id] = [
          ...new Set(staffData.map((item: any) => item[id]).filter(Boolean)),
        ];
      });
      setFilterOptionsData(extractedFilters);
    }
  }, [staffData]);

  const handleClick = (
    event: MouseEvent<HTMLButtonElement>,
    filterId: string,
  ) => {
    setAnchorEl(event.currentTarget);
    setCurrentFilter(filterId);
    setSearchQuery('');
  };

  const handleClose = () => {
    setAnchorEl(null);
    setCurrentFilter(null);
    setSearchQuery('');
  };

  const handleFilterToggle = (filterId: string, option: string) => {
    console.log(setSelectedFilters);
    setSelectedFilters((prev: any) => ({
      ...prev,
      [filterId]: prev[filterId]?.includes(option)
        ? prev[filterId].filter((item: any) => item !== option)
        : [...(prev[filterId] || []), option],
    }));
  };

  return (
    <Box>
      <Grid container spacing={2}>
        {filterOptions.map(({ id, label }) => (
          <Grid item xs={6} key={id}>
            <Button
              onClick={(event) => handleClick(event, id)}
              style={{
                padding: '8px 15px',
                border: '1px solid black',
                borderRadius: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                width: '100%',
              }}
            >
              <span>Select {label}</span>
              <img src={FilterCaret} alt="filter-caret" />
            </Button>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl) && currentFilter === id}
              onClose={handleClose}
            >
              <Box p={1}>
                <TextField
                  fullWidth
                  placeholder={`Search ${label}`}
                  variant="outlined"
                  size="small"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </Box>
              {filterOptionsData[id]
                ?.filter((option) =>
                  option.toLowerCase().includes(searchQuery.toLowerCase()),
                )
                .map((option) => (
                  <MenuItem
                    key={option}
                    onClick={() => handleFilterToggle(id, option)}
                  >
                    <Checkbox checked={selectedFilters[id]?.includes(option)} />{' '}
                    {option}
                  </MenuItem>
                ))}
            </Menu>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default FilterMenu;
