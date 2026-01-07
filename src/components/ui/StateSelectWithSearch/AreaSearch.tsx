import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  IconButton,
  TextField,
  InputAdornment,
  Popper,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Grid
} from '@mui/material';
import SearchIcon from '@/assets/SearchTagIcon.svg';

interface Area {
  tenantAreaId: string;
  areaName: string;
  locationName: string;
  areaColor: string;
  tenantLocationId: string;
}

interface Props {
  areas: Area[];
  selectedGlobalArea: any | null;
  setSelectedGlobalArea: (area: any | null) => void;
  applyAreaToAll: (area: Area | null) => void;
}

const AreaSearch: React.FC<Props> = ({
  areas,
  selectedGlobalArea,
  setSelectedGlobalArea,
  applyAreaToAll,
}) => {
  const [inputValue, setInputValue] = React.useState('');
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const selectRef = useRef<HTMLDivElement | null>(null);
  const [menuWidth, setMenuWidth] = useState<number | undefined>();

  useEffect(() => {
    if (anchorEl && selectRef.current) {
      const rect = selectRef.current.getBoundingClientRect();
      setMenuWidth(rect.width);
    }
  }, [anchorEl]);

  const handleClear = () => {
    setSelectedGlobalArea(null);
    applyAreaToAll(null);
    setInputValue('');
  };

  const handleSelect = (area: Area) => {
    setSelectedGlobalArea(area);
    applyAreaToAll(area);
    setInputValue('');
    setAnchorEl(null);
  };

  const filteredOptions =
    inputValue.length >= 3
      ? areas.filter((a) =>
        a.areaName.toLowerCase().includes(inputValue.toLowerCase()),
      )
      : [];

  return (<Grid
    container
    rowSpacing={1}
    columnSpacing={{ xs: 1, sm: 2, md: 3 }}
  >
    <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
      <div ref={selectRef}>
        {selectedGlobalArea ? (
          <div className='multiple-data-input-group'>
            <div className='multiple-data-input'>
              <span>
                {selectedGlobalArea.areaName}
              </span>
              <button onClick={handleClear} className='multiple-data-input-remove'>
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M4.23202 5.00001L0 0.767998L0.767999 0L5.00001 4.23197L9.23201 0L10 0.767998L5.768 5.00001L10 9.23195L9.23201 10L5.00001 5.76801L0.767999 10L0 9.23195L4.23202 5.00001Z" fill="#FF204E"></path></svg>
              </button>
            </div>
          </div>
        ) : (
          <TextField
            placeholder="Search for an area or location"
            inputRef={inputRef}
            value={inputValue}
            onChange={(e) => {
              const val = e.target.value;
              setInputValue(val);
              if (val.length >= 3) {
                setAnchorEl(inputRef.current);
              } else {
                setAnchorEl(null);
              }
            }}
            variant="outlined"
            size="small"
            fullWidth
            sx={{
              backgroundColor: '#fff',
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <img
                    src={SearchIcon}
                    alt="search"
                    style={{
                      width: '20px',
                      height: '20px',
                    }}
                  />
                </InputAdornment>
              ),
            }}
          />
        )}

        {/* Popper dropdown */}
        {!selectedGlobalArea && anchorEl && (
          <Popper
            open
            anchorEl={anchorEl}
            placement="bottom-start"
            style={{ zIndex: 1300 }}
          >
            <Paper
              sx={{
                mt: 1,
                maxHeight: 300,
                overflowY: 'auto',
                width: menuWidth || 'auto', // dynamically set,
              }}
            >
              {inputValue.length >= 3 ? (
                filteredOptions.length > 0 ? (
                  <List dense>
                    {filteredOptions.map((area) => (
                      <ListItem disablePadding key={area.tenantAreaId}>
                        <ListItemButton onClick={() => handleSelect(area)}>
                          <ListItemText
                            primary={area.areaName}
                            sx={{
                              color: '#222',
                              fontSize: 14,
                              lineHeight: '100%',
                              fontFamily: 'DM Sans',
                            }}
                          />
                        </ListItemButton>
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Box
                    sx={{
                      p: 2,
                      textAlign: 'center',
                      color: '#222',
                      fontSize: 14,
                      lineHeight: '100%',
                      fontFamily: 'DM Sans',
                    }}
                  >
                    No result found
                  </Box>
                )
              ) : null}
            </Paper>
          </Popper>
        )}
      </div>
    </Grid>
  </Grid>
  );
};

export default AreaSearch;
