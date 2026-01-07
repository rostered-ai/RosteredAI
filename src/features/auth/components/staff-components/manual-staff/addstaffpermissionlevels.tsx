import {
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  FormLabel,
} from '@mui/material';
import React from 'react';

import CheckboxChecked from '../../../../../assets/CheckboxChecked.svg';
import CheckboxUnchecked from '../../../../../assets/CheckboxUnchecked.svg';
import classes from '../../tenant-components/TenantRegistrationMain.module.css';

export const AddStaffPermissionLevels = ({
  handleBack,
  handleNext,
}: {
  handleBack: any;
  handleNext: any;
}) => {
  return (
    <React.Fragment>
      <span className={classes.businessDetailsTitle}>
        Assign Permission levels
      </span>
      <>
        <label
          htmlFor="#permission-level"
          className={classes.fontSubheaderorbutton}
        >
          Permission levels
          <span style={{ color: 'red' }}>*</span>
        </label>
        <FormControl
          sx={{ display: 'block', margin: '1rem 0rem' }}
          component="fieldset"
          variant="standard"
        >
          <FormGroup>
            <FormControlLabel
              control={
                <Checkbox
                  icon={<img src={CheckboxUnchecked} alt="checkbox-1" />}
                  checkedIcon={<img src={CheckboxChecked} alt="checkbox-2" />}
                />
              }
              label={
                <React.Fragment>
                  <label
                    htmlFor="#admin"
                    className={classes.fontSubheaderorbutton}
                  >
                    Admin
                  </label>
                </React.Fragment>
              }
            />
            <FormHelperText style={{ margin: '-10px 0rem 1rem 30px' }}>
              Access to all functions in Workforce
            </FormHelperText>
            <FormControlLabel
              control={
                <Checkbox
                  icon={<img src={CheckboxUnchecked} alt="checkbox-3" />}
                  checkedIcon={<img src={CheckboxChecked} alt="checkbox-4" />}
                />
              }
              label="Manager"
            />
            <FormHelperText style={{ margin: '-10px 0rem 1rem 30px' }}>
              Manage rosters and timesheets for staff in selected location and
              can also be rostered for timesheet purposes.
            </FormHelperText>
            <FormControlLabel
              control={
                <Checkbox
                  icon={<img src={CheckboxUnchecked} alt="checkbox-5" />}
                  checkedIcon={<img src={CheckboxChecked} alt="checkbox-6" />}
                />
              }
              label="Employee"
            />
            <FormHelperText style={{ margin: '-10px 0rem 1rem 30px' }}>
              Active employee who can be rostered and use the time clock for
              timesheets
            </FormHelperText>
            <FormLabel>Customisable permissions</FormLabel>
            <FormControlLabel
              control={
                <Checkbox
                  icon={<img src={CheckboxUnchecked} alt="checkbox-7" />}
                  checkedIcon={<img src={CheckboxChecked} alt="checkbox-8" />}
                />
              }
              label="Employee - Enable Rostered desktop login"
            />
          </FormGroup>
        </FormControl>
      </>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Button
          size="large"
          variant="text"
          onClick={handleBack}
          sx={{
            mt: 2,
            color: 'white',
            fontSize: 14,
            height: '50px',
            width: '240px',
            borderRadius: '10px',
            fontFamily: 'DM Sans',
            fontWeight: '700',
            textTransform: 'uppercase',
            wordWrap: 'break-word',
            mb: 2,
            background: 'rgba(34, 34, 34, 1)',
          }}
        >
          Back
        </Button>
        <Button
          size="large"
          variant="text"
          onClick={handleNext}
          sx={{
            mt: 2,
            mb: 2,
            ml: 2,
            borderRadius: '10px',
            height: '50px',
            background: 'deepskyblue',
            fontFamily: 'DM Sans, sans-serif',
            fontWeight: 600,
            width: '240px',
            fontSize: 14,
            color: '#ffff',
            boxShadow: '0px 24px 40px -8px rgba(1, 173, 239, 0.2)',
          }}
        >
          Update & Exit
        </Button>
      </div>
    </React.Fragment>
  );
};
