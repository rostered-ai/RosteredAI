/* eslint-disable jsx-a11y/label-has-associated-control */
import { zodResolver } from '@hookform/resolvers/zod';
import { FormHelperText, Grid2 as Grid, TextField } from '@mui/material';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import { FieldLimits } from '@/constants/fieldLimits';
import Messages from '@/constants/messages';
import { getAdminAI } from '@/lib/auth';
import { FieldValidators } from '@/utils/fieldPatterns';
import { validateAustralianMobile } from '@/utils/utility';

import contactphoneIcon from '../../../../assets/contactphoneIcon.svg';
import { useAddUser } from '../api/add-user';

import { useRefetchData } from './admin-store';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

interface FormData {
  tblUserId?: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  mobileNumber: string;
  status?: number;
}
interface EditUserDialogProps {
  open: boolean;
  onClose: () => void;
  userData: FormData;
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
    .min(1, Messages.ADD_USER.mobileNumber.required)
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
const EditUserDialog: React.FC<EditUserDialogProps> = ({
  open,
  onClose,
  userData,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: userData,
  });
  useEffect(() => {
    reset(userData);
  }, [userData, reset]);

  const { setRefetchData } = useRefetchData();
  const editUser = useAddUser({
    mutationConfig: {
      onSuccess: () => {
        setRefetchData();
        toast.success('User Updated Successfully');
        onClose();
      },
    },
  });

  const admin = getAdminAI();
  const onSubmit = (data: any) => {
    console.log('Final Submitted Data:', data);
    editUser.mutate({
      data: {
        userId: userData.tblUserId,
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        emailAddress: data.emailAddress.trim(),
        mobileNumber: data.mobileNumber,
        status: userData.status,
        createdBy: admin?.id,
        modifiedBy: admin?.id,
      },
    });
    onClose();
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setValue('mobileNumber', value, { shouldValidate: true });
  };

  return (
    <PrimaryOffCanvas
      title="Edit User"
      open={open}
      onClose={onClose}
      width="xl"
      actions={[
        { label: 'Cancel', onClick: onClose, variant: 'dark' },
        {
          label: editUser.isPending ? 'Saving...' : 'Update User',
          onClick: handleSubmit(onSubmit),
          variant: 'primary',
          disabled: editUser.isPending,
        },
      ]}
    >
      {/* <MuiDialog
        title="Edit User"
        open={open}
        onClose={onClose}
        actions={[
          { label: 'Cancel', onClick: onClose, variant: 'dark' },
          {
            label: editUser.isPending ? 'Saving...' : 'Update User',
            onClick: handleSubmit(onSubmit),
            variant: 'primary',
            disabled: editUser.isPending,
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
              First Name <span style={{ color: 'red' }}>*</span>
            </label>
            <TextField
              {...register('firstName')}
              type="text"
              placeholder="Enter First Name"
              size="small"
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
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
              Last Name <span style={{ color: 'red' }}>*</span>
            </label>
            <TextField
              {...register('lastName')}
              type="text"
              placeholder="Enter Last Name"
              size="small"
              error={!!errors.lastName}
              helperText={errors.lastName?.message}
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
              Email Address <span style={{ color: 'red' }}>*</span>
            </label>
            <TextField
              {...register('emailAddress')}
              type="email"
              placeholder="Enter Email Address"
              size="small"
              error={!!errors.emailAddress}
              helperText={errors.emailAddress?.message}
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
                    // icon={contactphoneIcon}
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

export default EditUserDialog;
