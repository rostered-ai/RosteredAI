import { Box, Button, Grid, Modal, TextField } from '@mui/material';
import { useEffect, useState } from 'react';

import 'react-toastify/dist/ReactToastify.css';
import { API_BASE_URL, getData, postData } from '@/services/apiservices';

import globalCrossIcon from '../../../../../assets/globalCrossIcon.svg';
import classes from '../../tenant-components/TenantRegistrationMain.module.css';
import { useManualStaff } from '../reuseablestores';
interface FormFields {
  contactName: string;
  contactNumber: string;
  employeeRelaton: string;
}

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'background.paper',
  borderRadius: '30px',
  boxShadow: 24,
};

export const EmergencyContactModal = ({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: any;
  TblStaffEmergencyContactId: any;
}) => {
  const [formData, setFormData] = useState<FormFields>({
    contactName: '',
    contactNumber: '',
    employeeRelaton: '',
  });
  const { StaffManualId } = useManualStaff();
  const [errors, setErrors] = useState<Partial<FormFields>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    validateField(fieldName, value);
  };

  useEffect(() => {
    (async () => {
      try {
        const response: any = await getData(
          `staff`,
          `/get-staff-manual-emergency-contact-by-id?ID=${StaffManualId}`,
        );
        setFormData;
        console.log(response);
      } catch (err) {
        console.log(err);
      }
    })();
  }, []);

  const validateField = (name: keyof FormFields, value: string) => {
    let errorMessage = '';

    switch (name) {
      case 'contactName':
        if (!value) {
          errorMessage = 'Contact Name is Required!';
        }
        break;
      case 'contactNumber':
        if (!value) {
          errorMessage = 'Contact Number is required';
        }
        break;
      case 'employeeRelaton':
        if (!value) {
          errorMessage = 'Employee Relation is required';
        }
        break;
      default:
        break;
    }

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: errorMessage,
    }));
  };

  const handleSubmit = () => {
    (async () => {
      try {
        const response: any = await postData(
          'staff',
          `/add-staff-manual-emergency-contact`,
          {
            tblStaffId: StaffManualId,
            contactName: formData.contactName,
            mobileNumber: formData.contactNumber,
            relationship: formData.employeeRelaton,
            isActive: true,
            createdBy: 0,
            createdDate: '',
            modifiedBy: null,
            modifiedDate: '',
          },
        );
        console.log(response);
      } catch (err) {
        console.error(err);
      }
    })();
  };
  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      aria-labelledby="parent-modal-title"
      aria-describedby="parent-modal-description"
    >
      <Box sx={style}>
        <div
          style={{
            width: '100%',
            height: '100%',
            paddingLeft: 40,
            paddingRight: 40,
            paddingTop: 30,
            paddingBottom: 30,
            borderBottom: '1px rgba(34, 34, 34, 0.10) solid',
            justifyContent: 'space-between',
            alignItems: 'center',
            display: 'inline-flex',
          }}
        >
          <div
            style={{
              flex: '1 1 0',
              flexDirection: 'column',
              justifyContent: 'flex-start',
              alignItems: 'flex-start',
              gap: 10,
              display: 'inline-flex',
            }}
          >
            <div
              style={{
                color: '#222222',
                fontSize: 30,
                fontFamily: 'DM Sans',
                fontWeight: '600',
                wordWrap: 'break-word',
              }}
            >
              New Emergency Contact
            </div>
          </div>
          <div
            onClick={() => setOpen(false)}
            tabIndex={0}
            onKeyDown={() => setOpen(false)}
            role="button"
            style={{
              cursor: 'pointer',
              padding: 10,
              borderRadius: 32,
              top: '7px',
              right: '7px',
              position: 'absolute',
              border: '1px #FF6565 solid',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 5,
              display: 'flex',
            }}
          >
            <img src={globalCrossIcon} alt="globalCrossIcon" />
          </div>
        </div>
        <form style={{ padding: '40px' }}>
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid item xs={6}>
              <div>
                <label
                  htmlFor="#contact-name"
                  className={classes.fontSubheaderorbutton}
                >
                  Contact Name<span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  margin="dense"
                  placeholder="Enter your Contact Name"
                  type="text"
                  fullWidth
                  color="info"
                  sx={{
                    borderRadius: 2,
                    marginBottom: 3,
                    '& .MuiInputBase-root': {
                      borderRadius: '10px',
                      height: '50px',
                    },
                  }}
                  size="small"
                  name="contactName"
                  value={formData.contactName}
                  onChange={handleChange}
                  error={!!errors.contactName}
                  helperText={errors.contactName}
                />
              </div>
            </Grid>
            <Grid item xs={6}>
              <div>
                <label
                  htmlFor="#employee-relation"
                  className={classes.fontSubheaderorbutton}
                >
                  Relationship to employee
                  <span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  margin="dense"
                  fullWidth
                  type="text"
                  color="info"
                  autoComplete="false"
                  placeholder="Enter employee name"
                  size="small"
                  name="employeeRelaton"
                  sx={{
                    borderRadius: 2,
                    marginBottom: 3,
                    '& .MuiInputBase-root': {
                      borderRadius: '10px',
                      height: '50px',
                    },
                  }}
                  value={formData.employeeRelaton}
                  onChange={handleChange}
                  error={!!errors.employeeRelaton}
                  helperText={errors.employeeRelaton}
                />
              </div>
            </Grid>
          </Grid>

          <div>
            <label
              htmlFor="#require-quilification"
              className={classes.fontSubheaderorbutton}
            >
              Require Qualification<span style={{ color: 'red' }}>*</span>
            </label>

            <TextField
              margin="dense"
              fullWidth
              type="text"
              color="info"
              autoComplete="false"
              placeholder="Enter Require Qualification"
              size="small"
              name="employeeRelaton"
              sx={{
                borderRadius: 2,
                marginBottom: 3,
                '& .MuiInputBase-root': {
                  borderRadius: '10px',
                  height: '50px',
                },
              }}
              value={formData.employeeRelaton}
              onChange={handleChange}
              error={!!errors.employeeRelaton}
              helperText={errors.employeeRelaton}
            />
          </div>
        </form>
        <div
          style={{
            borderTop: '1px rgba(34, 34, 34, 0.10) solid',
            width: '100%',
            height: '100%',
            padding: 40,
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-end',
            gap: 40,
            display: 'inline-flex',
          }}
        >
          <div
            style={{
              gap: 20,
              display: 'inline-flex',
            }}
          >
            <Button
              onClick={() => setOpen(false)}
              style={{
                width: 160,
                height: 50,
                color: '#ffff',
                fontWeight: 600,
                position: 'relative',
                background: '#222222',
                boxShadow: '0px 24px 40px -8px rgba(0, 0, 0, 0.20)',
                borderRadius: 10,
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              style={{
                width: 160,
                height: 50,
                color: '#ffff',
                fontWeight: 600,
                position: 'relative',
                background: 'rgba(1, 173, 239, 1)',
                boxShadow: '0px 24px 40px -8px rgba(0, 0, 0, 0.20)',
                borderRadius: 10,
              }}
            >
              Add Contacts
            </Button>
          </div>
        </div>
      </Box>
    </Modal>
  );
};
