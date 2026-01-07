import React, { useEffect, useState } from 'react';
import {
  Popover,
  FormGroup,
  FormControlLabel,
  Switch,
  styled,
} from '@mui/material';

import { UsedFieldSettingsProps } from '../../type';
import SearchableSelectForSettings from '@/components/ui/StateSelectWithSearch/SearchableSelectForSettings';

const validationList = [
  { label: 'None', value: 'None' },
  //{ label: 'Length', value: 'Length' },
  { label: 'Numbers Only', value: 'NumbersOnly' },
  { label: 'Letters Only', value: 'LettersOnly' },
];

const AntSwitch = styled(Switch)(({ theme }) => ({
  width: 28,
  height: 16,
  padding: 0,
  display: 'flex',
  '&:active': {
    '& .MuiSwitch-thumb': {
      width: 12,
    },
    '& .MuiSwitch-switchBase.Mui-checked': {
      transform: 'translateX(9px)',
    },
  },
  '& .MuiSwitch-switchBase': {
    padding: 2,
    '&.Mui-checked': {
      transform: 'translateX(12px)',
      color: '#fff',
      '& + .MuiSwitch-track': {
        opacity: 1,
        backgroundColor: '#01ADEF',
        ...theme.applyStyles('dark', {
          backgroundColor: '#01ADEF',
        }),
      },
    },
  },
  '& .MuiSwitch-thumb': {
    boxShadow: '0 2px 4px 0 rgb(0 35 11 / 20%)',
    width: 12,
    height: 12,
    borderRadius: 6,
    transition: theme.transitions.create(['width'], {
      duration: 200,
    }),
  },
  '& .MuiSwitch-track': {
    borderRadius: 16 / 2,
    opacity: 1,
    backgroundColor: 'rgba(0,0,0,.25)',
    boxSizing: 'border-box',
    ...theme.applyStyles('dark', {
      backgroundColor: 'rgba(255,255,255,.35)',
    }),
  },
}));

const UsedFieldSettings: React.FC<UsedFieldSettingsProps> = ({
  title,
  id,
  open,
  anchorEl,
  required,
  pattern,
  handleClose,
  handleRequired,
  handleValidation,
}) => {
  const [validation, setValidation] = useState<string>('None');

  useEffect(() => {
    if (pattern === '[0-9]*') {
      setValidation('NumbersOnly');
    } else if (pattern === '[A-Z,a-z]*') {
      setValidation('LettersOnly');
    } else {
      setValidation('None');
    }
  }, [pattern]);

  const handleChangeValidation = (e: any) => {
    setValidation(e.target.value);
    let validation = '';
    if (e.target.value === 'NumbersOnly') {
      validation = '[0-9]*';
    } else if (e.target.value === 'LettersOnly') {
      validation = '[A-Z,a-z]*';
    }
    handleValidation(e.target.value, validation);
  };
  const handleSwitchChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    checked: boolean,
  ) => {
    handleRequired(checked);
  };

  return (
    <Popover
      id={id}
      open={open}
      anchorEl={anchorEl}
      onClose={handleClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
      }}
      disablePortal
      container={anchorEl?.parentElement}
      slotProps={{
        paper: {
          sx: {
            mt: 1,
            width: '200px',
            maxWidth: '100%',
            padding: '8px',
            overflow: 'visible',
            zIndex: 1500,
          },
        },
      }}
    >
      <div>
        {title === 'Text' && (
          <FormGroup>
            <SearchableSelectForSettings
              name="validation"
              options={validationList}
              value={validation}
              onChange={(value: any) => handleChangeValidation(value)}
              placeholder="Validation"
              searchConfig={{
                placeholder: 'Search Validation',
              }}
            />
          </FormGroup>
        )}
        <FormGroup
          sx={{
            '&.MuiFormGroup-root': {
              borderRadius: '7px',
              height: '30px',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
              paddingLeft: '12px',

              '&:hover': {
                backgroundColor: 'rgb(1 173 239 / 10%)',
              },
            },
          }}
        >
          <FormControlLabel
            sx={{
              '& .MuiFormControlLabel-label': {
                fontSize: '14px',
                fontFamily: 'DM Sans',
                paddingLeft: '10px',
              },
            }}
            control={
              <AntSwitch checked={required} onChange={handleSwitchChange} />
            }
            label="Required"
          />
        </FormGroup>
      </div>
    </Popover>
  );
};

export default UsedFieldSettings;
