import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { isAxiosError } from 'axios';
import { toast } from 'react-toastify';
import { CircularProgress, FormHelperText, Grid2 as Grid } from '@mui/material';
import { zodResolver } from '@hookform/resolvers/zod';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import MultiSelectDropdownChip from '@/components/ui/MultiSelectDropdown/MultiSelectDropdownChip';
import { getData, newPostData, postData } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import InformationTooltipIcon from '../../location-area/updatedAddLocation/InformationTooltipIcon';
import { Slideover } from './Slideover';
import { ContractReviewPanelRef } from './types/SendContractPanelTypes';
import { ContractCommunication } from '../types';
import classes from '../../tenant-components/TenantRegistrationMain.module.css';

const buildSchema = (mode: true | false) => {
  const contractField = z
    .array(z.object({ label: z.string(), value: z.string().nullable() }))
    .min(1, { message: 'Please select at least one contract' });

  const documentField = z
    .array(z.object({ label: z.string(), value: z.string().nullable() }))
    .optional()
    .nullable();

  if (mode) {
    return z.object({
      selectedContracts: contractField,
      selectedDocuments: documentField,
      employee: z.string().min(1, { message: 'Please select an employee' }),
    });
  }

  // MODE = contractOrDocument
  return z.object({
    selectedContracts: z
      .array(z.object({ label: z.string(), value: z.string().nullable() }))
      .optional()
      .nullable(),
    selectedDocuments: documentField,
    employee: z.string().min(1, { message: 'Please select an employee' }),
  });
};
interface SendContractPanelProps {
  menuState?: {
    document: {
      sendContractPanel: boolean;
    };
    isLoading: boolean;
    resetDocument: () => void;
  };
  contractSentData: ContractCommunication | null;
  isContract?: boolean;
  staffProfile?: { label: string; value: string };
  isOpen?: boolean;
  isPreview?: boolean;
  staffId?: string;
  selectedContractsFrom?: any;
  selectedDocumentsFrom?: any;
  refresh?: () => void;
  getPayload?: (data: any) => void;
}

const SendContractPanel = ({
  menuState,
  contractSentData,
  isContract = true,
  staffProfile,
  isOpen = false,
  isPreview = false,
  staffId = '',
  selectedContractsFrom = [],
  selectedDocumentsFrom = [],
  refresh,
  getPayload,
}: SendContractPanelProps) => {
  const user = getUserAI();
  const tenantId: number | null = user?.tenantId ?? null;
  const [currentStep, setCurrentStep] = useState<'send' | 'review'>('send');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [employeesAnchorEl, setEmployeesAnchorEl] =
    useState<null | HTMLElement>(null);
  const [selectedContracts, setSelectedContracts] = useState<
    { label: string; value: any }[]
  >([]);
  const [selectedDocuments, setSelectedDocuments] = useState<
    { label: string; value: any }[]
  >([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [contactData, setContactData] = useState([]);
  const [employeeData, setEmployeeData] = useState([]);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [reviewData, setReviewData] = useState<any[]>([]);
  const [dynamicFieldData, setDynamicFieldData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingFinish, setIsLoadingFinish] = useState<boolean>(false);
  const [documentData, setDocumentData] = useState<any>(null);
  const [stableSelections, setStableSelections] = useState<any[]>([]);

  const schema = useMemo(() => buildSchema(isContract), [isContract]);
  type SendContractFormData = z.infer<typeof schema>;

  const {
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    control,
    watch,
  } = useForm<SendContractFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      selectedContracts: [],
      selectedDocuments: [],
      employee: '',
    },
  });

  const allSelectedContracts: any = watch('selectedContracts') || [];
  const allSelectedDocuments: any = watch('selectedDocuments') || [];
  const reviewFormRef = useRef<ContractReviewPanelRef>(null);

  useEffect(() => {
    if (staffProfile?.value) {
      setValue('employee', staffProfile.value, { shouldValidate: false });
      setSelectedEmployee(staffProfile.value);
    }
  }, [staffProfile?.value]);

  useEffect(() => {
    const combined = [...allSelectedContracts, ...allSelectedDocuments];
    if (combined.length > 0) {
      setStableSelections(combined);
    }
    if (selectedContractsFrom.length > 0 || selectedDocumentsFrom.length > 0) {
      const combined = [...selectedContractsFrom, ...selectedDocumentsFrom];
      setStableSelections(combined);
      setSelectedContracts(selectedContractsFrom);
      setSelectedDocuments(selectedDocumentsFrom);
      setCurrentStep('review');
    }
  }, [
    allSelectedContracts,
    allSelectedDocuments,
    selectedContractsFrom,
    selectedDocumentsFrom,
  ]);

  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        if (isPreview) {
          await Promise.all([fetchStaffDetails(), fetchDynamicField()]);
        } else {
          await Promise.all([
            fetchContract(),
            fetchEmployee(),
            fetchDynamicField(),
          ]);
        }
      } catch (error) {
        console.error('Error fetching initial data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    if (!contractSentData) return;

    const resolvedValue = contactData.filter(
      (item: any) => contractSentData.id === item.value,
    );

    if (
      JSON.stringify(resolvedValue) !==
      JSON.stringify(watch('selectedContracts'))
    ) {
      setIsLoading(true);
      setSelectedContracts(resolvedValue);
      setValue('selectedContracts', resolvedValue);
      setIsLoading(false);
    }
  }, [contractSentData, contactData]);

  const fetchContract = async () => {
    try {
      const response: any = await postData(
        'staff',
        `/api/Contract/get-employee-onboarding`,
        {
          tenantId: tenantId,
        },
      );
      const contract =
        response?.contracts?.map((item: any) => ({
          label: item.templateName,
          value: item.id,
        })) || [];
      const document =
        response?.documents?.map((item: any) => ({
          label: item.templateName,
          value: item.id,
        })) || [];
      setContactData(contract);
      setDocumentData(document);
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.status === 404) {
        setContactData([]);
        return [];
      }
      setContactData([]);
      return [];
    }
  };

  const fetchEmployee = async () => {
    try {
      const response: any = await getData(
        'tenant',
        `api/tenant/V2/get-user-by-tenant-id?tenantId=${tenantId}`,
      );
      const contactPersonOption = response.map((item: any) => ({
        label: `${item.firstName} ${item.lastName}`,
        value: String(item.tblUserId),
      }));
      setEmployeeData(contactPersonOption);
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.status === 404) {
        setEmployeeData([]);
        return [];
      }
      setEmployeeData([]);
      return [];
    }
  };

  const fetchStaffDetails = async () => {
    try {
      const response: any = await getData(
        'staff',
        `api/staff/get-staff?ID=${staffId}`,
      );

      const contactPersonOption: any = [
        {
          label: `${response.firstName} ${response.lastName}`,
          value: String(response.tblUserId),
        },
      ];
      setSelectedEmployee(response.tblUserId);
      setValue('employee', response.tblUserId, { shouldValidate: false });
      setEmployeeData(contactPersonOption);
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.status === 404) {
        setEmployeeData([]);
        return [];
      }
      setEmployeeData([]);
      return [];
    }
  };

  const fetchDynamicField = async () => {
    const staffData = {
      search: '',
      sortBy: 'CreatedDate',
      order: 'desc',
      status: null,
      page: 1,
      pageSize: 10,
      tenantId: user?.tenantId,
    };
    try {
      const resultDynamicFields: any = await postData(
        'staff',
        `/api/Contract/get-contract-dynamic-field`,
        staffData,
      );
      setDynamicFieldData(resultDynamicFields.contractDynamicFieldResponses);
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response?.status === 404) {
        setDynamicFieldData([]);
        return [];
      }
      setDynamicFieldData([]);
      return [];
    }
  };

  const handleContractChange = (
    newValue: React.SetStateAction<{ label: string; value: any }[]>,
  ) => {
    const resolvedValue =
      typeof newValue === 'function' ? newValue(selectedContracts) : newValue;
    setSelectedContracts(resolvedValue);
    setValue('selectedContracts', resolvedValue);
    trigger('selectedContracts');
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

  const onSubmit = (data: SendContractFormData) => {
    if (
      (data.selectedContracts?.length ?? 0) === 0 &&
      (data.selectedDocuments?.length ?? 0) === 0
    ) {
      toast.error('Please select atleast 1 contract or document.');
    } else {
      setCurrentStep('review');
    }
  };

  const actions = {
    preview: () => refresh?.(),
    default: () => setCurrentStep('send'),
  };

  const handleBackToSend = () => {
    const mode = isPreview ? 'preview' : 'default';
    actions[mode]();
  };

  const handleFinish = async () => {
    if (!reviewFormRef.current) return;

    const isValid = await reviewFormRef.current.validate();
    if (!isValid) return;

    const currentData = reviewFormRef.current.getValues?.();
    if (!currentData) return;

    const updatedData = [...reviewData];
    updatedData[currentReviewIndex] = {
      ...currentData,
      contracts: stableSelections[currentReviewIndex]?.value ?? null,
    };

    // Make sure all indices get their contract value
    const finalData = stableSelections.map((selection, index) => {
      const previous = updatedData[index] || {};
      return {
        ...previous,
        contracts: selection?.value ?? null,
      };
    });

    setReviewData(finalData);

    const payload = {
      customFields: finalData.map((item) => ({
        documentContent: removePlaceHolder(item.content),
        contracts: item.contracts,
      })),
      sentByUserID: user?.id,
      userID: selectedEmployee,
    };
    if (isPreview) {
      getPayload?.(payload);
    } else {
      setIsLoadingFinish(true);
      try {
        const response: any = await newPostData(
          'staff',
          'api/Contract/staff-contract-custom-fields',
          payload,
        );
        refresh?.();
        menuState?.resetDocument();
        setCurrentStep('send');
        toast.success(
          response?.data?.message ||
            'Contracts and documents sent successfully',
        );
      } catch (error) {
        toast.error('Something went wrong for sending contract and documents');
        console.error('Error submitting data:', error);
      } finally {
        setIsLoadingFinish(false);
      }
    }
  };

  const removePlaceHolder = (content: any) => {
    let template = '';
    if (content) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = content;

      // Remove inner content from all custom fields
      const tags = [
        'text-field',
        'signature-field',
        'date-field',
        'checkbox-field',
      ];

      tags.forEach((tag) => {
        wrapper.querySelectorAll(tag).forEach((el: any) => {
          el.innerHTML = '';
          if (el.tagName === 'CHECKBOX-FIELD') {
            el.style.width = '40px';
          }
        });
      });

      template = wrapper.innerHTML;
    }

    return template;
  };

  const renderActions = () => {
    if (currentStep === 'review') {
      const isLast = currentReviewIndex === stableSelections.length - 1;
      const firstButtonLabel = isPreview ? 'Close' : 'Back';

      return [
        {
          label: currentReviewIndex === 0 ? firstButtonLabel : 'Previous',
          variant: 'dark' as const,
          onClick:
            currentReviewIndex === 0 ? handleBackToSend : handlePreviousReview,
          type: 'button' as const,
          disabled: isLoading,
        },
        isLast
          ? {
              label: 'Finish',
              onClick: handleFinish,
              variant: 'primary' as const,
              type: 'submit' as const,
              disabled: isLoading || isLoadingFinish,
            }
          : {
              label: 'Next',
              onClick: handleNextReview,
              variant: 'primary' as const,
              type: 'button' as const,
              disabled: isLoading,
            },
      ];
    }

    return [
      {
        label: 'Cancel',
        variant: 'dark' as const,
        onClick: handleCloseDrawer,
        type: 'button' as const,
        disabled: isLoading,
      },
      {
        label: 'Next',
        onClick: handleSubmit(onSubmit),
        variant: 'primary' as const,
        type: 'submit' as const,
        disabled: isLoading,
      },
    ];
  };

  const handleCloseDrawer = () => {
    refresh?.();
    menuState?.resetDocument();
    setCurrentStep('send');
  };

  const handlePreviousReview = () => {
    if (currentReviewIndex > 0) {
      setCurrentReviewIndex(currentReviewIndex - 1);
    }
  };

  const handleNextReview = async () => {
    if (!reviewFormRef.current) return;

    const isValid = await reviewFormRef.current.validate();
    if (!isValid) return;

    let currentData: any = {};
    reviewFormRef.current.submit();
    if (reviewFormRef.current.getValues) {
      currentData = reviewFormRef.current.getValues();
    }

    setReviewData((prev) => {
      const updated = [...prev];
      updated[currentReviewIndex] = currentData;
      return updated;
    });

    if (currentReviewIndex < stableSelections.length - 1) {
      setCurrentReviewIndex((prev) => prev + 1);
    }
  };

  const selectedEmployeeName: any =
    staffProfile ??
    employeeData.find((user: any) => user.value === watch('employee'));

  let content;

  let loadingContent = (
    <CircularProgress className={classes.circularProgress} />
  );

  if (isPreview) {
    loadingContent = (
      <Grid container alignItems="flex-start">
        <Grid
          size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}
          sx={{
            p: '24px !important',
            pt: 0,
          }}
        >
          <CircularProgress className={classes.circularProgress} />
        </Grid>
      </Grid>
    );
  }

  if (isLoading) {
    content = loadingContent;
  } else if (currentStep === 'send') {
    content = (
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-container">
          <div className="inner-form-section">
            <div className="form-group">
              <label
                htmlFor="contracts"
                className="form-label"
                style={{ color: '#222222' }}
              >
                Select Contracts{''}
                {isContract && <span style={{ color: 'red' }}>*</span>}
              </label>
              <Controller
                name="selectedContracts"
                control={control}
                render={({ field }) => (
                  <MultiSelectDropdownChip
                    anchorEl={anchorEl}
                    setAnchorEl={setAnchorEl}
                    selectedQualification={selectedContracts}
                    setSelectedQualification={handleContractChange}
                    options={contactData || []}
                    title="Select contracts"
                    searchTitle="Select contracts"
                    error={!!errors.selectedContracts}
                    inputPlaceholder="Select Contracts"
                  />
                )}
              />
              {typeof errors.selectedContracts?.message === 'string' && (
                <FormHelperText error>
                  {errors.selectedContracts.message}
                </FormHelperText>
              )}
            </div>
            <div className="form-group">
              <label
                htmlFor="employees"
                className="form-label"
                style={{ color: '#222222' }}
              >
                Select Document
              </label>
              <Controller
                name="selectedDocuments"
                control={control}
                render={({ field }) => (
                  <MultiSelectDropdownChip
                    anchorEl={employeesAnchorEl}
                    setAnchorEl={setEmployeesAnchorEl}
                    selectedQualification={selectedDocuments}
                    setSelectedQualification={handleDocumentChange}
                    options={documentData}
                    searchTitle="Select documents"
                    title="Select Document"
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
            {isContract && (
              <div className="form-group">
                <InformationTooltipIcon
                  title="Select Employee"
                  labelName="Select Employee"
                />
                <Controller
                  name="employee"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      name="employee"
                      options={employeeData || []}
                      value={field.value || ''}
                      onChange={(value) => {
                        setSelectedEmployee(value.target.value);
                        field.onChange(value);
                      }}
                      error={!!errors.employee}
                      placeholder="Select Employee"
                      searchConfig={{
                        placeholder: 'Search employee',
                      }}
                    />
                  )}
                />
                {typeof errors.employee?.message === 'string' && (
                  <FormHelperText error>
                    {errors.employee.message}
                  </FormHelperText>
                )}
              </div>
            )}
          </div>
        </div>
      </form>
    );
  } else if (stableSelections.length > 0) {
    content = (
      <Slideover
        key={stableSelections[currentReviewIndex]?.value}
        ref={reviewFormRef}
        allSelectedContracts={selectedContracts}
        allSelectedDocuments={selectedDocuments}
        currentIndex={currentReviewIndex}
        existingData={reviewData[currentReviewIndex]}
        selectedContracts={selectedContracts}
        selectedDocuments={selectedDocuments}
        selectedEmployee={selectedEmployee}
        setReviewData={setReviewData}
        reviewData={reviewData}
        dynamicFieldData={dynamicFieldData}
      />
    );
  }

  return (
    <PrimaryOffCanvas
      title={
        currentStep === 'send'
          ? 'Send Contract and Document'
          : `Send Contracts & Document to ${selectedEmployeeName?.label ?? ''}`
      }
      width={currentStep === 'send' ? '717px' : '1100px'}
      side="right"
      open={menuState?.document.sendContractPanel || isOpen}
      onClose={handleCloseDrawer}
      actions={renderActions()}
      contractsReviewed={currentStep !== 'send'}
      totalContracts={
        isPreview
          ? selectedContractsFrom.length + selectedDocumentsFrom.length
          : allSelectedContracts.length + allSelectedDocuments.length
      }
      currentReviewIndex={currentReviewIndex + 1}
    >
      {content}
    </PrimaryOffCanvas>
  );
};

export default SendContractPanel;
