import { Box, Button, Pagination, Stack } from '@mui/material';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { API_BASE_URL, getData } from '@/services/apiservices';

import AddIcon from '../../../../../assets/AddIcon.svg';
import DeleteIcon from '../../../../../assets/deleteIcon.svg';
import EditIcon from '../../../../../assets/EditIcon.svg';
import NextPageIcon from '../../../../../assets/NextPageIcon.svg';
import PrevIcon from '../../../../../assets/PrevPageIcon.svg';
import classes from '../../tenant-components/TenantRegistrationMain.module.css';
import { useManualStaff, useStaffEmployeeDetails } from '../reuseablestores';

import { EmergencyContactModal } from './addnewemergencycontactmodal';

export const AddStaffEmergencyContact = ({
  handleBack,
}: {
  handleBack: any;
  handleNext: any;
}) => {
  const navigate = useNavigate();
  const { EmployeeDetails } = useStaffEmployeeDetails();
  const [allContacts, setAllContacts] = useState([]);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(5);
  const { StaffManualId } = useManualStaff();
  const [TblStaffEmergencyContactId, setTblStaffEmergencyContactId] =
    useState('');

  const handlePageChange = (event: any, value: any) => {
    setPage(value);
  };

  useEffect(() => {
    (async () => {
      try {
        const response: any = await getData(
          'staff',
          `/get-staff-manual-emergency-contact-list-by-staff-id?ID=${StaffManualId}`,
        );
        setAllContacts(response);
        console.log(response);
      } catch (err) {
        console.log(err);
      }
    })();
  }, []);

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <span className={classes.businessDetailsTitle}>
            Emergency Contacts
          </span>
          <label
            style={{ display: 'block' }}
            className={classes.fontSubheaderorbutton}
          >
            Add and edit {EmployeeDetails.FirstName} emergency contacts
          </label>
        </div>
        {allContacts.length !== 0 && (
          <div
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              gap: 10,
              display: 'inline-flex',
            }}
          >
            <Button
              fullWidth
              onClick={() => setOpen(true)}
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
                display: 'flex',
              }}
            >
              <div
                style={{
                  color: '#01ADEF',
                  fontSize: 12,
                  fontFamily: 'DM Sans',
                  fontWeight: '500',
                }}
              >
                New Emergency Contact
              </div>
            </Button>
          </div>
        )}
      </div>

      {allContacts.length !== 0 ? (
        <React.Fragment>
          <TableContainer
            sx={{
              borderRadius: '12px',
              border: '1px #E4E4E4 solid',
              marginTop: '1rem',
            }}
            component={Paper}
          >
            <Table
              sx={{ minWidth: 650 }}
              size="small"
              aria-label="a dense table"
            >
              <TableHead style={{ backgroundColor: '#FAFAFA' }}>
                <TableRow>
                  <TableCell>
                    Contact name
                  </TableCell>
                  <TableCell>
                    Phone number
                  </TableCell>
                  <TableCell>
                    Relationship to employee
                  </TableCell>
                  <TableCell sx={{ textAlign: "right" }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {allContacts.map((value: any, index: any) => (
                  <TableRow
                    key={index}
                  >
                    <TableCell component="th" scope="row">
                      {value.contactName}
                    </TableCell>
                    <TableCell>{value.contactNumber}</TableCell>
                    <TableCell>{value.employeeRelaton}</TableCell>
                    <TableCell>
                      <div>
                        <button
                          onClick={() => {
                            setTblStaffEmergencyContactId(
                              value.TblStaffEmergencyContactId,
                            );
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          <img src={EditIcon} alt="prev-icon" />
                        </button>
                        <button style={{ cursor: 'pointer' }}>
                          <img src={DeleteIcon} alt="next-icon" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Stack
            spacing={2}
            sx={{ mt: 2 }}
            direction="row"
            justifyContent="center"
          >
            <button style={{ cursor: 'pointer' }}>
              <img src={PrevIcon} alt="prev-icon" />
            </button>
            <Pagination
              count={Math.ceil(allContacts.length / rowsPerPage)}
              page={page}
              onChange={handlePageChange}
              variant="text"
              color="primary"
              shape="rounded"
            />
            <button style={{ cursor: 'pointer' }}>
              <img src={NextPageIcon} alt="next-icon" />
            </button>
          </Stack>
        </React.Fragment>
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            paddingLeft: 20,
            paddingRight: 20,
            paddingTop: 40,
            paddingBottom: 40,
            background: '#F3F3F3',
            borderRadius: 20,
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 20,
            display: 'inline-flex',
          }}
        >
          <div
            style={{
              width: 396,
              opacity: 0.5,
              textAlign: 'center',
              color: '#222222',
              fontSize: 16,
              fontFamily: 'DM Sans',
              fontWeight: '600',
              wordWrap: 'break-word',
            }}
          >
            Employee has no emergency contacts
          </div>
          <div
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              gap: 10,
              display: 'inline-flex',
            }}
          >
            <Button
              fullWidth
              onClick={() => setOpen(true)}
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
                display: 'flex',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  color: '#01ADEF',
                  fontSize: 12,
                  fontFamily: 'DM Sans',
                  fontWeight: '500',
                }}
              >
                <img src={AddIcon} alt="AddIcon" />
                New Emergency Contact
              </div>
            </Button>
          </div>
        </div>
      )}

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
          onClick={() => navigate('/app/staff-registration')}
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
          Update & Next
        </Button>
      </div>
      <EmergencyContactModal
        TblStaffEmergencyContactId={TblStaffEmergencyContactId}
        open={open}
        setOpen={setOpen}
      />
    </>
  );
};
