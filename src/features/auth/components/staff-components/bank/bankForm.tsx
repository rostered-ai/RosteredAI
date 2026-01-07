import { Grid2 as Grid, CircularProgress } from '@mui/material';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import ControllerTextField from '@/features/auth/components/location-area/updatedAddLocation/ControllerTextField';
import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { bankFormSchema } from './schema/bankFormSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { addUpdateBankDetails } from './api/bank_api';
import { formatBSB, handleBsbInput } from './bankAndSuperFund';
import { toast } from 'react-toastify';

type BankFormValues = {
  accountName: string;
  bsbNumber: string;
  accountNumber: string;
  bankName: string;
  tblStaffBankDetailId: string;
};

type BankFormDrawerProps = {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly bankData?: BankFormValues | null;
  readonly userId?: string;
  readonly staffId?: string;
  readonly onSuccess?: () => void;
};

export default function BankForm({
  open,
  onClose,
  bankData,
  userId,
  staffId,
  onSuccess,
}: BankFormDrawerProps) {
  const isEdit = !!bankData;

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<BankFormValues>({
    defaultValues: {
      accountName: '',
      bsbNumber: '',
      accountNumber: '',
      bankName: '',
    },
    mode: 'onBlur',
    resolver: zodResolver(bankFormSchema),
  });

  const blockNonNumeric = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['e', 'E', '+', '-', '.'].includes(e.key)) {
      e.preventDefault();
    }
  };

  const allowOnlyDigits = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.target.value = e.target.value.replaceAll(/\D/g, '');
  };

  useEffect(() => {
    if (bankData) {
      const data = {
        ...bankData,
        bsbNumber: formatBSB(bankData.bsbNumber),
      };
      reset(data);
    }
  }, [bankData, reset]);

  const submitHandler = async (values: BankFormValues) => {
    try {
      const payload = {
        ...values,
        ...(isEdit
          ? { tblStaffBankDetailId: bankData?.tblStaffBankDetailId }
          : {}),
        createdBy: userId,
        tblStaffId: staffId,
        bsbNumber: values.bsbNumber.replace('-', ''),
      };

      await addUpdateBankDetails(payload);

      toast.success(
        isEdit
          ? 'Bank details updated successfully'
          : 'Bank added successfully',
      );
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Error adding/updating bank details:', error);
      toast.error(` Failed to ${isEdit ? 'update' : 'add'} bank details`);
    }
  };

  const renderActions = () => [
    {
      label: 'Cancel',
      onClick: onClose,
      variant: 'dark' as const,
      type: 'button' as const,
      disabled: isSubmitting,
    },
    {
      label: isEdit ? 'Save Bank' : 'Add Bank',
      onClick: handleSubmit(submitHandler),
      variant: 'primary' as const,
      type: 'submit' as const,
      disabled: isSubmitting,
    },
  ];

  return (
    <form onSubmit={handleSubmit(submitHandler)}>
      <PrimaryOffCanvas
        title={isEdit ? 'Edit Bank' : 'Add Bank'}
        width="717px"
        side="right"
        open={open}
        onClose={onClose}
        actions={renderActions()}
      >
        <div className="form-container">
          <div className="inner-form-section">
            {isSubmitting ? (
              <CircularProgress />
            ) : (
              <Grid container>
                {/* Account Name */}
                <Grid size={{ xs: 12 }} className="form-group">
                  <label htmlFor="accountName" className="form-label">
                    Account Name{''}
                    <span style={{ color: 'red' }}> *</span>
                  </label>
                  <ControllerTextField
                    name="accountName"
                    id="accountName"
                    type="text"
                    color="info"
                    size="small"
                    control={control}
                    errors={errors}
                    placeholder="e.g. John Citizen"
                  />
                </Grid>

                {/* BSB Number */}
                <Grid size={{ xs: 12 }} className="form-group">
                  <label htmlFor="bsbNumber" className="form-label">
                    BSB Number{''}
                    <span style={{ color: 'red' }}> *</span>
                  </label>
                  <ControllerTextField
                    name="bsbNumber"
                    id="bsbNumber"
                    type="text"
                    color="info"
                    size="small"
                    control={control}
                    errors={errors}
                    placeholder="e.g. 123–456"
                    onKeyDown={blockNonNumeric}
                    onInput={(e: any) => handleBsbInput(e)}
                  />
                </Grid>

                {/* Account Number */}
                <Grid size={{ xs: 12 }} className="form-group">
                  <label htmlFor="accountNumber" className="form-label">
                    Account Number{''}
                    <span style={{ color: 'red' }}> *</span>
                  </label>
                  <ControllerTextField
                    name="accountNumber"
                    id="accountNumber"
                    type="text"
                    color="info"
                    size="small"
                    control={control}
                    errors={errors}
                    placeholder="e.g. 12345678"
                    onKeyDown={blockNonNumeric}
                    onInput={allowOnlyDigits}
                  />
                </Grid>

                {/* Bank Name */}
                <Grid size={{ xs: 12 }} className="form-group">
                  <label htmlFor="bankName" className="form-label">
                    Bank Name{''}
                    <span style={{ color: 'red' }}> *</span>
                  </label>
                  <ControllerTextField
                    name="bankName"
                    id="bankName"
                    type="text"
                    color="info"
                    size="small"
                    control={control}
                    errors={errors}
                    placeholder="Enter Bank Name e.g. National Australia Bank (NAB)"
                  />
                </Grid>
              </Grid>
            )}
          </div>
        </div>
      </PrimaryOffCanvas>
    </form>
  );
}
