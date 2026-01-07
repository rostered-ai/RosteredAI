import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import SwitchConcent from '@/components/ui/switch/switch';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import {
  Button,
  Grid,
  SelectChangeEvent,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TextField,
  IconButton,
  CircularProgress,
} from '@mui/material';
import React, { useState } from 'react';
import { z } from 'zod';

import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import { postData } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import { toast } from 'react-toastify';
import classes from './TenantRegistrationMain.module.css';

interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
}

interface ValidationErrors {
  [key: string]: {
    name?: string;
    email?: string;
    phone?: string;
  };
}

// Zod schema for phone validation
const phoneSchema = z
  .string()
  .optional()
  .superRefine((value, ctx) => {
    // Skip validation if empty or undefined
    if (!value || value.trim() === '') {
      return true;
    }

    // Check minimum length
    const digitsOnly = value.replaceAll(/\D/g, '');
    if (digitsOnly.length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.too_small,
        minimum: 10,
        type: 'string',
        inclusive: true,
        message: 'Phone number must be at least 10 digits',
      });
    }

    // Validate Australian mobile number format
    if (digitsOnly.startsWith('6104') && digitsOnly.length !== 12) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid Australian Mobile Number Format',
      });
    }
    if (
      digitsOnly.startsWith('614') &&
      !digitsOnly.startsWith('6104') &&
      digitsOnly.length !== 11
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid Australian Mobile Number Format',
      });
    }
  });

const TenantRegistrationAddStaff = ({
  handleBack,
  handleNext,
}: {
  handleBack: any;
  handleNext: any;
}) => {
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([
    { id: '1', name: '', email: '', phone: '' },
  ]);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {},
  );
  const id = getUserAI();

  const addStaffMember = () => {
    const newStaff: StaffMember = {
      id: Date.now().toString(),
      name: '',
      email: '',
      phone: '',
    };
    setStaffMembers([...staffMembers, newStaff]);
  };

  const removeStaffMember = (id: string) => {
    if (staffMembers.length > 1) {
      setStaffMembers(staffMembers.filter((member) => member.id !== id));
      // Remove validation errors for removed member
      const newErrors = { ...validationErrors };
      delete newErrors[id];
      setValidationErrors(newErrors);
    }
  };

  const validatePhone = (phone: string, memberId: string) => {
    // Clear error if field is empty
    if (!phone || phone.trim() === '') {
      setValidationErrors((prev) => ({
        ...prev,
        [memberId]: {
          ...prev[memberId],
          phone: undefined,
        },
      }));
      return true;
    }

    try {
      phoneSchema.parse(phone);
      // Clear error if validation passes
      setValidationErrors((prev) => ({
        ...prev,
        [memberId]: {
          ...prev[memberId],
          phone: undefined,
        },
      }));
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessage = error.errors[0]?.message || 'Invalid phone number';
        setValidationErrors((prev) => ({
          ...prev,
          [memberId]: {
            ...prev[memberId],
            phone: errorMessage,
          },
        }));
        return false;
      }
      return false;
    }
  };

  const updateStaffMember = (
    id: string,
    field: keyof StaffMember,
    value: string,
  ) => {
    setStaffMembers(
      staffMembers.map((member) =>
        member.id === id ? { ...member, [field]: value } : member,
      ),
    );

    // Validate phone on change
    if (field === 'phone') {
      validatePhone(value, id);
    }
  };

  const [isInviteEnabled, setIsInviteEnabled] = useState<boolean>(true);
  const providerOptions = [
    { label: 'Select Payroll', value: '' },
    { label: 'Select', value: 'g' },
    { label: 'Microsoft', value: 'm' },
  ];

  const handleChangeSelect = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;
  };

  const handleToggleChange = (event: any) => {
    setIsInviteEnabled(event.target.checked);
  };

  const handleSubmit = async () => {
    // Validate all phone numbers before submission
    let hasErrors = false;
    staffMembers.forEach((member) => {
      if (member.phone && member.phone.trim() !== '') {
        const isValid = validatePhone(member.phone, member.id);
        if (!isValid) {
          hasErrors = true;
        }
      }
    });

    if (hasErrors) {
      toast.error('Please fix the validation errors before submitting');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        sendInvitationEmail: isInviteEnabled,
        invites: staffMembers.map((s) => ({
          email: s.email,
          firstName: s.name,
          lastName: '',
          phoneNumber: s.phone,
          tenantId: id?.tenantId,
          createdBy: id?.id,
        })),
      };
      const response = await postData('user', `/save-invite-users`, payload);
      toast.success('Invite users successfully');
      handleNext();
      setLoading(false);
    } catch (error) {
      setLoading(false);

      toast.error('Failed to send invites');
    }
  };

  return (
    <div>
      <div className="inner-form">
        <div className="form-container has-sticky-btn">
          <div className="inner-form-section">
            <h3>Add Your Staff Members</h3>
            <p>
              Staff members can be manually added or imported from an external
              payroll provider.
            </p>
          </div>
          <div className="form-group mt-6">
            <label htmlFor="#Identity" className="form-label">
              Import from payroll package or upload file {''}
              <span style={{ color: 'red' }}>*</span>
            </label>

            <SearchableSelect
              name="identityProvider"
              options={providerOptions}
              value={'g'}
              onChange={handleChangeSelect}
              placeholder="Select provider"
              searchConfig={{
                placeholder: 'Search provider',
              }}
            />
          </div>
          <div className="MuiGrid-container mt-2">
            <div className="form-group flex justify-between items-center gap-2">
              <span className="form-label ">
                Send invitation email
                <InfoTooltip title="Send invitation email" />
              </span>
              <SwitchConcent
                className="input-switch"
                checked={isInviteEnabled}
                onChange={handleToggleChange}
              />
            </div>
          </div>
          <div className="table-responsive border mb-6">
            <Table
              size="small"
              aria-label="staff management table"
              style={{ padding: 0 }}
            >
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: '#F2F2F2',
                    '& th': {
                      backgroundColor: '#F2F2F2',

                      borderBottom: '1px solid #E5E7EB',
                    },
                  }}
                >
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone Number</TableCell>
                  <TableCell align="right">Use</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {staffMembers.map((member, index) => (
                  <TableRow
                    key={member.id}
                    sx={{
                      '&:last-child td, &:last-child th': { border: 0 },
                      height: '60px',
                      backgroundColor: '#FFFFFF',
                      '&:hover': {
                        backgroundColor: '#F9FAFB',
                      },
                    }}
                  >
                    <TableCell>
                      <div className="form-group">
                        <TextField
                          fullWidth
                          type="text"
                          size="small"
                          placeholder="Enter Your Name"
                          value={member.name}
                          onChange={(e) =>
                            updateStaffMember(member.id, 'name', e.target.value)
                          }
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              backgroundColor: '#FFFFFF',
                            },
                          }}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="form-group">
                        <TextField
                          fullWidth
                          placeholder="Email"
                          type="email"
                          color="info"
                          size="small"
                          name="Email"
                          value={member.email}
                          onChange={(e) =>
                            updateStaffMember(
                              member.id,
                              'email',
                              e.target.value,
                            )
                          }
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              backgroundColor: '#FFFFFF',
                            },
                          }}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={`form-group`}>
                        <PhoneInputField
                          name="Phone"
                          value={member.phone}
                          onChange={(e) =>
                            updateStaffMember(
                              member.id,
                              'phone',
                              e.target.value,
                            )
                          }
                          placeholder="(0X) XXXX XXXX"
                          error={validationErrors[member.id]?.phone}
                        />
                      </div>
                    </TableCell>
                    <TableCell align="right" sx={{ fontFamily: 'DM Sans' }}>
                      <div className="flex items-center justify-end gap-2">
                        <span
                          onClick={() => removeStaffMember(member.id)}
                          className="text-sm cursor-pointer text-primaryRed"
                        >
                          Remove
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="px-4 py-3 border-gray-200">
              <p
                onClick={addStaffMember}
                className="cursor-pointer text-sm text-primaryBlue "
              >
                Add More Staff
              </p>
            </div>
          </div>
          <div className="btn-column device-sticky-btn">
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="btn-container btn-gap flex">
                  <Button
                    className="btn btn-dark hover:bg-black"
                    onClick={handleBack}
                  >
                    Back
                  </Button>
                  <Button className="btn btn-primary" onClick={handleSubmit}>
                    {loading ? (
                      <CircularProgress
                        className={classes.circularProgress}
                        size={20}
                      />
                    ) : (
                      'Save & Next'
                    )}
                  </Button>
                </div>
              </Grid>
            </Grid>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantRegistrationAddStaff;
