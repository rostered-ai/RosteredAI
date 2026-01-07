import React, { useEffect, useState, useMemo } from 'react';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { CircularProgress } from '@mui/material';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DocumentfromScratchPanelProps } from '../../types';
import ContractDocumentForm from './component/contractTemplateForm/ContractDocumentForm';
import ContractDocumentField from './component/contractDocumentField/ContractDocumentField';
import {
  contractDocumentFormSchema,
  step1Schema,
  step2Schema,
  ContractDocumentFormValues,
  draftHtmlSchema,
  contractDocumentPDFFormSchema,
} from './validationSchema';
import {
  getData,
  postData,
  postDataWithFormDataStaff,
} from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import classes from '../../../tenant-components/TenantRegistrationMain.module.css';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import DocusealFormBuilder from './component/docusealFormBuilder/DocusealFormBuilder';
import dayjs from 'dayjs';
import { inlineQuillStyles } from '@/utils/contracts';

const ContractDocumentFromScratch = ({
  menuState,
  editData = {},
  isRedirect,
  isPdf,
  isResetFilter = () => {},
}: DocumentfromScratchPanelProps) => {
  const user = getUserAI();
  const navigate = useNavigate();

  const [tab, setTab] = useState(0);
  const [htmlContractId, setHtmlContractId] = useState('');
  const [formStatus, setFormStatus] = useState(
    editData.id ? 'Update' : 'Create',
  );
  const [fileName, setFileName] = useState(editData?.fileName || null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingForm, setIsLoadingForm] = useState(false);
  const [isDraftTemplate, setIsDraftTemplate] = useState(false);
  const [rawEmploymentTypes, setRawEmploymentTypes] = useState<any[]>([]);
  const [rawDepartmentRoles, setRawDepartmentRoles] = useState<any[]>([]);
  const [areas, setAreas] = useState<any[]>([]);
  const [selectedEmploymentTypes, setSelectedEmploymentTypes] = useState<
    { label: string; value: any }[]
  >([]);
  const [selectedDepartmentRoles, setSelectedDepartmentRoles] = useState<
    { label: string; value: any }[]
  >([]);
  const [selectedLocationArea, setSelectedLocationArea] = useState<string[]>(
    [],
  );
  const [rawDynamicFields, setRawDynamicFields] = useState<any[]>([]);
  const [pdfFileName, setPdfFileName] = useState<string>('');
  const [pdfFile, setPdfFile] = useState<File | null>();
  const [pdfResult, setPdfResult] = useState<any>({});
  const [docusealFieldsData, setDocusealFieldsData] = useState<any>({});

  const parseAreas = (value: any): string[] => {
    const areaIds = value.flatMap((loc: any) =>
      loc.areaList.map((a: any) => a.areaId),
    );
    return areaIds;
  };

  let initialTags: { tag: string; color: string }[] = [];

  if (typeof editData.tags === 'string' && editData.tags !== '') {
    initialTags = editData.tags.split(',').map((item: string) => {
      const [tag, color] = item.split('-');
      return { tag, color };
    });
  } else if (Array.isArray(editData.tags)) {
    initialTags = editData.tags;
  } else {
    initialTags = [];
  }

  let initialEmploymentType = '';
  let employmentType: any = [];
  if (
    typeof editData?.employmentTypes === 'object' &&
    editData?.employmentTypes
  ) {
    employmentType = editData?.employmentTypes;
    initialEmploymentType = employmentType
      .map((item: any) => item.tblLookUpId)
      .join(',');
  }

  let initialDepartmentRole = '';
  let departmentRole: any = [];
  if (
    typeof editData?.departmentRoles === 'object' &&
    editData?.departmentRoles
  ) {
    departmentRole = editData?.departmentRoles;
    initialDepartmentRole = departmentRole
      .map((item: any) => item.tblLookUpId)
      .join(',');
  }

  useEffect(() => {
    if (editData) {
      if (employmentType.length > 0) {
        let list = employmentType.map((item: any) => ({
          label: item?.employmentTypeName,
          value: item?.tblLookUpId,
        }));
        setSelectedEmploymentTypes(list);
      }

      if (departmentRole.length > 0) {
        let list = departmentRole.map((item: any) => ({
          label: item?.roleName,
          value: item?.tblLookUpId,
        }));
        setSelectedDepartmentRoles(list);
      }

      if (editData?.areas && editData?.areas.length > 0) {
        const result = editData?.areas.flatMap((loc: any) =>
          loc.areaList.map((area: any) => `${loc.locationId} > ${area.areaId}`),
        );
        setSelectedLocationArea(result);
      }
    }
  }, [editData]);

  const methods = useForm<ContractDocumentFormValues>({
    resolver: zodResolver(contractDocumentFormSchema),
    defaultValues: {
      templateName: editData?.templateName || '',
      description: editData?.description || '',
      employmentTypes: initialEmploymentType,
      departmentRoles: initialDepartmentRole,
      tags: initialTags,
      effectiveFromDate: editData?.effectiveFromDate
        ? new Date(editData.effectiveFromDate)
        : null,
      areas: editData?.areas ? parseAreas(editData?.areas) : [],
      ackRequired: !!editData.ackRequired,
      documentContent: editData.documentContent || '',
      useCase: editData.useCase || '',
      isPdf,
      File: null,
      createdBy: user?.id,
      status:
        typeof editData?.status === 'object'
          ? ((editData.status as { statusId?: string })?.statusId ?? '')
          : (editData?.status ?? ''),
    },
    mode: 'all',
    shouldUnregister: false,
  });

  const employementTypes = useMemo(
    () =>
      rawEmploymentTypes.map((item) => ({
        label: item?.name,
        value: item?.tblLookUpId,
      })),
    [rawEmploymentTypes],
  );

  const departmentRoles = useMemo(
    () =>
      rawDepartmentRoles.map((item) => ({
        label: item?.name,
        value: item?.tblLookUpId,
      })),
    [rawDepartmentRoles],
  );

  const dynamicFieldList = useMemo(
    () =>
      rawDynamicFields.map((item) => ({
        category: item?.category,
        dynamicFields: item?.dynamicFields,
      })),
    [rawDynamicFields],
  );

  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        const resultEmploymentTypes: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=6E9CAD64-EFB6-49E7-BE30-A888116D5E09', //49
        );

        setRawEmploymentTypes(resultEmploymentTypes);

        const resultDepartmentRoles: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=7D24BB22-B0D4-4A4B-B772-4D9D60720C70', //50
        );

        setRawDepartmentRoles(resultDepartmentRoles);

        const resultAreas: any = await getData(
          'tenant',
          `/api/Tenant/get-area?TenantID=${user?.tenantId}`,
        );

        setAreas(resultAreas);

        const staffData = {
          search: '',
          sortBy: 'CreatedDate',
          order: 'desc',
          status: null,
          page: 1,
          pageSize: 10,
          tenantId: user?.tenantId,
        };
        const resultDynamicFields: any = await postData(
          'staff',
          `/api/Contract/get-contract-dynamic-field`,
          staffData,
        );

        setRawDynamicFields(resultDynamicFields.contractDynamicFieldResponses);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (isPdf) {
      methods.setValue('documentContent', 'isPDF<text-field/>', {
        shouldValidate: true,
      });
      if (fileName) {
        const dummyFile = new File(['%PDF-1.41 0 obj%%EOF'], 'dummy.pdf', {
          type: 'application/pdf',
        });
        methods.setValue('File', dummyFile, { shouldValidate: true });
      }
    }
  }, [isPdf]);

  const handleNext = async (isDraft = false) => {
    setIsDraftTemplate(isDraft);
    const values = methods.getValues();
    const schema = getSchema(tab, isPdf);
    if (!schema) return;

    const result = await schema.safeParseAsync(values);
    if (result.success) {
      if (isPdf) {
        handleOnSubmit();
      } else {
        handleTemplateSuccess(tab);
      }
    } else {
      handleValidationErrors(result.error.formErrors.fieldErrors);
    }
  };

  const getSchema = (tab: number, isPdf: boolean) => {
    if (tab === 0) return isPdf ? contractDocumentFormSchema : step1Schema;
    if (tab === 1) return step2Schema;
    return null;
  };

  const getDraftSchema = () => {
    if (tab === 0)
      return isPdf ? contractDocumentPDFFormSchema : draftHtmlSchema;
    if (tab === 1) return step2Schema;
    return null;
  };

  const handleTemplateSuccess = (tab: number) => {
    if (tab === 0) {
      setTab(1);
    } else {
      handleOnSubmit();
    }
  };

  const handleOnSubmit = async (isDraft = false) => {
    setIsDraftTemplate(isDraft);
    let values = methods.getValues();
    values['status'] = isDraft
      ? 'afc0f875-d872-4f25-8878-94a461274ed2'
      : 'b58ef812-99f4-4f07-b3bc-0c0eb2eae20b';
    if (isDraft) {
      const schema = getDraftSchema();
      if (!schema) return;

      const result = await schema.safeParseAsync(values);

      if (result.success) {
        handleSubmitLogic(values, isDraft);
      } else {
        handleValidationErrors(result.error.formErrors.fieldErrors);
      }
    } else {
      handleSubmitLogic(values, isDraft);
    }
  };

  const handleValidationErrors = (
    errors: Record<string, string[] | undefined> = {},
  ) => {
    for (const [key, value] of Object.entries(errors)) {
      if (value?.[0]) {
        methods.setError(key as keyof ContractDocumentFormValues, {
          message: value[0],
        });
      }
    }
  };

  const decodeHtmlEntities = (str: string) => {
    let html = inlineQuillStyles(str);
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
  };

  const handleSubmitLogic = async (
    data: ContractDocumentFormValues,
    isDraft: boolean,
  ) => {
    try {
      setIsLoadingForm(true);

      const obj = buildContractObject(data);

      if (isPdf) {
        await handlePdfSubmission(obj, isDraft);
      } else {
        await handleHtmlSubmission(obj, isDraft);
      }
    } catch (err) {
      setIsLoadingForm(false);
      console.error('Contract creation failed:', err);
      toast.error('Error creating contract. Please try again.');
    }
  };

  const buildContractObject = (data: ContractDocumentFormValues) => {
    let obj: any = {};
    obj = {
      ...data,
      useCase: Number(data.useCase),
      areas: selectedLocationArea, //data.areas?.length ? data.areas.join(',') : '',
      tags:
        data.tags.length > 0
          ? data.tags.map((value) => `${value.tag}-${value.color}`).join(',')
          : '',
      documentContent: isPdf ? null : decodeHtmlEntities(data.documentContent),
      isDocument: false,
      tblTenantId: user?.tenantId,
    };
    if (editData.id || pdfResult.contractId) {
      obj['id'] = editData.id || pdfResult.contractId;
    }
    return obj;
  };

  const handlePdfSubmission = async (obj: any, isDraft: boolean) => {
    const formDataInput = buildPdfFormData(obj);

    if (editData.id || pdfResult.contractId) {
      obj.areas = JSON.stringify(selectedLocationArea || '');
      const result: any = await postData(
        'staff',
        `/api/Contract/update-contract-pdf`,
        obj,
      );
      handlePdfResult(result, false, isDraft);
    } else {
      const result: any = await postDataWithFormDataStaff(
        'staff',
        '/api/Contract/create-contract-pdf',
        formDataInput,
        {
          'Content-Type': 'multipart/formdata',
        },
      );

      handlePdfResult(result, true, isDraft);
    }
  };

  const buildPdfFormData = (obj: any) => {
    const formData = new FormData();

    const effectiveFromDate =
      obj.effectiveFromDate && obj.effectiveFromDate !== ''
        ? dayjs(obj.effectiveFromDate)
            .hour(12)
            .minute(0)
            .second(0)
            .toISOString()
        : '';

    const fields: Record<string, any> = {
      templateName: obj.templateName,
      description: obj.description,
      employmentTypes: obj.employmentTypes,
      departmentRoles: obj.departmentRoles,
      tags: obj.tags,
      effectiveFromDate,
      areas: JSON.stringify(selectedLocationArea || ''),
      ackRequired: obj.ackRequired,
      useCase: obj.useCase,
      isPdf: obj.isPdf,
      documentContent: obj.documentContent,
      isDocument: obj.isDocument,
      tblTenantId: obj.tblTenantId,
      createdBy: obj.createdBy,
      status: obj.status,
    };

    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    }

    if (pdfFile) {
      formData.append('File', pdfFile);
    }

    if (editData.id || pdfResult.contractId) {
      formData.append('id', editData.id || pdfResult.contractId);
    }

    return formData;
  };

  const handlePdfResult = (
    result: any,
    isCreate: boolean,
    isDraft: boolean,
  ) => {
    setFormStatus(result.id ? 'Update' : 'Create');
    setPdfResult(result.id);
    setIsLoadingForm(false);
    setTab(1);
    if (isCreate) {
      setFileName(pdfFileName);
    }
    toast.success(
      `Contract Template ${isCreate ? 'create' : 'update'} successfully!`,
    );
  };

  const handleHtmlSubmission = async (obj: any, isDraft = false) => {
    let isCreate = !htmlContractId && !editData?.id;
    if (!isCreate) {
      obj.id = htmlContractId || editData.id;
    }
    const result: any = await postData(
      'staff',
      `/api/Contract/create-contract`,
      obj,
    );
    setHtmlContractId(result.id);
    setIsLoadingForm(false);
    toast.success(
      `Contract Template ${isCreate ? 'create' : 'update'} successfully!`,
    );
    if (tab === 0) {
      if (isDraft) {
        setFormStatus('Update');
      }
      setTab(1);
    } else if (isRedirect) {
      navigate('/app/contract-template-list');
    } else {
      handleCloseDrawer();
      isResetFilter();
    }
  };

  const handleDocusealFields = async (data: any) => {
    let fieldsObj = { fields: data.fields, submitters: data.submitters };
    console.log(fieldsObj);
    console.log(JSON.stringify(fieldsObj));
    let obj = {
      tblContractId: pdfResult.contractId,
      docuSealTempId: pdfResult.docusealPDFTemplateId,
      objvalue: JSON.stringify(fieldsObj),
      createdBy: user?.id,
    };
    setDocusealFieldsData(obj);
  };

  const handleSaveDocusealFields = async (isDraft = false) => {
    setIsLoadingForm(true);
    let obj = { ...docusealFieldsData };
    if (editData?.tblContractDocuSealFieldId) {
      obj['id'] = editData?.tblContractDocuSealFieldId;
    }
    obj['status'] = isDraft
      ? 'afc0f875-d872-4f25-8878-94a461274ed2'
      : 'b58ef812-99f4-4f07-b3bc-0c0eb2eae20b';

    try {
      await postData(
        'staff',
        `/api/Contract/save-pdf-contract-docuseal-field`,
        obj,
      );

      toast.success(
        `Contract Template ${editData.id ? 'update' : 'create'} successfully!`,
      );

      if (isRedirect) {
        navigate('/app/contract-template-list');
      } else {
        handleCloseDrawer();
        isResetFilter();
      }
    } catch (err) {
      console.error('Contract creation failed:', err);
      toast.error('Error creating contract. Please try again.');
    } finally {
      setIsLoadingForm(false);
    }
  };

  const tab0Actions = () => [
    {
      label: 'Cancel',
      variant: 'dark' as const,
      onClick: () => {
        handleCloseDrawer();
      },
      type: 'button' as const,
      disabled: isLoadingForm,
    },
    {
      label: 'Save as Draft',
      onClick: () => {
        handleOnSubmit(true);
      },
      variant: 'primary' as const,
      type: 'submit' as const,
      disabled: isLoadingForm,
    },
    {
      label: isPdf ? `${formStatus} Template` : 'Next',
      onClick: () => {
        handleNext(false);
      },
      variant: 'primary' as const,
      type: 'button' as const,
      disabled: isLoadingForm,
    },
  ];

  const tab1Actions = () => [
    {
      label: 'Back',
      variant: 'dark' as const,
      onClick: () => {
        setTab(0);
      },
      type: 'button' as const,
      disabled: isLoadingForm,
    },
    {
      label: isDraftTemplate ? 'Save as Draft' : `${formStatus} Template`,
      onClick: () => {
        if (isPdf) {
          handleSaveDocusealFields(isDraftTemplate);
        } else if (isDraftTemplate) {
          handleOnSubmit(isDraftTemplate);
        } else {
          handleNext(isDraftTemplate);
        }
      },
      variant: 'primary' as const,
      type: 'submit' as const,
      disabled: isLoadingForm,
    },
  ];

  const renderActions = () => (tab === 0 ? tab0Actions() : tab1Actions());

  const handleCloseDrawer = () => {
    menuState.resetDocument();
  };

  const handleFile = (file: any) => {
    const reader = new FileReader();
    reader.onload = () => {
      setPdfFileName(file[0].name);
      setPdfFile(file[0]);
    };
    reader.readAsDataURL(file[0]);
  };

  const handleLocationArea = (list: any) => {
    setSelectedLocationArea(list);
  };

  useEffect(() => {
    const el = document.querySelector('.side-popup-body');
    if (el instanceof HTMLElement) {
      el.scrollTop = 0;
    }
  }, [tab]);

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit((data) =>
          handleSubmitLogic(data, false),
        )}
      >
        <PrimaryOffCanvas
          title={`${formStatus} Contract Template`}
          width={tab === 0 ? '717px' : '1100px'}
          side="right"
          open={menuState.document.scratch || menuState.document.existing}
          onClose={handleCloseDrawer}
          actions={renderActions()}
          showFooter={!isLoading}
          isBackground={tab === 0}
        >
          {isLoading ? (
            <CircularProgress className={classes.circularProgress} />
          ) : (
            <>
              {tab === 0 && (
                <ContractDocumentForm
                  employementTypes={employementTypes}
                  departmentRoles={departmentRoles}
                  selectedEmploymentTypesList={selectedEmploymentTypes}
                  setSelectedEmploymentTypesList={(list) =>
                    setSelectedEmploymentTypes(list)
                  }
                  selectedDepartmentRolesList={selectedDepartmentRoles}
                  setSelectedDepartmentRolesList={(list) =>
                    setSelectedDepartmentRoles(list)
                  }
                  areas={areas}
                  isPdf={isPdf}
                  fileName={fileName}
                  handleFile={handleFile}
                  handleLocationArea={handleLocationArea}
                />
              )}
              {tab === 1 &&
                (isPdf ? (
                  <DocusealFormBuilder
                    token={pdfResult.docusealPDFTemplateIdJwtToken}
                    handleGetDocusealFields={handleDocusealFields}
                    handleDocusealFields={handleDocusealFields}
                  />
                ) : (
                  <ContractDocumentField dynamicFieldList={dynamicFieldList} />
                ))}
            </>
          )}
        </PrimaryOffCanvas>
      </form>
    </FormProvider>
  );
};

export default ContractDocumentFromScratch;
