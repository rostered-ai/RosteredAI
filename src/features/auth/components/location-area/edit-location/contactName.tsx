import React, { Dispatch, SetStateAction } from 'react';
import {
  Checkbox,
  Chip,
  Menu,
  MenuItem,
  Box,
  ButtonBase,
  Typography,
} from '@mui/material';
import CloseRedIcon from '../../../../../assets/RedClose.svg';
import FilterCaret from '../../../../../assets/FilterCaret.svg';
import { Qualification } from '../updatedAddLocation/type';
import { UserOptions } from '../updatedEditLocation/types';

export interface ContactNameComponentProps {
  anchorEl: HTMLElement | null;
  setAnchorEl: Dispatch<SetStateAction<HTMLElement | null>>;
  selectedQualification: { label: string; value: string | null }[];
  setSelectedQualification: Dispatch<
    SetStateAction<{ label: string; value: string | null }[]>
  >;
  options: { label: string; value: string | null }[];
  title: string;
  handleChipDelete: (value: string | null, e: React.MouseEvent) => void;
}

const ContactName = ({
  anchorEl,
  setAnchorEl,
  selectedQualification,
  setSelectedQualification,
  options,
  title,
  handleChipDelete,
}: ContactNameComponentProps) => {
  const handleToggle = (option: { label: string; value: string | null }) => {
    const exists = selectedQualification.some((q) => q.value === option.value);
    if (exists) {
      setSelectedQualification([]);
    } else {
      setSelectedQualification([option]);
    }
    setAnchorEl(null);
  };

  const mergedOptions = [
    ...options,
    ...selectedQualification.filter(
      (sel) =>
        sel.value === null || !options.some((opt) => opt.value === sel.value),
    ),
  ];

  return (
    <Box>
      <ButtonBase
        onClick={(e) => setAnchorEl(e.currentTarget)}
        sx={{
          border: '1px solid #ccc',
          borderRadius: 2,
          padding: '10px 12px',
          minHeight: 44,
          maxHeight: 120,
          overflowY: 'auto',
          width: '100%',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', flex: 1 }}>
          {selectedQualification.length === 0 ? (
            <Typography color="text.secondary" fontSize={14}>
              {title}
            </Typography>
          ) : (
            selectedQualification.map((item) => (
              <Chip
                key={item.value ?? item.label}
                label={item.label}
                onDelete={(e) => handleChipDelete(item.value, e)}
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
            ))
          )}
        </Box>
        <img src={FilterCaret} alt="caret" />
      </ButtonBase>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        disableAutoFocusItem
        keepMounted
        sx={{
          '& .MuiPaper-root': {
            borderRadius: 2,
            width: anchorEl?.offsetWidth || 200,
            maxHeight: 300,
            boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
            overflowY: 'auto',
            scrollbarWidth: 'thin',
            '&::-webkit-scrollbar': { width: '4px' },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#ccc',
              borderRadius: 2,
            },
            '&::-webkit-scrollbar-thumb:hover': {
              backgroundColor: '#aaa',
            },
          },
        }}
      >
        {mergedOptions.map((option) => {
          const checked = selectedQualification.some(
            (q) => q.value === option.value && q.label === option.label,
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

export default ContactName;
