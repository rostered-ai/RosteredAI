import React, { useEffect, useState } from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  Grid2 as Grid,
  Checkbox,
} from '@mui/material';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import ControllerTextField from '@/features/auth/components/location-area/updatedAddLocation/ControllerTextField';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import MultiFileUploaderCard from '@/components/ui/logo-uploader/variants/MultiFileUploaderCard';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';

import { superFundSchema, SuperFundValues } from './schema/superFundFormSchema';
import { addUpdateSuperDetails, getSuperNames } from './api/bank_api';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import classes from '../../../components/tenant-components/TenantRegistrationMain.module.css';
import { toast } from 'react-toastify';
import { formatBSB, handleBsbInput } from './bankAndSuperFund';
import { StaffData } from './type';

type SuperFundFormValues = {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly superFundData?: Partial<SuperFundValues> | null;
  readonly staffId?: string;
  readonly userId?: string;
  readonly onSuccess?: () => void;
  readonly staffData: StaffData | null;
};

type FileItem = {
  id: string;
  fileName: string;
  blobUrl: string;
  fileSize: string;
  createdAt: string;
};

const blockNonNumeric = (e: React.KeyboardEvent<HTMLInputElement>) => {
  const BLOCKED_KEYS = new Set<string>(['e', 'E', '+', '-', '.']);
  const ALLOWED_CONTROLS = new Set<string>([
    'Backspace',
    'Delete',
    'ArrowLeft',
    'ArrowRight',
    'Tab',
  ]);

  if (ALLOWED_CONTROLS.has(e.key)) return;

  if (BLOCKED_KEYS.has(e.key) || !/^\d$/.test(e.key)) {
    e.preventDefault();
  }
};

const allowOnlyDigits = (e: React.ChangeEvent<HTMLInputElement>) => {
  e.target.value = e.target.value.replaceAll(/\D/g, '');
};

const convertAttachmentsToFiles = (attachments: FileItem[]): any[] => {
  if (!attachments || attachments.length === 0) return [];

  return attachments.map((item) => {
    const extension = item?.fileName.split('.').pop() || '';
    return {
      id: item?.id,
      url: item?.blobUrl,
      name: item?.fileName,
      size: item?.fileSize || null,
      type: extension,
      isRemote: true,
    };
  });
};

const SUPER_FUND_NAMES_LOOKUP_ID = 'EF48F942-8F57-409A-AC79-D69872A0594D';

export default function SuperFundForm({
  open,
  onClose,
  superFundData,
  staffId,
  userId,
  onSuccess,
  staffData,
}: SuperFundFormValues) {
  const isEdit = !!superFundData;

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isAttachmentRemoved, setIsAttachmentRemoved] = useState(false);
  const [loadingApi, setLoadingApi] = useState(false);
  const [superNames, setSuperNames] = useState<any[]>([]);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SuperFundValues>({
    resolver: zodResolver(superFundSchema),
    mode: 'onBlur',
    defaultValues: {
      isExistingSuper: 'yes',
      fundType: 'apra',
      superNameId: '',
      memberNum: '',
      fundABN: '',
      uploadedFiles: [],
      smsfSuperName: '',
      accountName: '',
      bsbNum: '',
      accountNum: '',
    },
  });

  const watchedExisting = watch('isExistingSuper');
  const watchedFundType = watch('fundType');

  useEffect(() => {
    if (superFundData) {
      const isFile = superFundData?.file?.blobUrl;
      const attachments =
        convertAttachmentsToFiles([superFundData?.file]) ?? [];
      isFile && setUploadedFiles(attachments);

      const data = {
        ...superFundData,
        bsbNum: formatBSB(superFundData.bsbNum),
        superNameId: superFundData.superNameId ?? '',
        uploadedFiles: attachments ?? [],
      };

      setIsAttachmentRemoved(false);
      reset(data);
    }
  }, [superFundData, superNames, reset]);

  const addUpdateSuperFund = async (payload: any, formData?: FormData) => {
    try {
      setLoadingApi(true);
      await addUpdateSuperDetails(payload, formData);
      toast.success(
        `Super fund details ${isEdit ? 'updated' : 'added'} successfully.`,
      );
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      toast.error(`Failed to ${isEdit ? 'update' : 'Create'} Super Fund.`);
      console.error('Error updating super fund details:', error);
    } finally {
      setLoadingApi(false);
    }
  };

  const handleUploadChange = (files: File[]) => {
    const file = files[0];

    setUploadedFiles(files);

    if (file instanceof File) {
      setIsAttachmentRemoved(true);
    }
  };

  const onFormSubmit = (values: SuperFundValues) => {
    const isExistingSuper = values.isExistingSuper === 'yes';
    const existingFileId = superFundData?.file?.id;

    const payload: Record<string, unknown> = {
      ...values,
      Attachment: uploadedFiles[0],
      superNameId: values.superNameId,
      tblStaffId: staffId,
      isExistingSuper,
      isAPRAFund: values.fundType === 'apra',
      bsbNum: values.bsbNum?.replace('-', ''),
      createdBy: userId,
      ...(isEdit
        ? {
            tblStaffSuperDetailId: superFundData?.tblStaffSuperDetailId,
          }
        : {}),
    };

    if (existingFileId && isAttachmentRemoved) {
      payload.RemoveAttachment = existingFileId;
    }

    if (uploadedFiles[0] instanceof File) {
      payload.Attachment = uploadedFiles[0];
    }
    delete payload.mustAgree;
    delete payload.fundType;
    delete payload.uploadedFiles;

    if (payload.isAPRAFund) {
      delete payload.accountName;
      delete payload.bsbNum;
      delete payload.accountNum;
      delete payload.smsfSuperName;
      delete payload.file;
    } else {
      delete payload.fundLegalName;
      delete payload.superNameId;
      delete payload.Attachment;
      delete payload.file;
    }

    let formData: FormData | undefined;

    if (payload.Attachment instanceof File) {
      formData = new FormData();
      formData.append('Attachment', payload.Attachment);
    }

    addUpdateSuperFund(payload, formData);
  };

  const renderReviewRow = (label: string, value?: React.ReactNode) => (
    <Box
      key={label}
      sx={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}
    >
      <Typography
        sx={{
          width: '200px',
          fontWeight: 500,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          fontFamily: 'DM Sans',
          color: 'rgba(34, 34, 34, 1)',
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          flex: 1,
          wordBreak: 'break-word',
          fontFamily: 'DM Sans',
          fontSize: '15px',
        }}
      >
        {value || '-'}
      </Typography>
    </Box>
  );

  const actions =
    watchedExisting === 'yes'
      ? [
          {
            label: 'Cancel',
            onClick: onClose,
            variant: 'dark',
            disabled: loadingApi || isSubmitting,
          },
          {
            label: isEdit ? 'Update' : 'Create',
            onClick: handleSubmit(onFormSubmit),
            variant: 'primary',
            disabled: loadingApi || isSubmitting,
          },
        ]
      : [
          {
            label: 'Cancel',
            onClick: onClose,
            variant: 'dark',
          },
          {
            label: 'I Confirm The Details',
            onClick: handleSubmit(onFormSubmit),
            variant: 'primary',
            disabled: loadingApi || isSubmitting,
          },
        ];

  const getSuperNamesData = async () => {
    try {
      setLoadingApi(true);
      const data = await getSuperNames(SUPER_FUND_NAMES_LOOKUP_ID);

      setSuperNames(data);
    } catch (error) {
      console.error('Error fetching super fund names:', error);
    } finally {
      setLoadingApi(false);
    }
  };

  useEffect(() => {
    if (!superNames.length) getSuperNamesData();
  }, []);

  const superFundOptions: { label: string; value: string }[] = superNames.map(
    (item: any) => ({
      label: item.name,
      value: item.tblLookUpId,
    }),
  ) ?? [{ label: '', value: '' }];

  const renderContent = () => {
    if (loadingApi) {
      return <CircularProgress size={20} />;
    }

    if (!staffData) {
      return <Typography>No data found</Typography>;
    }

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          opacity: 1,
          borderRadius: '20px',
          p: '30px',
          backgroundColor: '#fff',
          border: '1px solid #f3f3f3',
        }}
      >
        {renderReviewRow('Full Legal Name :', staffData.fullLegalName)}
        {renderReviewRow('Date of Birth :', staffData.dob)}
        {renderReviewRow('Address :', staffData.address)}
        {renderReviewRow('Email :', staffData.email)}
        {renderReviewRow('Phone Number :', staffData.phone)}
        {renderReviewRow('Tax File Number :', staffData.tfnNumber)}
        {renderReviewRow('Employment start date :', staffData.employmentStart)}
        {renderReviewRow('Employment Type :', staffData.employmentType)}
      </Box>
    );
  };

  const handleRemoveFile = (field: any) => {
    field.onChange(null);
    setUploadedFiles([]);
    setIsAttachmentRemoved(true);
  };

  return (
    <PrimaryOffCanvas
      title={isEdit ? 'Edit Super Fund' : 'Setup Super Fund'}
      width="717px"
      side="right"
      open={open}
      onClose={onClose}
      actions={actions}
    >
      {loadingApi ? (
        <CircularProgress className={classes.circularProgress} />
      ) : (
        <div className="form-container">
          <div className="inner-form-section" style={{ paddingBottom: 40 }}>
            {isSubmitting ? (
              <CircularProgress />
            ) : (
              <div>
                <Grid container>
                  <Grid size={12} className="form-group align-items-center">
                    <Typography fontWeight={500} mb={1}>
                      Do You have an Existing Super Fund Account?{' '}
                    </Typography>

                    <Controller
                      control={control}
                      name="isExistingSuper"
                      render={({ field }) => (
                        <RadioGroup
                          value={field.value}
                          onChange={(e) => field.onChange(e.target.value)}
                          sx={{
                            flexDirection: { xs: 'column', sm: 'row' },
                            gap: { xs: '15px', sm: '20px' },
                          }}
                        >
                          <FormControlLabel
                            value="yes"
                            control={<Radio />}
                            label="Yes"
                          />
                          <FormControlLabel
                            value="no"
                            control={<Radio />}
                            label="No (Create my account with your chosen fund partner.)"
                            sx={{ marginTop: '0 !important' }}
                          />
                        </RadioGroup>
                      )}
                    />
                  </Grid>

                  {watchedExisting === 'yes' && (
                    <>
                      <Grid size={12} className="form-group">
                        <Typography fontWeight={500} mb={1}>
                          Please Select Type of Super Fund?
                        </Typography>

                        <Controller
                          control={control}
                          name="fundType"
                          render={({ field }) => (
                            <RadioGroup
                              value={field.value}
                              onChange={(e) => field.onChange(e.target.value)}
                              sx={{
                                flexDirection: 'row',
                                gap: '20px',
                              }}
                            >
                              <FormControlLabel
                                value="apra"
                                control={<Radio />}
                                label="APRA-regulated fund"
                              />
                              <FormControlLabel
                                value="smsf"
                                control={<Radio />}
                                label="SMSF"
                                sx={{ marginTop: '0 !important' }}
                              />
                            </RadioGroup>
                          )}
                        />
                      </Grid>

                      {watchedFundType === 'apra' && (
                        <Grid size={12} className="form-group">
                          <label htmlFor="superNameId" className="form-label">
                            Super Fund Legal Name{' '}
                            <span style={{ color: 'red' }}>*</span>
                          </label>

                          <Controller
                            control={control}
                            name="superNameId"
                            render={({ field }) => (
                              <SearchableSelect
                                name="superNameId"
                                options={superFundOptions}
                                value={field.value ?? ''}
                                onChange={(item) => field.onChange(item)}
                                placeholder="Select Super Fund"
                                searchConfig={{
                                  placeholder: 'Search Super Fund',
                                }}
                              />
                            )}
                          />
                        </Grid>
                      )}

                      {watchedFundType === 'smsf' && (
                        <Grid size={12} className="form-group">
                          <label htmlFor="smsfSuperName" className="form-label">
                            SMSF Name <span style={{ color: 'red' }}>*</span>
                          </label>
                          <ControllerTextField
                            name="smsfSuperName"
                            id="smsfSuperName"
                            type="text"
                            color="info"
                            size="small"
                            control={control}
                            errors={errors}
                            placeholder="Enter SMSF name"
                          />
                        </Grid>
                      )}

                      <Grid size={12} className="form-group">
                        <label htmlFor="memberNum" className="form-label">
                          Membership Number{' '}
                          <span style={{ color: 'red' }}>*</span>
                        </label>
                        <ControllerTextField
                          name="memberNum"
                          id="memberNum_apra"
                          type="text"
                          color="info"
                          size="small"
                          control={control}
                          errors={errors}
                          placeholder="e.g. ABC12345"
                        />
                      </Grid>

                      <Grid size={12} className="form-group">
                        <label htmlFor="fundABN" className="form-label">
                          Fund ABN <span style={{ color: 'red' }}>*</span>
                        </label>
                        <ControllerTextField
                          name="fundABN"
                          id="fundABN_apra"
                          type="text"
                          color="info"
                          size="small"
                          control={control}
                          errors={errors}
                          placeholder="e.g. 12345678901"
                          onKeyDown={blockNonNumeric}
                          onInput={allowOnlyDigits}
                        />
                      </Grid>

                      {watchedFundType === 'apra' && (
                        <Grid size={12} className="form-group">
                          <Controller
                            name="uploadedFiles"
                            control={control}
                            render={({ field }) => (
                              <MultiFileUploaderCard
                                savedFiles={uploadedFiles ?? []}
                                maxFiles={1}
                                onChange={handleUploadChange}
                                onRemove={() => handleRemoveFile(field)}
                                placeholder="Upload Letter of Compliance (optional)"
                              />
                            )}
                          />
                        </Grid>
                      )}

                      {watchedFundType === 'smsf' && (
                        <>
                          <Grid size={12} className="form-group">
                            <label htmlFor="accountName" className="form-label">
                              Account Name{' '}
                              <span style={{ color: 'red' }}>*</span>
                            </label>
                            <ControllerTextField
                              name="accountName"
                              id="accountName_smsf"
                              type="text"
                              color="info"
                              size="small"
                              control={control}
                              errors={errors}
                              placeholder="e.g. John Citizen"
                            />
                          </Grid>
                          <Grid size={12} className="form-group">
                            <label htmlFor="bsb" className="form-label">
                              BSB Number {''}
                              <span style={{ color: 'red' }}>*</span>
                            </label>
                            <ControllerTextField
                              name="bsbNum"
                              id="bsbNum_smsf"
                              type="text"
                              color="info"
                              size="small"
                              control={control}
                              errors={errors}
                              placeholder="e.g. 123-456"
                              onKeyDown={blockNonNumeric}
                              onInput={(e: any) => handleBsbInput(e)}
                            />
                          </Grid>
                          <Grid size={12} className="form-group">
                            <label htmlFor="accountNum" className="form-label">
                              Account Number{' '}
                              <span style={{ color: 'red' }}>*</span>
                            </label>
                            <ControllerTextField
                              name="accountNum"
                              id="accountNum_smsf"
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
                        </>
                      )}
                    </>
                  )}

                  {watchedExisting === 'no' && (
                    <>
                      <Grid size={12} className="form-group">
                        {renderContent()}
                      </Grid>

                      <Grid size={{ xs: 12 }}>
                        <div className="form-check mb-7 mt-1">
                          <label className="MuiFormControlLabel-root">
                            <Controller
                              name="mustAgree"
                              control={control}
                              render={({ field }) => (
                                <Checkbox
                                  {...field}
                                  checked={!!field.value}
                                  disabled={!staffData}
                                  icon={
                                    <img
                                      src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                                      alt="unchecked"
                                    />
                                  }
                                  checkedIcon={
                                    <img
                                      src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                                      alt="checked"
                                    />
                                  }
                                />
                              )}
                            />

                            <span>
                              I confirm the above information is true and
                              authorize my employer to make contributions to
                              this fund{' '}
                            </span>

                            {errors.mustAgree && (
                              <Typography
                                sx={{
                                  color: 'error.main',
                                  fontSize: '.75rem',
                                  mt: '4px',
                                }}
                              >
                                {errors.mustAgree.message}
                              </Typography>
                            )}
                          </label>
                        </div>
                      </Grid>
                    </>
                  )}
                </Grid>
              </div>
            )}
          </div>
        </div>
      )}
    </PrimaryOffCanvas>
  );
}
