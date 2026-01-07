import { zodResolver } from '@hookform/resolvers/zod';
import { Grid2 as Grid, MenuItem, Select } from '@mui/material';
import React, { useEffect } from 'react';
import 'quill/dist/quill.snow.css';
import { useForm } from 'react-hook-form';

import * as z from 'zod';

import { MuiDialog } from '@/components/ui/primary-mui-dialog';
import { messageSchema } from '@/utils/common-validation';
import FilterCaret from '../../../../../../assets/FilterCaret.svg';
import { getAdminAI } from '@/lib/auth';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

type MessageFormData = z.infer<typeof messageSchema>;

interface SendInvitationsProps {
  open: boolean;
  onClose: () => void;
  bulkIds?: string[];
}

const SendInvitations: React.FC<SendInvitationsProps> = ({
  open,
  onClose,
  bulkIds,
}) => {
  const defaultValues = {
    messageType: '',
    title: '',
    content: '',
    startDate: '',
    time: '',
    expiryDate: '',
    expiryTime: '',
    status: 2,
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<MessageFormData>({
    resolver: zodResolver(messageSchema),
    defaultValues,
  });

  const formData = watch();

  const watchAllFields = watch(); // from useForm()

  // const fetchMessageTypes = async () => {
  //   try {
  //     const responseLocation: any = await getData(
  //       `${API_BASE_URL}/get-look-up?LookUpTypeId=61381B88-EE32-4839-BF97-357238FD4889`, //36
  //     );
  //     setMessageTypeList(responseLocation);
  //   } catch (err: any) {
  //     console.error(err);
  //   }
  // };

  useEffect(() => {
    // fetchMessageTypes();
  }, []);

  const admin = getAdminAI();

  const onSubmit = (data: MessageFormData) => {};

  return (
    <PrimaryOffCanvas
      title="Invite Team members"
      open={open}
      onClose={onClose}
      actions={[
        {
          label: 'Send Invites',
          onClick: handleSubmit(onSubmit),
          variant: 'primary',
        },
        { label: 'Cancel', onClick: onClose, variant: 'dark' },
      ]}
    >
      <div className="form-container">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group ">
              <label className="form-label">
                Message Type
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <Select
                type="text"
                color="info"
                displayEmpty
                sx={{
                  height: '50px',
                  borderRadius: 2,
                  marginTop: 1,
                  '& .MuiInputBase-root': {
                    borderRadius: '10px',
                  },
                }}
                className="select-button"
                size="small"
                {...register('messageType')}
                renderValue={(selected: string) => {
                  if (!selected) {
                    return (
                      <span className="text-start text-gray-500">
                        Select Message Type
                      </span>
                    );
                  }
                  return (
                    <span className="text-start text-gray-900">{selected}</span>
                  );
                }}
                value={formData.messageType}
                onChange={(e) => {
                  setValue('messageType', e.target.value);
                }}
                IconComponent={(props) => (
                  <button {...props} onClick={(e) => e.stopPropagation()}>
                    <img
                      src={FilterCaret}
                      alt="dropdown"
                      style={{ cursor: 'pointer' }}
                    />
                  </button>
                )}
              >
                <MenuItem value="" disabled>
                  Select Message Type
                </MenuItem>
                {/* {messageTypeList.map((value: any, index: any) => (
                  <MenuItem key={index} value={value.name}>
                    {value.name}
                  </MenuItem>
                ))} */}
              </Select>
              {errors.messageType && (
                <p style={{ color: 'red', fontSize: '12px' }}>
                  {errors.messageType?.message}
                </p>
              )}
            </div>
          </Grid>
        </Grid>
      </div>
    </PrimaryOffCanvas>
  );
};

export default SendInvitations;
