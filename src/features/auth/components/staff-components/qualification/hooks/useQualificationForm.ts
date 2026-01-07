import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-toastify';
import { getData, postDataWithFormData } from '@/services/apiservices';
import { getStaffAI } from '@/lib/auth';

import {
  buildFormPayload,
  getAdditionalFieldDefaults,
} from '@/features/staff/utils/qualfication-additional-fields';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { useStaff } from '../../reuseablestores';
import { QualificationDetails, QualificationOption } from '../types/qualification.type';
import { createQualificationSchema, QualificationFormData } from '../schemas/qualificationValidation';
import { useGetTenantQualificationList } from '../api/get-tenant-qualification';

export const useQualificationForm = (onSuccess: () => void) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [qualificationDetails, setQualificationDetails] =
    useState<QualificationDetails | null>(null);

  let staff: any = getStaffAI();

  const { staffDetails } = useStaff();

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
  const qualificationSchema = useMemo(
    () => createQualificationSchema(qualificationDetails),
    [qualificationDetails],
  );

  const form = useForm<QualificationFormData>({
    resolver: zodResolver(qualificationSchema),
    defaultValues: {
      qualification: '',
      issueDate: '',
      expiryDate: '',
      registeredNumber: '',
      note: '',
      uploadedFiles: [],
    },
  });

  const { watch, reset, setValue } = form;
  const qualificationValue = watch('qualification');
  const uploadedFiles = watch('uploadedFiles');

  const queryParams = { staffId: staff?.staffId || staffDetails?.tblStaffId };

  const {
    data,
    isLoading: listLoading, 
  } = useGetTenantQualificationList({
    queryParams,
    queryConfig: {
      onError: () => toast.error('Something went wrong'),
    } as any,
  });

  // Fetch qualification details when selection changes
  useEffect(() => {
    if (!qualificationValue) return;

    const fetchDetails = async () => {
      try {
        setIsLoading(true);
        const response: any = await getData(
          'staff',
          `/get-qualification-details?qualificationId=${qualificationValue}`,
        );

        if (response) {
          setQualificationDetails(response);
          const additionalFieldDefaults = getAdditionalFieldDefaults(
            response.data?.additionalFields,
          );

          reset({
            qualification: qualificationValue,
            issueDate: '',
            expiryDate: '',
            uploadedFiles: [],
            ...additionalFieldDefaults,
          });
        }
      } catch (error) {
        console.error('Failed to fetch qualification details', error);
        toast.error('Failed to fetch qualification details');
        throw error;
      }
      finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [qualificationValue, reset]);

  // Derive qualification options directly from data
  const qualificationOptions: QualificationOption[] = useMemo(() => {
    if (!data || !Array.isArray(data)) return [];
    return data.map((item: any) => ({
      label: item.qualificationName,
      value: item.tblQualificationId,
    }));
  }, [data]);

  const handleFileUpload = (files: any[]) => {
    setValue('uploadedFiles', files, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleRemoveFile = (index: number) => {
    const currentFiles = uploadedFiles || [];
    const updatedFiles = currentFiles.filter(
      (_: any, i: number) => i !== index,
    );
    setValue('uploadedFiles', updatedFiles, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const onSubmit = async (formData: QualificationFormData) => {
    try {
      setIsSubmitting(true);
      const payload = buildFormPayload(
        formData,
        qualificationDetails?.qualificationName || '',
        String(staff?.staffId),
        String(staff?.id),
        `${staff?.firstName} ${staff?.lastName}`,
      );

      const response = await postDataWithFormData(
        'staff',
        '/add-update-staff-qualification-details',
        payload,
        { 'Content-Type': 'multipart/form-data' },
      );
      if (response === '00000000-0000-0000-0000-000000000000') {
        toast.error('Qualification already exists');
        setIsSubmitting(false);
        return;
      }
      setRefetchData();
      toast.success('Qualification added successfully');
      onSuccess();
      setIsSubmitting(false);
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error('Failed to add qualification');
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    reset();
    setQualificationDetails(null);
  };

  return {
    form,
    isLoading,
    listLoading,
    qualificationDetails,
    qualificationOptions,
    uploadedFiles,
    handleFileUpload,
    handleRemoveFile,
    onSubmit,
    resetForm,
    isSubmitting,
  };
};
