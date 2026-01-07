import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { getData, postDataWithFormData } from '@/services/apiservices';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';
import { getStaffAI } from '@/lib/auth';
import MultiFileUploaderCard from '@/components/ui/logo-uploader/variants/MultiFileUploaderCard';
import dayjs from 'dayjs';
import { DesktopDatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import {
  Checkbox,
  FormControlLabel,
  FormHelperText,
  TextareaAutosize,
  TextField,
} from '@mui/material';
import { Spinner } from '@/components/ui/spinner';
import { StaffQualificationType } from '../types/qualification.type';
import { useGetTenantQualificationList } from '../api/get-tenant-qualification';

interface NewQualificationProps {
  open: boolean;
  onClose: () => void;
  qualification: StaffQualificationType | null;
  staffDetails?: any;
}

interface QualificationDetails {
  tblQualificationId: string;
  qualificationName: string;
  registrationNumberLabel: string;
  issueDateRequired: number;
  issueDateLabel: string;
  expiryDateRequired: number;
  expiryDateLabel: string;
  attachmentRequired: boolean;
  additionalFields: Array<{
    tblQualificationAdditionalFieldId: string;
    label: string;
    fieldTypeId: string;
    fieldTypeName: string;
    fieldRequired: boolean;
    optionValue: string;
  }>;
}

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

export const EditStaffQualification: React.FC<NewQualificationProps> = ({
  open,
  onClose,
  qualification,
  staffDetails,
}) => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = useState<boolean>(false);

  const [qualificationList, setQualificationList] = useState<any>([]);
  const [qualificationDetails, setQualificationDetails] =
    useState<QualificationDetails | null>(null);
  const [filledData, setFilledData] = useState<any>(null);

  let staff: any = getStaffAI();

  if (!staff && staffDetails) {
    staff = {
      firstName: staffDetails.firstName,
      lastName: staffDetails.lastName,
      emailAddress: staffDetails.emailAddress,
      tenantId: staffDetails.tblTenantId,
      id: staffDetails.tblUserId,
      staffId: staffDetails.tblStaffId,
    };
  }

  const { setRefetchData } = useRefetchData();
  const [removeAttachments, setRemoveAttachments] = useState<any[]>([]);

  const qualificationSchema = useMemo(() => {
    let schemaFields: any = {
      qualification: z.string().min(1, 'Select Qualification Is Required'),
      note: z.string().optional(),
      registeredNumber: z.string().optional(),
    };

    if (qualificationDetails) {
      // Issue Date validation
      if (qualificationDetails.issueDateRequired === 1) {
        schemaFields.issueDate = z
          .string()
          .min(1, `${qualificationDetails.issueDateLabel} is required`);
      } else {
        schemaFields.issueDate = z.string().optional();
      }

      // Expiry Date validation
      if (qualificationDetails.expiryDateRequired === 1) {
        schemaFields.expiryDate = z
          .string()
          .min(1, `${qualificationDetails.expiryDateLabel} is required`);
      } else {
        schemaFields.expiryDate = z.string().optional();
      }

      // Attachment validation
      if (qualificationDetails.attachmentRequired) {
        schemaFields.uploadedFiles = z
          .array(z.any())
          .min(1, 'At least one file is required');
      } else {
        schemaFields.uploadedFiles = z.array(z.any()).optional();
      }

      // Additional Fields validation
      qualificationDetails.additionalFields?.forEach((field) => {
        const fieldKey = `additionalField_${field.tblQualificationAdditionalFieldId}`;

        if (field.fieldTypeName === 'Checkbox') {
          // Handle checkbox - required checkboxes must be true
          if (field.fieldRequired) {
            schemaFields[fieldKey] = z.boolean().refine((val) => val === true, {
              message: `${field.label} is required`,
            });
          } else {
            schemaFields[fieldKey] = z.boolean().optional();
          }
        } else if (field.fieldTypeName === 'Radio Button') {
          // Handle radio button - string value
          if (field.fieldRequired) {
            schemaFields[fieldKey] = z
              .string({ required_error: `${field.label} is required` })
              .min(1, `${field.label} is required`);
          } else {
            schemaFields[fieldKey] = z.string().optional();
          }
        } else if (field.fieldRequired) {
          // For required fields (Text, Dropdown, Date)
          schemaFields[fieldKey] = z
            .string({ required_error: `${field.label} is required` })
            .min(1, `${field.label} is required`);
        } else {
          // Handle optional text, dropdown, and date fields
          schemaFields[fieldKey] = z.string().optional();
        }
      });
    } else {
      schemaFields.uploadedFiles = z.array(z.any()).optional();
      schemaFields.issueDate = z.string().optional();
      schemaFields.expiryDate = z.string().optional();
    }

    return z.object(schemaFields);
  }, [qualificationDetails]);

  type QualificationFormData = z.infer<typeof qualificationSchema>;

  const {
    control,
    reset,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<QualificationFormData>({
    resolver: zodResolver(qualificationSchema),
    defaultValues: {
      qualification: '',
      issueDate: '',
      expiryDate: '',
      registeredNumber: '',
      note: '',
      uploadedFiles: [],
    },
  }) as any;

  const queryParams = {
    staffId: staff?.staffId,
  };

  const { data, isLoading, error } = useGetTenantQualificationList({
    queryParams,
    queryConfig: {
      onSuccess: (data: any) => {},
      onError: () => {
        toast.error('Something went wrong');
      },
    } as any,
  });

  const qualificationValue = watch('qualification');
  const uploadedFiles = watch('uploadedFiles');

  const convertAttachmentsToFiles = (attachments: any[]): any[] => {
    if (!attachments || attachments.length === 0) return [];

    return attachments.map((item) => {
      const extension = item.fileName.split('.').pop() || '';
      return {
        id: item.fileId,
        url: item.fileUrl,
        name: item.fileName,
        size: item.fileSize || null,
        type: extension,
        isRemote: true,
      };
    });
  };

  useEffect(() => {
    if (data) {
      setQualificationList(data || []);
    }
    if (error) {
      setQualificationList([]);
    }
  }, [data, error]);

  useEffect(() => {
    if (!qualificationValue) return;

    const fetchQualificationDetails = async () => {
      try {
        const responseQualification: any = await getData(
          'staff',
          `/get-qualification-details?qualificationId=${qualificationValue}`,
        );

        if (responseQualification) {
          setQualificationDetails(responseQualification);
        }
      } catch (err: any) {
        setLoading(false);
        console.error('Error fetching qualification details:', err);
        toast.error('Failed to fetch qualification details');
      }
    };

    fetchQualificationDetails();
  }, [qualificationValue]);

  // Load existing qualification data when in edit mode
  useEffect(() => {
    if (
      !qualification?.tblStaffQualificationDetailsId ||
      qualificationList.length === 0
    ) {
      return;
    }

    const fetchExistingData = async () => {
      try {
        setLoading(true);
        const response: any = await getData(
          'staff',
          `/get-staff-qualification-details?staffQualificationId=${qualification.tblStaffQualificationDetailsId}`,
        );

        setFilledData(response);

        // Set basic form values
        const formValues: any = {
          qualification: response?.tblQualificationId || '',
          issueDate: response?.issueDate || '',
          expiryDate: response?.expiryDate || '',
          registeredNumber: response?.registrationNumber || '',
          note: response?.note || '',
          uploadedFiles: convertAttachmentsToFiles(response?.attachments) || [],
        };

        // Add additional field values
        response?.staffQualificationAdditionalDetails?.forEach(
          (detail: any) => {
            const fieldKey = `additionalField_${detail.tblQualificationAdditionalFieldId}`;
            formValues[fieldKey] = detail.value;
          },
        );

        reset(formValues);
        setLoading(false);
      } catch (err) {
        setLoading(false);
        console.error('Error fetching qualification details:', err);
        toast.error('Failed to load qualification data');
      }
    };

    fetchExistingData();
  }, [qualification, qualificationList, reset]);

  // Handle file operations
  const handleFileUpload = (files: any[]) => {
    setValue('uploadedFiles', files, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleRemoveFile = (index: number, file: any) => {
    const id = file?.id;
    if (id) {
      setRemoveAttachments((prev) => [...prev, id]);
    }
    const currentFiles = uploadedFiles || [];
    const updatedFiles = currentFiles.filter((_: any, i: any) => i !== index);
    setValue('uploadedFiles', updatedFiles, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  // Extract additional fields for submission
  const extractAdditionalFields = (formData: QualificationFormData) => {
    const additionalDetailsJson = [];

    for (const key in formData) {
      if (key.startsWith('additionalField_')) {
        const tblQualificationAdditionalFieldId = key.replace(
          'additionalField_',
          '',
        );
        const value = (formData as any)[key];
        const findTblStaffQualificationAdditionalFieldDetailsId =
          filledData?.staffQualificationAdditionalDetails?.find(
            (detail: any) =>
              detail.tblQualificationAdditionalFieldId ===
              tblQualificationAdditionalFieldId,
          );

        if (value !== undefined && value !== null && value !== '') {
          additionalDetailsJson.push({
            TblStaffQualificationAdditionalFieldDetailsId:
              findTblStaffQualificationAdditionalFieldDetailsId.tblStaffQualificationAdditionalFieldDetailsId ||
              '00000000-0000-0000-0000-000000000000',
            TblStaffQualificationDetailsId:
              qualification?.tblStaffQualificationDetailsId ||
              '00000000-0000-0000-0000-000000000000',
            TblQualificationAdditionalFieldId:
              tblQualificationAdditionalFieldId,
            Value: String(value),
            CreatedBy: staff?.id,
          });
        }
      }
    }

    return additionalDetailsJson;
  };

  // Form submission
  const onSubmit = async (formData: QualificationFormData) => {
    try {
      const finalPayload = new FormData();
      const additionalDetailsJson = extractAdditionalFields(formData);

      finalPayload.append(
        'TblStaffQualificationDetailsId',
        qualification?.tblStaffQualificationDetailsId ||
          '00000000-0000-0000-0000-000000000000',
      );
      finalPayload.append('TblQualificationId', formData.qualification);
      finalPayload.append('TblStaffId', String(staff?.staffId));
      finalPayload.append('RequesterById', String(staff?.id));
      finalPayload.append(
        'QualificationName',
        String(qualificationDetails?.qualificationName || ''),
      );
      finalPayload.append(
        'StaffName',
        String(`${staff?.firstName} ${staff?.lastName}`),
      );
      finalPayload.append('IssueDate', formData.issueDate || '');
      finalPayload.append('ExpiryDate', formData.expiryDate || '');
      finalPayload.append('Note', String(formData.note || ''));
      finalPayload.append('CreatedBy', String(staff?.id));
      finalPayload.append(
        'RegistrationNumber',
        formData.registeredNumber || '',
      );
      finalPayload.append('Status', 'Requested');
      finalPayload.append(
        'AdditionalDetailsJson',
        JSON.stringify(additionalDetailsJson),
      );
      finalPayload.append(
        'AddUpdateStaffQualificaitonAdditionalDetails',
        JSON.stringify(additionalDetailsJson),
      );

      formData.uploadedFiles?.forEach((file: any) => {
        if (!file.isRemote) {
          finalPayload.append('NewAttachments', file);
        }
      });
      if (removeAttachments.length > 0) {
        finalPayload.append('DeletedAttachments', removeAttachments.join(','));
      }
      await postDataWithFormData(
        'staff',
        '/add-update-staff-qualification-details',
        finalPayload,
        { 'Content-Type': 'multipart/form-data' },
      );

      toast.success('Qualification updated successfully');
      setRefetchData();
      handleClose();
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error('Failed to save qualification');
    }
  };

  const handleClose = () => {
    reset();
    setQualificationDetails(null);
    setFilledData(null);
    onClose();
  };

  const qualificationOptions = qualificationList.map((item: any) => ({
    label: item.qualificationName,
    value: item.tblQualificationId,
  }));

  // Render additional field based on type
  const renderAdditionalField = (field: any) => {
    const fieldKey = `additionalField_${field.tblQualificationAdditionalFieldId}`;
    const fieldError = errors[fieldKey];

    if (field.fieldTypeName === 'Dropdown') {
      const options = field.optionValue
        ? field.optionValue.split(',').map((opt: string) => ({
            label: opt.trim(),
            value: opt.trim(),
          }))
        : [];

      return (
        <div
          className="form-group"
          key={field.tblQualificationAdditionalFieldId}
        >
          <label className="form-label" htmlFor={field.label}>
            {field.label}
            {field.fieldRequired && <span style={{ color: 'red' }}> *</span>}
          </label>
          <Controller
            name={fieldKey as any}
            control={control}
            render={({ field: formField }) => (
              <SearchableSelect
                name={formField.name}
                options={options}
                value={formField.value || ''}
                onChange={(e) => formField.onChange(e.target.value)}
                error={!!fieldError}
                placeholder={field.label}
                className="select-button bg-white"
                searchConfig={{ placeholder: `Search ${field.label}` }}
              />
            )}
          />
          {fieldError && (
            <FormHelperText error>
              {String(fieldError.message || `${field.label} is required`)}
            </FormHelperText>
          )}
        </div>
      );
    }

    if (field.fieldTypeName === 'Text') {
      return (
        <div
          className="form-group"
          key={field.tblQualificationAdditionalFieldId}
        >
          <label htmlFor={field.label} className="form-label">
            {field.label}
            {field.fieldRequired && <span style={{ color: 'red' }}> *</span>}
          </label>
          <Controller
            name={fieldKey as any}
            control={control}
            render={({ field: formField }) => (
              <TextField
                fullWidth
                type="text"
                color="info"
                size="small"
                error={!!fieldError}
                placeholder={field.label}
                value={formField.value || ''}
                onChange={formField.onChange}
              />
            )}
          />
          {fieldError && (
            <span className="error-message">
              {fieldError.message as string}
            </span>
          )}
        </div>
      );
    }

    if (field.fieldTypeName === 'Date') {
      return (
        <div
          className="form-group"
          key={field.tblQualificationAdditionalFieldId}
        >
          <label htmlFor={field.label} className="form-label">
            {field.label}
            {field.fieldRequired && <span style={{ color: 'red' }}> *</span>}
          </label>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Controller
              name={fieldKey as any}
              control={control}
              render={({ field: formField }) => (
                <DesktopDatePicker
                  format="DD/MM/YYYY"
                  value={formField.value ? dayjs(formField.value) : null}
                  onChange={(date) =>
                    formField.onChange(date ? date.toISOString() : '')
                  }
                  slots={{ openPickerIcon: CalendarIcon }}
                  slotProps={{
                    textField: {
                      error: !!fieldError,
                      inputProps: { placeholder: field.label },
                    },
                    popper: {
                      modifiers: [
                        {
                          name: 'sameWidth',
                          enabled: true,
                          phase: 'beforeWrite',
                          requires: ['computeStyles'],
                          fn: ({ state }) => {
                            state.styles.popper.width = `${state.rects.reference.width}px`;
                          },
                        },
                      ],
                    },
                  }}
                  reduceAnimations
                  closeOnSelect={false}
                />
              )}
            />
          </LocalizationProvider>
          {fieldError && (
            <FormHelperText error>
              {String(fieldError?.message || '')}
            </FormHelperText>
          )}
        </div>
      );
    }

    if (field.fieldTypeName === 'Radio Button') {
      return (
        <div className="" key={field.tblQualificationAdditionalFieldId}>
          <Controller
            name={fieldKey}
            control={control}
            render={({ field: formField }) => (
              <FormControlLabel
                value={field.optionValue}
                control={
                  <Checkbox
                    checked={formField.value === field.label}
                    onChange={() => {
                      if (formField.value === field.label) {
                        formField.onChange('');
                      } else {
                        formField.onChange(field.label);
                      }
                    }}
                    icon={
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          border: '1.5px solid #01ADEF',
                        }}
                      />
                    }
                    checkedIcon={
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          border: '1.5px solid #01ADEF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            backgroundColor: '#01ADEF',
                          }}
                        />
                      </div>
                    }
                  />
                }
                label={
                  <span>
                    {field.label}
                    {field.fieldRequired && (
                      <span style={{ color: 'red' }}> *</span>
                    )}
                  </span>
                }
                sx={{
                  '& .MuiFormControlLabel-label': {
                    fontSize: '16px',
                    fontFamily: 'DM Sans',
                    color: '#222222',
                  },
                }}
              />
            )}
          />
          {fieldError && (
            <FormHelperText error>
              {String(fieldError?.message || '')}
            </FormHelperText>
          )}
        </div>
      );
    }

    if (field.fieldTypeName === 'Checkbox') {
      return (
        <div className="" key={field.tblQualificationAdditionalFieldId}>
          <Controller
            name={fieldKey}
            control={control}
            render={({ field: checkboxField }) => (
              <FormControlLabel
                control={
                  <Checkbox
                    color="primary"
                    checked={checkboxField.value || false}
                    onChange={(e) => checkboxField.onChange(e.target.checked)}
                    sx={{
                      '& .MuiSvgIcon-root': { display: 'none' },
                      '&::after': {
                        content: '""',
                        display: 'block',
                        borderRadius: '4px',
                      },
                    }}
                    icon={
                      <img
                        src="https://rosteredaistoragedev.blob.core.windows.net/cdn/CheckboxUnchecked.svg?sv=2022-11-02&ss=bfqt&srt=sco&spr=https&st=2024-11-21T13%3A48%3A54Z&se=2025-11-21T21%3A48%3A54Z&sp=rwdlacupiytfx&sig=jKux1cja1foE4zLYTW6eMVJiflys31H8yd90lCrD4CE%3D"
                        alt="unchecked"
                        style={{ width: 20, height: 20 }}
                      />
                    }
                    checkedIcon={
                      <img
                        src="https://rosteredaistoragedev.blob.core.windows.net/cdn/CheckboxChecked.svg?sv=2022-11-02&ss=bfqt&srt=sco&spr=https&st=2024-11-21T13%3A48%3A54Z&se=2025-11-21T21%3A48%3A54Z&sp=rwdlacupiytfx&sig=jKux1cja1foE4zLYTW6eMVJiflys31H8yd90lCrD4CE%3D"
                        alt="checked"
                        style={{ width: 20, height: 20 }}
                      />
                    }
                  />
                }
                sx={{
                  '& .MuiFormControlLabel-label': {
                    fontSize: '16px',
                    fontFamily: 'DM Sans',
                  },
                }}
                label={
                  <span>
                    {field.label}
                    {field.fieldRequired && (
                      <span style={{ color: 'red' }}> *</span>
                    )}
                  </span>
                }
              />
            )}
          />
          {fieldError && (
            <FormHelperText error>
              {String(fieldError?.message || '')}
            </FormHelperText>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <PrimaryOffCanvas
      open={open}
      onClose={handleClose}
      title="Edit qualification"
      width="lg2"
      side="right"
      actions={[
        {
          label: 'Cancel',
          onClick: handleClose,
          variant: 'dark' as const,
        },
        {
          label: 'Save',
          onClick: handleSubmit(onSubmit),
          variant: 'primary' as const,
          disabled: isSubmitting || loading,
        },
      ]}
    >
      <div className="inner-form-section">
        <div className="form-group">
          <label htmlFor="qualification" className="form-label">
            Select Qualification <span style={{ color: 'red' }}>*</span>
          </label>
          <Controller
            name="qualification"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                name={field.name}
                options={qualificationOptions}
                value={field.value || ''}
                isLoading={isLoading}
                onChange={(e) => field.onChange(e.target.value)}
                error={!!errors.qualification}
                placeholder="Select Qualification"
                className="select-button bg-white"
                searchConfig={{ placeholder: 'Search qualification' }}
              />
            )}
          />
          {errors.qualification && (
            <FormHelperText error>
              {String(
                errors.qualification?.message || 'Qualification is required',
              )}
            </FormHelperText>
          )}
        </div>

        {loading ? (
          <Spinner />
        ) : (
          <>
            {qualificationDetails?.registrationNumberLabel && (
              <div className="form-group">
                <label htmlFor="registeredNumber" className="form-label">
                  {qualificationDetails.registrationNumberLabel}
                </label>
                <TextField
                  fullWidth
                  type="text"
                  color="info"
                  size="small"
                  placeholder={qualificationDetails.registrationNumberLabel}
                  {...register('registeredNumber')}
                  error={!!errors.registeredNumber}
                />
                {errors.registeredNumber && (
                  <FormHelperText error>
                    {errors.registeredNumber?.message ?? ''}
                  </FormHelperText>
                )}
              </div>
            )}

            {qualificationDetails?.additionalFields?.map((field) =>
              renderAdditionalField(field),
            )}

            {qualificationDetails?.issueDateLabel && (
              <div className="form-group">
                <label htmlFor="issueDate" className="form-label">
                  {qualificationDetails.issueDateLabel}
                  {qualificationDetails.issueDateRequired === 1 && (
                    <span style={{ color: 'red' }}> *</span>
                  )}
                </label>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <Controller
                    name="issueDate"
                    control={control}
                    render={({ field }) => (
                      <DesktopDatePicker
                        format="DD/MM/YYYY"
                        disableFuture
                        value={field.value ? dayjs(field.value) : null}
                        onChange={(date) =>
                          field.onChange(date ? date.toISOString() : '')
                        }
                        slots={{ openPickerIcon: CalendarIcon }}
                        slotProps={{
                          textField: {
                            error: !!errors.issueDate,
                            inputProps: {
                              placeholder: qualificationDetails.issueDateLabel,
                            },
                          },
                          popper: {
                            modifiers: [
                              {
                                name: 'sameWidth',
                                enabled: true,
                                phase: 'beforeWrite',
                                requires: ['computeStyles'],
                                fn: ({ state }) => {
                                  state.styles.popper.width = `${state.rects.reference.width}px`;
                                },
                              },
                            ],
                          },
                        }}
                        reduceAnimations
                        closeOnSelect={false}
                      />
                    )}
                  />
                </LocalizationProvider>
                {errors.issueDate && (
                  <FormHelperText error>
                    {errors.issueDate?.message ?? ''}
                  </FormHelperText>
                )}
              </div>
            )}

            {qualificationDetails?.expiryDateLabel && (
              <div className="form-group">
                <label htmlFor="expiryDate" className="form-label">
                  {qualificationDetails.expiryDateLabel}
                  {qualificationDetails.expiryDateRequired === 1 && (
                    <span style={{ color: 'red' }}> *</span>
                  )}
                </label>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <Controller
                    name="expiryDate"
                    control={control}
                    render={({ field }) => (
                      <DesktopDatePicker
                        format="DD/MM/YYYY"
                        value={field.value ? dayjs(field.value) : null}
                        onChange={(date) =>
                          field.onChange(date ? date.toISOString() : '')
                        }
                        slots={{ openPickerIcon: CalendarIcon }}
                        slotProps={{
                          textField: {
                            error: !!errors.expiryDate,
                            inputProps: {
                              placeholder: qualificationDetails.expiryDateLabel,
                            },
                          },
                          popper: {
                            modifiers: [
                              {
                                name: 'sameWidth',
                                enabled: true,
                                phase: 'beforeWrite',
                                requires: ['computeStyles'],
                                fn: ({ state }) => {
                                  state.styles.popper.width = `${state.rects.reference.width}px`;
                                },
                              },
                            ],
                          },
                        }}
                        reduceAnimations
                        closeOnSelect={false}
                      />
                    )}
                  />
                </LocalizationProvider>
                {errors.expiryDate && (
                  <FormHelperText error>
                    {errors.expiryDate?.message ?? ''}
                  </FormHelperText>
                )}
              </div>
            )}

            <div className="form-group">
              <label
                htmlFor="uploadedFiles"
                className="text-xl !pb-3 font-medium"
              >
                Attachment
                {qualificationDetails?.attachmentRequired && (
                  <span style={{ color: 'red' }}> *</span>
                )}
              </label>
              <Controller
                name="uploadedFiles"
                control={control}
                render={({ field }) => (
                  <MultiFileUploaderCard
                    savedFiles={field.value || []}
                    maxFiles={5}
                    onChange={handleFileUpload}
                    onRemove={handleRemoveFile}
                    placeholder=""
                  />
                )}
              />
              {errors.uploadedFiles && (
                <FormHelperText error>
                  {errors.uploadedFiles?.message ?? 'File upload error'}
                </FormHelperText>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="note" className="form-label">
                Note
              </label>
              <TextareaAutosize
                minRows={3}
                className="custom-leave-textarea autosize-textarea"
                {...register('note')}
                maxLength={200}
                placeholder="Add any additional notes about this qualification"
              />
            </div>
          </>
        )}
      </div>
    </PrimaryOffCanvas>
  );
};
