/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Grid } from '@mui/material';

import React, { useEffect, useState } from 'react';
import FilterCaret from '../../../../../../assets/FilterCaret.svg';

import { TextField, Select, MenuItem, SelectChangeEvent } from '@mui/material';
import { getData } from '@/services/apiservices';

export const columnOptionsInviteLink: {
  id: string;
  label: string;
  sortable?: boolean;
  customRender?: (row: any) => JSX.Element | string;
  handleAddToExisting?: (row: any) => void;
  handleChange?: (e: SelectChangeEvent<any>) => void;
}[] = [
  {
    id: 'firstName',
    label: 'Full Name',
    sortable: true,
    customRender: (row) => {
      const first = (row.firstName || '').trim();
      const last = (row.lastName || '').trim();
      const fullName = `${first} ${last}`.trim();
      return fullName || '-';
    },
  },
  {
    id: 'email',
    label: 'Email',
    sortable: true,
    customRender: (row) => row.email || '-', // Render email or "-"
  },
  {
    id: 'phoneNumber',
    label: 'Mobile Number',
    sortable: false,
  },
  {
    id: 'access',
    label: 'Access Level',
    sortable: false,
  },
  {
    id: 'canBeMerge',
    label: 'Add to Existing',
    sortable: false,
  },
];

import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';

export const MobileNumberInput: React.FC<{
  row: any;
  onUpdate: Function;
  error?: any;
}> = ({ row, onUpdate, error }) => {
  const [mobileNumber, setMobileNumber] = useState(row.phoneNumber || '');
  const [isFocused, setIsFocused] = useState(false);

  // Keep synced with row.phoneNumber updates (if ever changed externally)
  useEffect(() => {
    setMobileNumber(row.phoneNumber || '');
  }, [row.phoneNumber]);

  const isValid = !error?.[row.id];
  const errorMessage = typeof error?.[row.id] === 'string' ? error[row.id] : '';

  const handleChange = (e: { target: { name: string; value: string } }) => {
    const value = e.target.value;
    setMobileNumber(value);
    onUpdate(row.id, { phoneNumber: value, canBeMerge: row.canBeMerge });
  };

  return (
    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
      <div
        className={`form-group ${!isValid ? 'has-error' : ''}`}
        style={{ width: '350px' }}
      >
        <PhoneInputField
          name="businessPhone"
          value={mobileNumber}
          onChange={handleChange}
          placeholder="(0X) XXXX XXXX"
          error={errorMessage}
        />
      </div>
    </Grid>
  );
};

export const AccessLevelDropdown: React.FC<{
  row: any;
  onUpdate: Function;
  accessLevelList: any;
}> = ({ row, onUpdate, accessLevelList }) => {
  const [accessLevel, setAccessLevel] = useState(
    row?.access === 'Staff' ? 'Employee' : row?.access || '',
  );

  const handleChange = (e: SelectChangeEvent<any>) => {
    const value = e.target.value;
    setAccessLevel(value);
    onUpdate(row.id, { access: value, canBeMerge: row.canBeMerge });
  };
  const allAccessLevelListOptions = accessLevelList.map((s: any) => ({
    label: s.name,
    value: s.name,
  }));
  return (
    <Grid xs={12} sm={6} md={6} lg={6} xl={6} item>
      <div className="form-group">
        <Select
          type="text"
          color="info"
          displayEmpty
          sx={{
            // height: '50px',
            borderRadius: 2,

            marginTop: 2,
            '& .MuiInputBase-root': {
              borderRadius: '10px',
            },
          }}
          className="select-button"
          size="small"
          name="employmentType"
          value={accessLevel || ''}
          onChange={handleChange}
          IconComponent={(props) => (
            <button
              {...props}
              onClick={(e) => e.stopPropagation()} // Prevent propagation if needed
            >
              <img
                src={FilterCaret}
                alt="dropdown"
                style={{ cursor: 'pointer' }}
              />
            </button>
          )}
        >
          <MenuItem value="" disabled>
            Select employment type
          </MenuItem>
          {accessLevelList.map((value: any, index: any) => (
            <MenuItem key={index} value={value.name}>
              {value.name}
            </MenuItem>
          ))}
        </Select>
      </div>
    </Grid>
  );
};
