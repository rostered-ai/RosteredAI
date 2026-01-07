import { zodResolver } from '@hookform/resolvers/zod';
import { FormHelperText, Grid2 as Grid, TextField } from '@mui/material';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import 'react-phone-input-2/lib/style.css';
import { FieldLimits } from '@/constants/fieldLimits';
import Messages from '@/constants/messages';
import { getAdminAI } from '@/lib/auth';
import { FieldValidators } from '@/utils/fieldPatterns';
import contactphoneIcon from '../../../../assets/contactphoneIcon.svg';

import { useAddUser } from '../api/add-user';

import { useRefetchData } from './admin-store';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import { validateAustralianMobile } from '@/utils/utility';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
interface AddUserDialogProps {
  open: boolean;
  onClose: () => void;
}
const userSchema = z.object({
  firstName: z
    .string()
    .min(1, Messages.ADD_USER.firstName.required)
    .refine((val) => !!val.trim() && FieldValidators.name.pattern.test(val), {
      message: FieldValidators.name.message,
    }),
  lastName: z
    .string()
    .min(1, Messages.ADD_USER.lastName.required)
    .refine((val) => !!val.trim() && FieldValidators.name.pattern.test(val), {
      message: FieldValidators.name.message,
    }),
  emailAddress: z
    .string()
    .min(1, Messages.ADD_USER.emailAddress.required)
    .email(Messages.ADD_USER.emailAddress.invalid),
  mobileNumber: z
    .string()
    .min(1, Messages.ADD_USER.mobileNumber.required) // First check if field is empty
    .superRefine((value, ctx) => {
      const error = validateAustralianMobile(
        value,
        Messages.ADD_USER.mobileNumber.required,
        Messages.ADD_USER.mobileNumber.invalid,
      );
      if (error) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: error,
        });
      }
    }),
});

const AddUserDialog: React.FC<AddUserDialogProps> = ({ open, onClose }) => {
  const defaultValues = {
    firstName: '',
    lastName: '',
    emailAddress: '',
    mobileNumber: '',
  };
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues,
  });
  const { setRefetchData } = useRefetchData();
  const addUser = useAddUser({
    mutationConfig: {
      onSuccess: (data) => {
        if (data === -1) {
          toast.error('Email already exists!');
          return;
        }
        toast.success('User Added Successfully!');
        setRefetchData();
        reset(defaultValues);
        onClose();
      },
    },
  });
  useEffect(() => {
    if (!open) {
      reset(defaultValues);
    }
  }, [open, reset]);

  // Handle close with form reset
  const handleClose = () => {
    reset(defaultValues);
    onClose();
  };
  const admin = getAdminAI();
  const onSubmit = (data: any) => {
    console.log('Final Submitted Data:', data);
    addUser.mutate({
      data: {
        userId: '00000000-0000-0000-0000-000000000000',
        ...data,
        status: 0,
        createdBy: admin?.id,
        modifiedBy: admin?.id,
      },
    });
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setValue('mobileNumber', value, { shouldValidate: true });
  };

  return (
    <PrimaryOffCanvas
      title="Add User"
      open={open}
      onClose={onClose}
      width="xl"
      actions={[
        { label: 'Cancel', onClick: handleClose, variant: 'dark' },
        {
          label: addUser.isPending ? 'Adding...' : 'Add User',
          onClick: handleSubmit(onSubmit),
          variant: 'primary',
          disabled: addUser.isPending,
        },
      ]}
    >
      {/* <MuiDialog
      title="Add User"
      open={open}
      onClose={handleClose}
      actions={[
        { label: 'Cancel', onClick: handleClose, variant: 'dark' },
        {
          label: addUser.isPending ? 'Adding...' : 'Add User',
          onClick: handleSubmit(onSubmit),
          variant: 'primary',
          disabled: addUser.isPending,
        },
      ]}
    > */}
      <Grid
        sx={{ paddingY: '10px' }}
        container
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}
      >
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label className="form-label">
              First Name
              <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
            </label>
            <TextField
              // disabled={loading}
              type="text"
              color="info"
              autoComplete="false"
              placeholder="Enter First Name"
              size="small"
              {...register('firstName')}
              error={!!errors.firstName}
              helperText={errors.firstName?.message as string}
              slotProps={{
                input: {
                  inputProps: {
                    maxLength: FieldLimits.firstName,
                  },
                },
              }}
            />
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label className="form-label">
              Last Name
              <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
            </label>
            <TextField
              // disabled={loading}
              type="text"
              color="info"
              autoComplete="false"
              placeholder="Enter Last Name"
              size="small"
              {...register('lastName')}
              error={!!errors.lastName}
              helperText={errors.lastName?.message as string}
              slotProps={{
                input: {
                  inputProps: {
                    maxLength: FieldLimits.lastName,
                  },
                },
              }}
            />
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label className="form-label">
              Email Address
              <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
            </label>
            <TextField
              // disabled={loading}
              type="email"
              autoComplete="false"
              placeholder="Enter Email Address"
              size="small"
              {...register('emailAddress')}
              error={!!errors.emailAddress}
              helperText={errors.emailAddress?.message as string}
              slotProps={{
                input: {
                  inputProps: {
                    maxLength: FieldLimits.email,
                  },
                },
              }}
            />
          </div>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
          <div className="form-group">
            <label className="form-label">
              Mobile Number
              <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
            </label>
            <Controller
              name="mobileNumber"
              control={control}
              render={({ field }) => {
                const errorMessage = errors.mobileNumber?.message ?? null;
                return (
                  <PhoneInputField
                    name="mobileNumber"
                    value={field?.value ?? null}
                    onChange={({ target }) =>
                      handlePhoneChange({
                        target,
                      } as React.ChangeEvent<HTMLInputElement>)
                    }
                    placeholder="04XX XXX XXX"
                    error={errorMessage}
                  />
                );
              }}
            />
          </div>
        </Grid>
      </Grid>
      {/* </MuiDialog> */}
    </PrimaryOffCanvas>
  );
};

export default AddUserDialog;
