import { forwardRef, useImperativeHandle } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Grid,
  Paper,
  Box,
  TextareaAutosize,
  FormHelperText,
} from '@mui/material';
import { DocusealForm } from '@docuseal/react';
import ControllerTextField from '../../location-area/updatedAddLocation/ControllerTextField';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { FieldLimits } from '@/constants/fieldLimits';
import dayjs, { Dayjs } from 'dayjs';
import { ContractReviewPanelRef } from './types/SendContractPanelTypes';

const contractSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  contract_start_date: z
    .preprocess((val) => {
      if (val === undefined || val === null || val === '') return null;
      if (dayjs.isDayjs(val) && val.isValid()) return val.toDate();
      if (typeof val === 'string' || val instanceof Date) return new Date(val);
      return null;
    }, z.date().nullable())
    .refine((val) => val !== null, { message: 'Start date is required' }),
  contract_finish_date: z
    .preprocess((val) => {
      if (val === undefined || val === null || val === '') return null;
      if (dayjs.isDayjs(val) && val.isValid()) return val.toDate();
      if (typeof val === 'string' || val instanceof Date) return new Date(val);
      return null;
    }, z.date().nullable())
    .refine((val) => val !== null, { message: 'Finish date is required' }),
  issue_date: z
    .preprocess((val) => {
      if (val === undefined || val === null || val === '') return null;
      if (dayjs.isDayjs(val) && val.isValid()) return val.toDate();
      if (typeof val === 'string' || val instanceof Date) return new Date(val);
      return null;
    }, z.date().nullable())
    .refine((val) => val !== null, { message: 'Issue date is required' }),
  amendments: z.string().optional(),
});

export type ContractReviewFormData = z.infer<typeof contractSchema>;

const CalendarIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
  >
    <path
      d="M4.9 0V1.4H9.1V0H10.5V1.4H13.3C13.6866 1.4 14 1.7134 14 2.1V13.3C14 13.6866 13.6866 14 13.3 14H0.7C0.313404 14 0 13.6866 0 13.3V2.1C0 1.7134 0.313404 1.4 0.7 1.4H3.5V0H4.9ZM12.6 7H1.4V12.6H12.6V7ZM4.2 8.4V9.8H2.8V8.4H4.2ZM7.7 8.4V9.8H6.3V8.4H7.7ZM11.2 8.4V9.8H9.8V8.4H11.2ZM3.5 2.8H1.4V5.6H12.6V2.8H10.5V4.2H9.1V2.8H4.9V4.2H3.5V2.8Z"
      fill="#01ADEF"
    />
  </svg>
);

const ContractReviewPanel = forwardRef<ContractReviewPanelRef>((_, ref) => {
  const {
    control,
    formState: { errors },
    watch,
    handleSubmit,
    trigger,
  } = useForm<ContractReviewFormData>({
    resolver: zodResolver(contractSchema),
    defaultValues: {
      name: '',
      contract_start_date: undefined,
      contract_finish_date: undefined,
      issue_date: undefined,
      amendments: '',
    },
    mode: 'all',
  });

  const rawValues = watch();
  const watchedValues = {
    ...rawValues,
    contract_start_date: rawValues.contract_start_date
      ? dayjs(rawValues.contract_start_date)
      : null,
    contract_finish_date: rawValues.contract_finish_date
      ? dayjs(rawValues.contract_finish_date)
      : null,
    issue_date: rawValues.issue_date ? dayjs(rawValues.issue_date) : null,
  };

  const formatDate = (date: Dayjs | null) => {
    return date ? date.format('DD/MM/YYYY') : '';
  };

  const onSubmit = (data: ContractReviewFormData) => {
    console.log('Step 2 form submitted with data:', data);
  };

  useImperativeHandle(ref, () => ({
    validate: async () => {
      console.log('Form values before validation:', watch());
      const result = await trigger();
      return result;
    },
    submit: () => {
      handleSubmit(onSubmit)();
    },
  }));

  return (
    <Grid container spacing={2} sx={{ height: '100%' }}>
      <Grid item xs={12} md={7}>
        <Paper sx={{ p: 3, height: '100%', overflowY: 'auto' }}>
          <Box mt={4}>
            <DocusealForm
              key={JSON.stringify(watchedValues)}
              src="https://docuseal.com/s/wrNJmPGft2k9mw"
              email="employee@email.com"
              values={{
                'Full Name': watchedValues.name || '',
                'Contract Start Date':
                  formatDate(watchedValues.contract_start_date) || '',
                'Contract Finish Date':
                  formatDate(watchedValues.contract_finish_date) || '',
                'Issue Date': formatDate(watchedValues.issue_date) || '',
                Amendments: watchedValues.amendments || '',
              }}
              minimize={true}
              expand={false}
              withFieldPlaceholder={false}
              withSendCopyButton={false}
              withDownloadButton={false}
              customCss=".form-container { display: none !important; } .field-area { pointer-events: none !important; } .submit-form-button { display: none !important; } .steps-form { display: none !important; } .expand-form-button { display: none !important; } .field-area-signature { direction: ltr !important; justify-content: flex-start !important; }"
              onComplete={(data) => {
                console.log('Contract signed with data:', data);
              }}
            />
          </Box>
        </Paper>
      </Grid>
      <Grid item xs={12} md={5}>
        <form>
          <div className="form-container">
            <div className="inner-form-section">
              <h5 className="inner-form-title"> Fill some dynamic fields</h5>
              <Paper
                sx={{
                  p: 3,
                  height: '90%',
                  overflowY: 'auto',
                  borderRadius: '20px',
                }}
              >
                <div className="form-group">
                  <label className="form-label" style={{ color: '#222222' }}>
                    {`{{ Name }}`} <span style={{ color: 'red' }}>*</span>
                  </label>
                  <ControllerTextField
                    name="name"
                    type="text"
                    color="info"
                    size="small"
                    control={control}
                    errors={errors}
                    placeholder="Enter the name"
                    maxLength={100}
                    onKeyDown={(e) => {
                      if (['<', '>'].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ color: '#222222' }}>
                    {`{{contract_start_date}}`}{' '}
                    <span style={{ color: 'red' }}>*</span>
                  </label>
                  <Controller
                    name="contract_start_date"
                    control={control}
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          format="DD-MM-YYYY"
                          value={field.value ? dayjs(field.value) : null}
                          onChange={(newValue) => {
                            console.log(
                              'contract_start_date onChange value:',
                              newValue,
                            );
                            field.onChange(newValue);
                          }}
                          slots={{ openPickerIcon: CalendarIcon }}
                        />
                      </LocalizationProvider>
                    )}
                  />
                  {errors.contract_start_date && (
                    <FormHelperText error={!!errors.contract_start_date}>
                      {typeof errors.contract_start_date?.message === 'string'
                        ? errors.contract_start_date.message
                        : ''}
                    </FormHelperText>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ color: '#222222' }}>
                    {`{{contract_finish_date}}`}{' '}
                    <span style={{ color: 'red' }}>*</span>
                  </label>
                  <Controller
                    name="contract_finish_date"
                    control={control}
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          format="DD-MM-YYYY"
                          value={field.value ? dayjs(field.value) : null}
                          onChange={(newValue) => {
                            console.log(
                              'contract_finish_date onChange value:',
                              newValue,
                            );
                            field.onChange(newValue);
                          }}
                          slots={{ openPickerIcon: CalendarIcon }}
                        />
                      </LocalizationProvider>
                    )}
                  />
                  {errors.contract_finish_date && (
                    <FormHelperText error={!!errors.contract_finish_date}>
                      {typeof errors.contract_finish_date?.message === 'string'
                        ? errors.contract_finish_date.message
                        : ''}
                    </FormHelperText>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ color: '#222222' }}>
                    {`{{issue_date}}`} <span style={{ color: 'red' }}>*</span>
                  </label>
                  <Controller
                    name="issue_date"
                    control={control}
                    render={({ field }) => (
                      <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                          format="DD-MM-YYYY"
                          value={field.value ? dayjs(field.value) : null}
                          onChange={(newValue) => {
                            console.log('issue_date onChange value:', newValue);
                            field.onChange(newValue);
                          }}
                          slots={{ openPickerIcon: CalendarIcon }}
                        />
                      </LocalizationProvider>
                    )}
                  />
                  {errors.issue_date && (
                    <FormHelperText error={!!errors.issue_date}>
                      {typeof errors.issue_date?.message === 'string'
                        ? errors.issue_date.message
                        : ''}
                    </FormHelperText>
                  )}
                </div>
              </Paper>
            </div>
            <div className="inner-form-section">
              <h5 className="inner-form-title"> Additional Amendments</h5>
              <Paper
                sx={{
                  p: 3,
                  height: '90%',
                  overflowY: 'auto',
                  borderRadius: '20px',
                }}
              >
                <Controller
                  name="amendments"
                  control={control}
                  render={({ field }) => (
                    <TextareaAutosize
                      {...field}
                      minRows={3}
                      className="custom-leave-textarea autosize-textarea"
                      maxLength={FieldLimits.contractDescription}
                      placeholder="Enter Amendments"
                    />
                  )}
                />
                {errors.amendments && (
                  <FormHelperText error={!!errors.amendments}>
                    {errors.amendments.message}
                  </FormHelperText>
                )}
              </Paper>
            </div>
          </div>
        </form>
      </Grid>
    </Grid>
  );
});

export default ContractReviewPanel;
