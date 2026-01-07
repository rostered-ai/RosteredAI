import React, { useEffect, useState } from 'react';
import {
  CircularProgress,
  FormHelperText,
  Grid2 as Grid,
  Typography,
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import DocusealBuilderLayout from '@/components/docuseal/DocusealBuilderLayout';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import AreaSelector from '@/components/ui/StateSelectWithSearch/AreaSelector';
import MultiSelectDropdownChip from '@/components/ui/MultiSelectDropdown/MultiSelectDropdownChip';
import InformationTooltipIcon from '../../location-area/updatedAddLocation/InformationTooltipIcon';
import classes from '../../tenant-components/TenantRegistrationMain.module.css';
import { getData, postData, newPostData } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import { isAxiosError } from 'axios';
import { Area } from '@/features/staff/leave/myleave/components/review-hours-table';
import { toast } from 'react-toastify';

const sendContractSchema = z.object({
  selectedDocuments: z
    .array(
      z.object({
        label: z.string(),
        value: z.string().nullable(),
      }),
    )
    .nullable()
    .optional(),
  employee: z
    .array(
      z.object({
        label: z.string(),
        value: z.string().nullable(),
      }),
    )
    .min(1, { message: 'Please select at least one employee' }),
  areas: z.array(z.string()).optional(),
});
type SendContractFormData = z.infer<typeof sendContractSchema>;

const SendDocument = ({ open, onClose, SelectedData }: any) => {
  const user = getUserAI();
  const [selectedUsers, setSelectedUser] = useState<
    { label: string; value: any }[]
  >([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [allStaff, setAllStaff] = useState<any[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedDocuments, setSelectedDocuments] = useState<
    { label: string; value: any }[]
  >([]);
  const [documentsOptions, setDocumentsOption] = useState<
    { label: string; value: any }[]
  >([]);
  const [staffAnchorEl, setStaffAnchorEl] = useState<null | HTMLElement>(null);
  const [isButtonLoading, setIsButtonLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Preview logic
  const [pdfPreview, setPdfPreview] = useState<any[]>([]);
  const [currentPdfIndex, setCurrentPdfIndex] = useState(0);
  const [tab, setTab] = useState<'send' | 'preview'>('send');

  const activePdfToken = pdfPreview[currentPdfIndex]?.pdfToken || '';
  const templateName = pdfPreview[currentPdfIndex]?.templateName || '';

  const {
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    control,
    reset,
    watch,
    getValues,
  } = useForm<SendContractFormData>({
    resolver: zodResolver(sendContractSchema),
    defaultValues: {
      selectedDocuments: [],
      employee: [],
    },
  });

  useEffect(() => {
    if (!SelectedData.id) return;
    const resolvedValue = documentsOptions.filter(
      (item: any) => SelectedData.id === item.value,
    );
    if (
      JSON.stringify(resolvedValue) !==
      JSON.stringify(watch('selectedDocuments'))
    ) {
      setIsLoading(true);
      setSelectedDocuments(resolvedValue);
      setValue('selectedDocuments', resolvedValue);
      setIsLoading(false);
    }
  }, [SelectedData.id, documentsOptions]);

  useEffect(() => {
    const loadAllApis = async () => {
      setIsLoading(true);

      try {
        await Promise.all([fetchContract(), fetchAreas(), fetchStaff()]);
      } catch (err) {
        console.error('Error in API calls:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadAllApis();
  }, []);

  const fetchContract = async () => {
    try {
      const response: any = await postData(
        'staff',
        `/api/Contract/get-employee-onboarding`,
        {
          tenantId: user?.tenantId,
        },
      );
      const document =
        response?.documents?.map((item: any) => ({
          label: item.templateName,
          value: item.id,
        })) || [];
      setDocumentsOption(document);
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.status === 404) {
        setDocumentsOption([]);
        return [];
      }
      setDocumentsOption([]);
      return [];
    }
  };

  const fetchAreas = async () => {
    try {
      const responseArea: any = await getData(
        'tenant',
        `/api/Tenant/get-area?TenantID=${user?.tenantId}`,
      );
      setAreas(responseArea);
    } catch (error) {
      console.error('Error fetching areas:', error);
    }
  };

  const fetchStaff = async (selectedArea: string[] = []) => {
    try {
      let areaFilter = '';

      const isAnySelected = selectedArea.length > 0;
      const isAllSelected = selectedArea.length === areas.length;

      if (isAnySelected && !isAllSelected) {
        areaFilter = areas
          .filter((a) => selectedArea.includes(a.tenantAreaId))
          .map((a) => a.areaName)
          .join(',');
      }

      const staffData = {
        areaFilter,
        search: '',
        sortBy: 'CreatedDate',
        order: 'desc',
        status: null,
        page: 1,
        pageSize: 5000,
        tenantID: user?.tenantId,
      };
      const responseStaff: any = await postData(
        'staff',
        `/api/staff`,
        staffData,
      );
      const contactPersonOption =
        responseStaff?.staffResponseListWithoutTotalCount.map((item: any) => ({
          label: `${item.firstName} ${item.lastName}`,
          value: String(item.tblUserId),
        }));
      setAllStaff(contactPersonOption);
    } catch (error) {
      console.error('Error fetching areas:', error);
    }
  };

  const documentTokenGet = async (data: any) => {
    try {
      const response: any = await postData(
        'staff',
        `/process-multiple-pdf-document`,
        {
          documentId: data.selectedDocuments.map((item: any) => item.value),
          userId: selectedUsers[0].value,
        },
      );

      setPdfPreview(response.data);
      setCurrentPdfIndex(0);
      setTab('preview');
    } catch (error) {
      console.error('Error while processing multiple PDF documents:', error);
      setDocumentsOption([]);
    }
  };

  const handleDocumentChange = (
    newValue: React.SetStateAction<{ label: string; value: any }[]>,
  ) => {
    const resolvedValue =
      typeof newValue === 'function' ? newValue(selectedDocuments) : newValue;
    setSelectedDocuments(resolvedValue);
    setValue('selectedDocuments', resolvedValue);
    trigger('selectedDocuments');
  };

  const handleStaffChange = (
    newValue: React.SetStateAction<{ label: string; value: any }[]>,
  ) => {
    const resolvedValue =
      typeof newValue === 'function' ? newValue(selectedUsers) : newValue;
    setSelectedUser(resolvedValue);
    setValue('employee', resolvedValue);
    trigger('employee');
  };

  const onSubmit = (data: SendContractFormData) => {
    documentTokenGet(data);
  };

  // Navigation handlers
  const handleNext = () => {
    if (currentPdfIndex < pdfPreview.length - 1)
      setCurrentPdfIndex((p) => p + 1);
  };
  const handlePrevious = () => {
    if (currentPdfIndex > 0) {
      setCurrentPdfIndex((p) => p - 1);
    } else {
      setTab('send');
    }
  };

  const handleFinal = async () => {
    setIsButtonLoading(true);
    const data = {
      areas: '',
      tenantId: user?.tenantId,
      documentIds: selectedDocuments.map((item: any) => item.value),
      userIds: selectedUsers.map((item: any) => item.value),
      sentByUserId: user?.id,
    };

    try {
      const response: any = await newPostData(
        'staff',
        `/send-email-with-document-to-staff`,
        data,
      );
      console.log('response', response);
      let msg = response?.data?.message;
      if (msg === 'Emails sent successfully with documents.') {
        msg = 'Documents sent successfully';
      }
      toast.success(msg);
      onClose();
    } catch (error: unknown) {
      toast.error('Something went wrong for sending documents');
      console.log(error);
      return [];
    } finally {
      setIsButtonLoading(false);
    }
    console.log('Final submit triggered', selectedDocuments);
  };

  //Dynamic actions setup
  const actions =
    tab === 'send'
      ? [
          { label: 'Cancel', onClick: onClose, variant: 'dark' },
          {
            label: 'Next',
            onClick: handleSubmit(onSubmit),
            variant: 'primary',
            type: 'submit' as const,
          },
        ]
      : [
          {
            label: currentPdfIndex === 0 ? 'Back' : 'Previous',
            variant: 'dark' as const,
            onClick: handlePrevious,
          },
          currentPdfIndex === pdfPreview.length - 1
            ? {
                label: 'Final',
                onClick: handleFinal,
                variant: 'primary',
                disabled: isButtonLoading,
              }
            : { label: 'Next', onClick: handleNext, variant: 'primary' },
        ];

  return (
    <PrimaryOffCanvas
      title={
        tab === 'send'
          ? 'Send Document to staff'
          : `Send Document to ${
              getValues('employee')
                ?.map((emp: any) => emp.label)
                .join(', ') || ''
            }`
      }
      width={tab === 'send' ? '717px' : '1100px'}
      contractsReviewed={tab !== 'send'}
      totalContracts={selectedDocuments.length}
      currentReviewIndex={currentPdfIndex + 1}
      side="right"
      open={open}
      onClose={() => {
        onClose();
        reset();
      }}
      actions={actions}
    >
      {isLoading ? (
        <CircularProgress className={classes.circularProgress} />
      ) : (
        <>
          {tab === 'send' ? (
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="form-container">
                <div className="inner-form-section">
                  {/* Documents */}
                  <div className="form-group">
                    <label className="form-label" style={{ color: '#222222' }}>
                      Select one or more documents{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Controller
                      name="selectedDocuments"
                      control={control}
                      render={({ field }) => (
                        <MultiSelectDropdownChip
                          anchorEl={anchorEl}
                          setAnchorEl={setAnchorEl}
                          selectedQualification={selectedDocuments}
                          setSelectedQualification={handleDocumentChange}
                          options={documentsOptions}
                          title="Send one or more documents"
                          searchTitle="Select documents"
                          error={!!errors.selectedDocuments}
                          inputPlaceholder="Select Documents"
                        />
                      )}
                    />
                    {typeof errors.selectedDocuments?.message === 'string' && (
                      <FormHelperText error>
                        {errors.selectedDocuments.message}
                      </FormHelperText>
                    )}
                  </div>

                  {/* Areas */}
                  <div className="form-group">
                    <InformationTooltipIcon
                      title="Select one or more area/location"
                      labelName="Select one or more area/location"
                      isRequired={false}
                    />
                    <Controller
                      name="areas"
                      control={control}
                      render={({ field }) => (
                        <AreaSelector
                          allArea={areas}
                          onChange={(value) => {
                            fetchStaff(value);
                            field.onChange(value);
                          }}
                          value={field.value || []}
                          placeholder="Select the Area/Locations"
                          placeholderSearch="Search Area/Location"
                        />
                      )}
                    />
                  </div>

                  {/* Employees */}
                  <div className="form-group">
                    <label className="form-label" style={{ color: '#222222' }}>
                      Select one or more employee{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Controller
                      name="employee"
                      control={control}
                      render={({ field }) => (
                        <MultiSelectDropdownChip
                          anchorEl={staffAnchorEl}
                          setAnchorEl={setStaffAnchorEl}
                          selectedQualification={selectedUsers}
                          setSelectedQualification={handleStaffChange}
                          options={allStaff}
                          title="Send one or more employee"
                          searchTitle="Select employee"
                          error={!!errors.employee}
                          inputPlaceholder="Select Employee"
                        />
                      )}
                    />
                    {typeof errors.employee?.message === 'string' && (
                      <FormHelperText error>
                        {errors.employee.message}
                      </FormHelperText>
                    )}
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <Grid container>
              <Grid
                size={{ xs: 12 }}
                sx={{
                  p: '12px !important',
                  pt: 0,
                  bgcolor: 'white',
                }}
              >
                <Typography
                  sx={{
                    fontFamily: 'DM Sans',
                    color: '#222222',
                    paddingLeft: '12px',
                  }}
                  variant="subtitle1"
                  fontWeight="bold"
                  gutterBottom
                >
                  Document Name : {templateName}
                </Typography>
                <DocusealBuilderLayout token={activePdfToken} previewMode />
              </Grid>
            </Grid>
          )}
        </>
      )}
    </PrimaryOffCanvas>
  );
};

export default SendDocument;
