import {
  CircularProgress,
  Grid2 as Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
} from '@mui/material';
import React, { useEffect, useState } from 'react';

import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';
import 'react-toastify/dist/ReactToastify.css';

import TenantThankyouIcon from '../../../../assets/TenantThankyouIcon.svg';

import { AddStaffThankyouPage } from './addstaffthankyoupage';
import { userPaperlessStaff } from './reuseablestores';
import LocationAreaList from '../contract/documentTemplate/LocationAreaList';

interface FormFields {
  preferredName: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  phoneNumber: string;
  dateOfBirth: string;
  hiredOn: null;
  areas: string;
  defaultArea: string;
  startDate: string;
  annualSalary: number;
  overridingHourlyRate: number;
  document: string;
  locations?: any;
}

export const AddStaffReviewDtails = () => {
  const currentDate = new Date();
  const [success, setSuccess] = useState(false);
  const [comment, setComment] = useState('');
  const userAI = getUserAI();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showError, setShowError] = useState(false);
  const { StaffPaperlessId, changeValuePaperless } = userPaperlessStaff();

  const [formData, setFormData] = useState<FormFields>({
    preferredName: '',
    firstName: '',
    lastName: '',
    emailAddress: '',
    phoneNumber: '',
    dateOfBirth: '',
    hiredOn: null,
    areas: '',
    defaultArea: '',
    annualSalary: 0,
    startDate: '',
    overridingHourlyRate: 0,
    document: '',
    locations: [],
  });

  useEffect(() => {
    (async () => {
      try {
        const resposne: any = await getData(
          'staff',
          `/api/Staff/staff-confirm-onboarding?ID=${StaffPaperlessId}`,
        );
        setFormData(resposne);
        console.log(resposne);
      } catch (err) {
        console.log(err);
      }
    })();
  }, []);

  const handleSubmit = () => {
    if (comment.length === 0) {
      setShowError(true);
      setErrorMsg('This field is required!');
    } else {
      setLoading(true);
      (async () => {
        try {
          const response: any = await postData(
            `staff`,
            `/api/Staff/save-staff-confirm-onboard-message`,
            {
              tblStaffId: StaffPaperlessId,
              modifiedBy: userAI?.id,
              comment: comment,
            },
          );
          setSuccess(true);
          setLoading(false);
          changeValuePaperless(0);
        } catch (err) {
          console.log(err);
          setLoading(false);
        }
      })();
    }
  };

  return (
    <React.Fragment>
      {success ? (
        <AddStaffThankyouPage />
      ) : (
        <div className="inner-page-container flex !pt-2">
          <div className="content-area">
            <div className="bg-gray thank-you-section">
              <div className="thank-you-icon">
                <img
                  style={{ margin: 'auto' }}
                  src={TenantThankyouIcon}
                  alt="thank-you-icon"
                />
              </div>
              <h3 className="thank-you-message text-center">
                Review below details and Invite for Onboarding!
              </h3>
              <p className="text-center">
                Please review and confirm the employment details below. Upon
                confirmation,
                <br />
                an email with the next steps for onboarding will be sent.
              </p>
              <div className="thank-you-form">
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                >
                  <FormField
                    label="Preferred Name"
                    name="preferredName"
                    value={formData.preferredName}
                  />
                  <FormField
                    label="First Name"
                    name="firstName"
                    value={formData.firstName}
                    type="email"
                  />
                  <FormField
                    label="Last Name"
                    name="lastName"
                    value={formData.lastName}
                  />
                  <FormField
                    label="Email"
                    name="emailAddress"
                    value={formData.emailAddress}
                  />
                  <FormField
                    label="Phone number"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                  />
                  <FormField
                    label="Date of Birth"
                    name="dateOfBirth"
                    value={
                      formData.dateOfBirth
                        ? new Intl.DateTimeFormat('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          }).format(new Date(formData.dateOfBirth))
                        : ''
                    }
                  />
                  <FormField
                    label="Start Date"
                    name="hiredOn"
                    value={
                      formData.hiredOn
                        ? new Intl.DateTimeFormat('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          }).format(new Date(formData.hiredOn))
                        : ''
                    }
                  />
                  <FormField
                    label="Primary Location/Area"
                    name="defaultArea"
                    value={formData.defaultArea}
                  />

                  <Grid
                    size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}
                    sx={{ marginBottom: '14px' }}
                  >
                    <div className="form-group">
                      <label
                        htmlFor="Location/Area"
                        className="form-label"
                        style={{
                          color: '#222222',
                          fontWeight: 'normal',
                          opacity: 0.7,
                          marginBottom: '15px',
                          display: 'block',
                          fontSize: '16px',
                        }}
                      >
                        Location/Area
                      </label>
                      <LocationAreaList locationArea={formData.locations} />
                    </div>
                  </Grid>
                </Grid>
                <Grid
                  sx={{
                    display: 'flex',
                    flexDirection: {
                      xs: 'column-reverse',
                      sm: 'column',
                    },
                  }}
                >
                  <div className="inner-form-section">
                    <h5 className="inner-form-title">Pay Details Overview</h5>
                    <div className="table-responsive form-group">
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Pay Field</TableCell>
                            <TableCell>Old Value</TableCell>
                            <TableCell>New Value</TableCell>
                            <TableCell></TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          <TableRow>
                            <TableCell>Salary</TableCell>
                            <TableCell>Salary</TableCell>
                            <TableCell>Salary</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Salary</TableCell>
                            <TableCell>Salary</TableCell>
                            <TableCell>Salary</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Salary</TableCell>
                            <TableCell>Salary</TableCell>
                            <TableCell>Salary</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Salary</TableCell>
                            <TableCell>Salary</TableCell>
                            <TableCell>Salary</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                      {/* <div className="btn-container btn-gap flex">
                  <button className="btn btn-outline-primary btn-small">
                    <img src={AddIcon} alt="add-icon" />
                    <span>Week</span>
                  </button>
                  <button className="btn btn-outline-danger btn-small">
                    <img src={DeleteIconStaff} alt="delete-icon" />
                    <span>Week</span>
                  </button>
                </div> */}
                    </div>
                  </div>
                  <div className="inner-form-section">
                    <div className="form-group">
                      <label className="form-label">
                        Add a message for{' '}
                        {`${formData.firstName} ${formData.lastName}`}
                      </label>
                      <TextField
                        placeholder="Write a welcome message"
                        multiline
                        inputProps={{ maxLength: 2000 }}
                        error={showError}
                        helperText={errorMsg}
                        type="text"
                        color="info"
                        sx={{
                          borderRadius: 2,
                          '& .MuiInputBase-root': {
                            borderRadius: '10px',
                            background: 'rgba(255, 255, 255, 1)',
                          },
                          '& .MuiInputBase-input': {
                            padding: '12px 18px !important',
                          },
                          '& .MuiFormHelperText-root': {
                            marginLeft: 0,
                          },
                        }}
                        onChange={(e: any) => {
                          if (!e.target.value) {
                            setComment(e.target.value);
                            setErrorMsg('This field is required!');
                          } else {
                            setErrorMsg('');
                            setComment(e.target.value);
                          }
                        }}
                        variant="outlined"
                        name="message"
                        value={comment}
                      />
                    </div>
                  </div>
                </Grid>
              </div>
            </div>
            <div className="thank-you-btn">
              <button
                className="btn btn-primary"
                disabled={loading || comment.length === 0}
                onClick={handleSubmit}
              >
                {loading ? (
                  <CircularProgress size="1rem" />
                ) : (
                  `Invite to Onboarding`
                )}
              </button>
            </div>
          </div>

          <div className="side-advertise"></div>
        </div>
      )}
    </React.Fragment>
  );
};

interface FormFieldProps {
  label: string;
  name: string;
  value: string | number;
  type?: string;
  disabled?: boolean;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  value,
  type = 'text',
  disabled = true,
}) => (
  <Grid
    size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
    sx={{ marginBottom: '14px' }}
  >
    <div className="form-group">
      <label
        htmlFor={name}
        className="form-label"
        style={{
          color: '#222222',
          fontWeight: 'normal',
          opacity: 0.7,
          marginBottom: '2px',
          display: 'block',
          fontSize: '16px',
        }}
      >
        {label}
      </label>
      <TextField
        type={type}
        color="info"
        autoComplete="false"
        size="small"
        variant="standard"
        name={name}
        value={value}
        InputProps={{
          readOnly: disabled,
        }}
        sx={{
          '& .MuiInputBase-input': {
            color: '#222222',
            fontWeight: 'bold',
            fontSize: '16px',
          },
          '& .MuiInputBase-input.Mui-disabled': {
            color: '#222222',
            opacity: 1,
          },
          '& .MuiInput-underline:before': {
            borderBottom: '1px solid rgba(34, 34, 34, 0.5)',
          },
          '& .MuiInput-underline:after': {
            borderBottom: '1px solid rgba(34, 34, 34, 0.5)',
          },
          '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
            borderBottom: '1px solid rgba(34, 34, 34, 0.5)',
          },
        }}
      />
    </div>
  </Grid>
);
