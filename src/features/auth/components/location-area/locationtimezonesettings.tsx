import {
  MenuItem,
  Select,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  InputAdornment,
} from '@mui/material';
import React, { useState } from 'react';

import AddIcon from '../../../../assets/AddIcon.svg';
import FilterCaret from '../../../../assets/FilterCaret.svg';
import TimesIcon from '../../../../assets/TimesIcon.svg';
import classes from '../tenant-components/TenantRegistrationLocation.module.css';

export function locationtimezonesettings() {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [weekDays] = useState([
    {
      week: [
        {
          day: 'Monday',
          hours: { start: '10:20', finish: '12:30' },
        },
        {
          day: 'Tuesday',
          hours: { start: '', finish: '' },
        },
        {
          day: 'Wednesday',
          hours: { start: '', finish: '' },
        },
        {
          day: 'Thursday',
          hours: { start: '', finish: '' },
        },
        {
          day: 'Friday',
          hours: { start: '', finish: '' },
        },
        {
          day: 'Saturday',
          hours: { start: '', finish: '' },
        },
        {
          day: 'Sunday',
          hours: { start: '', finish: '' },
        },
      ],
    },
  ]);

  return (
    <Box>
      <div>
        <div>
          <span className={classes.businessDetailsTitle}>Time settings</span>
        </div>
      </div>
      <div>
        <label
          htmlFor="#text-business-name"
          className={classes.fontSubheaderorbutton}
        >
          Select Time Zone<span style={{ color: 'red' }}>*</span>
        </label>
        <Select
          margin="dense"
          fullWidth
          type="text"
          color="info"
          autoComplete="false"
          // placeholder="Enter Contracts"
          name="Contracts"
          sx={{
            height: '50px',
            borderRadius: 2,
            marginBottom: 3,
            '& .MuiInputBase-root': {
              borderRadius: '10px',
            },
          }}
          IconComponent={() => (
            <img
              style={{ marginRight: '10px' }}
              src={FilterCaret}
              alt="industry-award"
            />
          )}
          // value={formData}
          // onChange={()=>{}}
        >
          <MenuItem value="Australia">Australia</MenuItem>
        </Select>
      </div>
      <TableContainer>
        {weekDays.map((value: any, index: number) => (
          <Table key={index}>
            <TableHead>
              <TableRow>
                <TableCell></TableCell>
                <TableCell>
                  <div style={{ display: 'flex', gap: '10rem' }}>
                    <span></span>
                    <span></span>
                  </div>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {value.week.map((value: any, index: number) => (
                <React.Fragment key={index}>
                  <TableRow>
                    <TableCell>
                      <div
                        style={{
                          display: 'flex',
                          gap: '20px',
                          alignItems: 'center',
                        }}
                      >
                        <div style={{ flexDirection: 'column' }}>
                          <span>{value.day}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <label
                        htmlFor="#text-business-name"
                        className={classes.fontSubheaderorbutton}
                      >
                        Select Time Zone<span style={{ color: 'red' }}>*</span>
                      </label>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <TextField
                          type="time"
                          value={value.hours.start}
                          // onChange={(e) => handleTimeChange()}
                          margin="dense"
                          color="info"
                          sx={{
                            borderRadius: 2,
                            '& .MuiInputBase-root': {
                              borderRadius: '10px',
                              height: '50px',
                            },
                          }}
                          size="small"
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={TimesIcon} />
                              </InputAdornment>
                            ),
                          }}
                          style={{ marginRight: 10 }}
                        />
                        <TextField
                          margin="dense"
                          color="info"
                          sx={{
                            borderRadius: 2,
                            '& .MuiInputBase-root': {
                              borderRadius: '10px',
                              height: '50px',
                            },
                          }}
                          size="small"
                          type="time"
                          value={value.hours.finish}
                          // onChange={(e) => handleTimeChange()}
                          InputLabelProps={{
                            shrink: true,
                          }}
                        />
                      </div>
                      <button
                        style={{
                          paddingLeft: 15,
                          paddingRight: 15,
                          paddingTop: 10,
                          paddingBottom: 10,
                          background: 'white',
                          borderRadius: 10,
                          border: '1px #01ADEF solid',
                          justifyContent: 'flex-start',
                          alignItems: 'center',
                          gap: 5,
                          cursor: 'pointer',
                          display: 'inline-flex',
                        }}
                      >
                        <img src={AddIcon} alt="AddIcon" />
                        <span>Split</span>
                      </button>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        ))}
      </TableContainer>
    </Box>
  );
}
