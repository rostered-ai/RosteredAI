import { useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import {
  getData,
  newPostData,
  postData,
  postDataWithFormDataStaff,
} from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import { Area } from '@/features/staff/leave/myleave/components/review-hours-table';
import DocumentCreate from './documentCreate/DocumentCreate';
import { DocumentPanelProps } from '../types';
import {
  DocumentFormPanelValues,
  documentPanelSchema,
} from './documentCreate/validation';
import { zodResolver } from '@hookform/resolvers/zod';
import DocusealBuilderLayout from '@/components/docuseal/DocusealBuilderLayout';

const DocumentPanel = ({
  menuState,
  editFlow,
  editData,
  loadContracts,
}: DocumentPanelProps) => {
  const user = getUserAI();
  const [fileName, setFileName] = useState(editData?.fileName || null);
  const [pdfFileName, setPdfFileName] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [areas, setAreas] = useState<Area[]>([]);
  const [pdfResult, setPdfResult] = useState<any>({});
  const [isDraftTemplate, setIsDraftTemplate] = useState(false);
  const [tab, setTab] = useState(0);
  const [, setIsUseCaseOpen] = useState(false);
  const [selectedLocationArea, setSelectedLocationArea] = useState<string[]>(
    [],
  );
  const [docusealFieldsData, setDocusealFieldsData] = useState<any>({});

  const parseAreas = (value: any): string[] => {
    const areaIds = value.flatMap((loc: any) =>
      loc.areaList.map((a: any) => a.areaId),
    );
    return areaIds;
  };

  useEffect(() => {
    if (Array.isArray(editData?.areas)) {
      const result = editData.areas.flatMap((loc: any) =>
        loc.areaList.map((area: any) => `${loc.locationId} > ${area.areaId}`),
      );
      setSelectedLocationArea(result);
    }
  }, [editData]);

  const methods = useForm<DocumentFormPanelValues>({
    resolver: zodResolver(
      documentPanelSchema(editFlow || pdfResult.contractId),
    ),
    defaultValues: {
      isPdf: true,
      File: null,
      areas: editData?.areas ? parseAreas(editData?.areas) : [],
      documentName: editData ? editData.templateName : '',
      CreatedBy: user?.id || '',
      TblTenantId: user?.tenantId || '',
      IsDocument: true,
      status:
        typeof editData?.status === 'object'
          ? ((editData.status as { statusId?: string })?.statusId ?? '')
          : (editData?.status ?? ''),
    },
    mode: 'all',
    shouldUnregister: false,
  });

  useEffect(() => {
    fetchAreas();
  }, []);

  const fetchAreas = async () => {
    try {
      setIsLoading(true);
      const responseArea: any = await getData(
        'tenant',
        `/api/Tenant/get-area?TenantID=${user?.tenantId}`,
      );
      setAreas(responseArea);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      console.error('Error fetching areas:', error);
    }
  };

  const buildPdfFormData = (obj: DocumentFormPanelValues, isDraft: boolean) => {
    const formData = new FormData();
    formData.append('File', obj.File ?? '');
    formData.append('DocumentName', obj.documentName ?? '');
    formData.append('IsDocument', String(obj.IsDocument ?? ''));
    formData.append('IsPDF', String(obj.isPdf ?? ''));
    formData.append('CreatedBy', obj.CreatedBy ?? '');
    formData.append('TblTenantId', obj.TblTenantId ?? '');
    formData.append(
      'Status',
      isDraft
        ? 'afc0f875-d872-4f25-8878-94a461274ed2'
        : 'b58ef812-99f4-4f07-b3bc-0c0eb2eae20b',
    );
    formData.append(
      'AreaWithLocation',
      JSON.stringify(selectedLocationArea || []),
    );
    return formData;
  };

  const handleCallFirstStep = async (
    data: DocumentFormPanelValues,
    isDraft: boolean,
  ) => {
    const formDataInput = buildPdfFormData(data, isDraft);
    try {
      const responseDocument: any = await postDataWithFormDataStaff(
        'staff',
        `/add-contract-document`,
        formDataInput,
        {
          'Content-Type': 'multipart/formdata',
        },
      );
      if (responseDocument.id.success) {
        setFileName(pdfFileName);
        setPdfResult(responseDocument.id);
        toast.success(`Document create successfully!`);
      } else {
        toast.error(responseDocument?.id?.message);
      }
      return responseDocument;
    } catch (error) {
      console.error('Error creating document:', error);
      toast.error('Failed to create document');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleCallupdateApi = async (
    data: DocumentFormPanelValues,
    isDraft: boolean,
  ) => {
    const newData = {
      contractId: editData?.id || pdfResult.contractId,
      documentName: data.documentName,
      areaWithLocation: JSON.stringify(selectedLocationArea || ''),
      isDocument: data.IsDocument,
      isPDF: data.isPdf,
      createdBy: data.CreatedBy,
      tblTenantId: data.TblTenantId,
      status: isDraft
        ? 'afc0f875-d872-4f25-8878-94a461274ed2'
        : 'b58ef812-99f4-4f07-b3bc-0c0eb2eae20b',
    };
    try {
      const responseDocument: any = await newPostData(
        'staff',
        `/update-contract-document`,
        newData,
      );
      if (responseDocument?.data?.data?.id?.success) {
        setPdfResult(responseDocument?.data?.data?.id);
        toast.success(`Document update successfully!`);
      } else {
        toast.error(responseDocument?.id?.message);
      }
      return responseDocument;
    } catch (error) {
      console.error('Error creating document:', error);
      toast.error('Failed to create document');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = async (isDraft: boolean = false) => {
    setIsDraftTemplate(isDraft);
    const schema = documentPanelSchema(editFlow || pdfResult.contractId);
    const values = methods.getValues();
    const result = await schema.safeParseAsync(values);
    console.log(result);

    if (!result.success) {
      handleValidationErrors(result.error.formErrors.fieldErrors);
      return;
    }

    setIsLoading(true);

    try {
      let res;

      if (editFlow || pdfResult.contractId) {
        // Handle update flow
        res = await handleCallupdateApi(result.data, isDraft);
        if (res?.data?.data?.id?.success) {
          handleSuccess(tab);
        }
      } else {
        // Handle create flow
        res = await handleCallFirstStep(result.data, isDraft);
        if (res?.id?.success) {
          handleSuccess(tab);
        }
      }

      console.log(res);
    } catch (error) {
      console.error('Error during handleNext:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: DocumentFormPanelValues) => {
    console.log('Form Submitted Data:', data);
  };

  const handleBack = () => {
    if (tab > 0) {
      setTab(tab - 1);
    }
  };

  const handleSaveDocusealFields = async (isDraft: boolean = false) => {
    setIsLoading(true);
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

      toast.success(`Document update successfully!`);

      menuState.resetDocument();
      loadContracts?.();
    } catch (err) {
      console.error('Contract creation failed:', err);
      toast.error('Error creating contract. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderActions = () => {
    return tab === 0
      ? [
          {
            label: 'Cancel',
            variant: 'dark' as const,
            onClick: handleCloseDrawer,
            type: 'button' as const,
            disabled: isLoading,
          },
          {
            label: 'Save as Draft',
            onClick: () => handleNext(true),
            variant: 'primary' as const,
            type: 'submit' as const,
            disabled: isLoading,
          },
          {
            label:
              editFlow || pdfResult.contractId
                ? 'Update Document'
                : 'Start Setup Document',
            onClick: () => handleNext(false),
            variant: 'primary' as const,
            type: 'submit' as const,
            disabled: isLoading,
          },
        ]
      : [
          {
            label: 'Back',
            variant: 'dark' as const,
            onClick: handleBack,
            type: 'button' as const,
            disabled: isLoading,
          },
          {
            label: 'Update Document',
            onClick: () => handleSaveDocusealFields(isDraftTemplate),
            variant: 'primary' as const,
            type: 'submit' as const,
            disabled: isLoading,
          },
        ];
  };

  const handleSuccess = (tab: number) => {
    const toggleUseCase = () => setIsUseCaseOpen((prev) => !prev);

    if (tab === 0) {
      setTab(1);
    } else {
      toggleUseCase();
    }
  };

  const handleValidationErrors = (
    errors: Record<string, string[] | undefined> = {},
  ) => {
    for (const [key, value] of Object.entries(errors)) {
      if (value?.[0]) {
        methods.setError(key as keyof DocumentFormPanelValues, {
          message: value[0],
        });
      }
    }
  };

  const handleCloseDrawer = () => {
    menuState.resetDocument();
  };

  const handleFile = (file: any) => {
    const reader = new FileReader();
    reader.onload = () => {
      setPdfFileName(file[0].name);
    };
    reader.readAsDataURL(file[0]);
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

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <PrimaryOffCanvas
          title={`${editFlow || pdfResult.contractId ? 'Update' : 'Create'} Document`}
          width={tab === 0 ? '717px' : '1100px'}
          side="right"
          open={menuState.document.documentPanel}
          onClose={handleCloseDrawer}
          actions={renderActions()}
        >
          {tab === 0 && (
            <DocumentCreate
              loading={isLoading}
              areas={areas}
              handleFile={handleFile}
              setHierarchicalAreas={setSelectedLocationArea}
              editData={editData}
              editFlow={editFlow}
              fileName={fileName}
            />
          )}
          {tab === 1 && (
            <div className="docuseal-form-builder h-full">
              <DocusealBuilderLayout
                token={pdfResult?.docusealPDFTemplateIdJwtToken || ''}
                onLoad={handleDocusealFields}
                onChange={handleDocusealFields}
              />
            </div>
          )}
        </PrimaryOffCanvas>
      </form>
    </FormProvider>
  );
};

export default DocumentPanel;
