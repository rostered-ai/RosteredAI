import { zodResolver } from '@hookform/resolvers/zod';
import { FormHelperText, InputAdornment, TextField } from '@mui/material';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import InfoTooltip from '@/components/ui/tooltip/tooltip';
import Messages from '@/constants/messages';
import { getUserAI } from '@/lib/auth';

import userLogo from '../../../../../assets/userLogo.svg';
import { useRefetchData } from '../../admin-components/admin-store';
import { useAddEmergencyContact } from '../api/add-emergency-contact';
import { useStaff } from '../reuseablestores';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import { validateAustralianMobile } from '@/utils/utility';

interface SelectedContact {
  contactName: string;
  relationship: string;
  mobileNumber: string;
  tblStaffEmergencyContactId?: any;
  tblStaffId: any;
}
interface AddContactDialogProps {
  open: boolean;
  onClose: () => void;
  selectedConatact?: SelectedContact;
}
const userSchema = z.object({
  contactName: z.string().min(1, 'Contact Name Is Required'),
  relationship: z.string().min(1, 'Employee Name Is Required'),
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

const AddContactDialog: React.FC<AddContactDialogProps> = ({
  open,
  onClose,
  selectedConatact,
}) => {
  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: {
      contactName: '',
      relationship: '',
      mobileNumber: '',
    },
  });
  useEffect(() => {
    if (open) {
      reset({
        contactName: selectedConatact?.contactName || '',
        relationship: selectedConatact?.relationship || '',
        mobileNumber: selectedConatact?.mobileNumber || '',
      });
    }
  }, [open, selectedConatact, reset]);
  const { staffDetails } = useStaff();
  const { setRefetchData } = useRefetchData();
  const addEmergency = useAddEmergencyContact({
    mutationConfig: {
      onSuccess: () => {
        toast.success(
          selectedConatact?.tblStaffEmergencyContactId
            ? 'Emergency Contact Updated Successfully!'
            : 'Emergency Contact Added Successfully!',
        );
        setRefetchData();
        onClose();
        reset();
      },
      onError: () => {
        toast.error('Something went wrong, please try again later.');
      },
    },
  });
  const handleClose = () => {
    onClose();
    reset();
  };
  const user = getUserAI();
  const onSubmit = (data: any) => {
    addEmergency.mutate({
      data: {
        tblStaffId: staffDetails.tblStaffId,
        ...data,
        status: 0,
        isActive: true,
        createdBy: user?.id,
        modifiedBy: user?.id,
        createdDate: new Date().toISOString(),
        tblStaffEmergencyContactId: selectedConatact?.tblStaffEmergencyContactId
          ? selectedConatact?.tblStaffEmergencyContactId
          : '00000000-0000-0000-0000-000000000000',
      },
    });
  };

  const renderActions = () => {
    return [
      {
        label: selectedConatact?.tblStaffEmergencyContactId
          ? 'Update Contact'
          : 'Add Contact',
        onClick: () => {
          handleSubmit(onSubmit)();
        },
        variant: 'primary' as const,
        type: 'submit' as const,
        disabled: addEmergency.isPending,
      },
      {
        label: 'Cancel',
        variant: 'dark' as const,
        onClick: () => {
          handleClose();
        },
        type: 'button' as const,
        disabled: addEmergency.isPending,
      },
    ];
  };

  return (
    <PrimaryOffCanvas
      title={
        selectedConatact?.tblStaffEmergencyContactId
          ? 'Edit Emergency Contact'
          : 'New Emergency Contact'
      }
      width="base"
      side="right"
      open={open}
      onClose={handleClose}
      leftActions={renderActions()}
    >
      <div className="form-group-container">
        <div className="form-group">
          <label className="form-label">
            Contact Name <span style={{ color: 'red' }}>*</span>{' '}
          </label>
          <TextField
            type="text"
            color="info"
            autoComplete="false"
            placeholder="Enter contact name"
            size="small"
            slotProps={{
              htmlInput: {
                maxLength: 31,
              },
            }}
            {...register('contactName')}
            error={!!errors.contactName}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <img alt="micro" src={userLogo} />
                </InputAdornment>
              ),
            }}
          />
          {errors.contactName && (
            <FormHelperText error={!!errors.contactName}>
              {errors.contactName?.message}
            </FormHelperText>
          )}
        </div>
        <div className="form-group">
          <label className="form-label">
            Mobile Number<span style={{ color: 'red' }}>*</span>
          </label>

          <Controller
            name="mobileNumber"
            control={control}
            render={({ field }) => (
              <PhoneInputField
                error={errors?.mobileNumber?.message}
                {...field}
                country="au"
                enableSearch
              />
            )}
          />
        </div>
        <div className="form-group">
          <label className="form-label">
            Relationship to Employee
            <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
            <InfoTooltip title="Enter Relationship name" />
          </label>
          <TextField
            type="text"
            color="info"
            autoComplete="false"
            placeholder="Enter Relationship name"
            size="small"
            slotProps={{
              htmlInput: {
                maxLength: 31,
              },
            }}
            {...register('relationship')}
            error={!!errors.relationship}
          />
          {errors.relationship && (
            <FormHelperText error={!!errors.relationship}>
              {errors.relationship.message as string}
            </FormHelperText>
          )}
        </div>
      </div>
    </PrimaryOffCanvas>
  );
};

export default AddContactDialog;
