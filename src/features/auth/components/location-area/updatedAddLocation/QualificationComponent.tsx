import React, { useState } from 'react';
import {
  Checkbox,
  Chip,
  Menu,
  MenuItem,
  Box,
  Typography,
  TextField,
  InputAdornment,
  ListSubheader,
  IconButton,
} from '@mui/material';
import CloseRedIcon from '../../../../../assets/RedClose.svg';
import FilterCaret from '../../../../../assets/FilterCaret.svg';
import searchIcon from '../../../../../assets/searchLocationIcon.svg';
import { QualificationComponentProps } from './type';
import CloseIcon from '@mui/icons-material/Close';
import { useLocationDataFetcher } from '@/hooks/useLocationDataFetcher';

const QualificationComponent = <T extends Record<string, any> = any>({
  anchorEl,
  setAnchorEl,
  selectedQualification,
  setSelectedQualification,
  control,
  setValue,
  getValues,
}: QualificationComponentProps<T>) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { availableQualifications } = useLocationDataFetcher();

  const filteredQualifications = availableQualifications.filter(
    (qualification) =>
      qualification.reqQualification
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  );

  const getCurrentDynamicQualifications = () => {
    const current = getValues?.('dynamicQualifications');
    return current && typeof current === 'object' ? current : {};
  };

  const hasFormFunctions = () => setValue && getValues;

  const addFormQualification = (optionId: number) => {
    if (!hasFormFunctions()) return;
    const currentValues = getCurrentDynamicQualifications();
    const newValues = { ...currentValues, [optionId]: null };
    setValue!('dynamicQualifications', newValues);
  };

  const removeFormQualification = (optionId: number) => {
    if (!hasFormFunctions()) return;
    const currentValues = getCurrentDynamicQualifications();
    const newValues = { ...currentValues };
    delete newValues[optionId];
    setValue!('dynamicQualifications', newValues);
  };

  const addSelection = (option: (typeof availableQualifications)[number]) => {
    setSelectedQualification((prev) => [...prev, option]);
  };

  const removeSelection = (optionId: number) => {
    setSelectedQualification((prev) => prev.filter((q) => q.id !== optionId));
  };

  const resetUIState = () => {
    setAnchorEl(null);
    setSearchTerm('');
  };

  const handleToggle = (option: (typeof availableQualifications)[number]) => {
    const exists = selectedQualification.some((q) => q.id === option.id);

    if (exists) {
      removeSelection(option.id);
      removeFormQualification(option.id);
    } else {
      addSelection(option);
      addFormQualification(option.id);
    }
  };

  const handleMenuClose = () => {
    resetUIState();
  };

  const handleChipDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    removeSelection(id);
    removeFormQualification(id);
  };

  return (
    <Box className="multi-select-with-search">
      <button
        className="MuiButtonBase-root"
        type="button"
        onClick={(e) => {
          e.preventDefault();
          setAnchorEl(e.currentTarget);
        }}
      >
        {selectedQualification.length === 0 ? (
          <Typography>Choose required qualifications for Area</Typography>
        ) : (
          <div className="MuiBox-root">
            {selectedQualification.map((item) => (
              <Chip
                key={item.id}
                label={item.reqQualification}
                onDelete={(e) => handleChipDelete(item.id, e)}
                deleteIcon={<img src={CloseRedIcon} alt="remove" />}
              />
            ))}
          </div>
        )}
        <img src={FilterCaret} alt="caret" />
      </button>

      <Menu
        className="multi-select-with-search-popup"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        disableAutoFocusItem
        keepMounted
        sx={{
          '& .MuiPaper-root': {
            width: anchorEl?.offsetWidth || 200,
          },
        }}
      >
        <ListSubheader>
          <TextField
            placeholder="Search qualifications..."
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
        {filteredQualifications.length === 0 ? (
          <MenuItem disabled>
            <Typography fontSize={14} color="text.secondary">
              No qualifications found
            </Typography>
          </MenuItem>
        ) : (
          filteredQualifications.map((option) => {
            const checked = selectedQualification.some(
              (q) => q.id === option.id,
            );
            return (
              <MenuItem
                key={option.id}
                onClick={(e) => {
                  e.preventDefault();
                  handleToggle(option);
                }}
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
                <Typography fontSize={14}>{option.reqQualification}</Typography>
              </MenuItem>
            );
          })
        )}
      </Menu>
    </Box>
  );
};

export default QualificationComponent;
