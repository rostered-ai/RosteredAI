import dayjs, { Dayjs } from 'dayjs';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import ApprovedIcon from '@/assets/approve-leave.svg';
import markJohn from '@/assets/markJohn.png';
import PendingIcon from '@/assets/pending-leave.svg';
import DeclinedIcon from '@/assets/unavailability-request-icons/declineRequest.svg';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { getStaffAI, getUserAI } from '@/lib/auth';

import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import {
  convertToShortTime,
  normalizeToFullTime,
} from '../utils/validateLeaveForm';
import { useAddUnavailability } from '@/features/auth/components/time-attendance/unavailability-request/api/add-new-unavailability';
import { calculateUsedHours } from '../components/calculateUsedHours';
import UnavailabilityRequestForm, {
  FormFields,
  UnavailabilityRequestFormPanelHandle,
} from '../components/unavailability-request-from';
import UnavailabilitySummary from '../components/unavailability-summary';
import UserInfoHeader from '@/features/auth/components/time-attendance/unavailability-request/components/UserInfoHeader';
import { validateUnavailabilityField } from '../utils/validateUnavailabilityForm';
import { formatDate } from '@/utils/format';
import { FileItem } from '@/types/unavailability-request-types';

interface EditUnavailabilityRequestFormProps {
  open: boolean;
  onClose: () => void;
  onCloseSubmitted: () => void;
  data: any;
}

export const EditUnavailability: React.FC<
  EditUnavailabilityRequestFormProps
> = ({ open, onClose, onCloseSubmitted, data }) => {
  const [tab, setTab] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [removeAttachments, setRemoveAttachments] = useState<any[]>([]);
  const formRef = useRef<UnavailabilityRequestFormPanelHandle>(null);
  const today = dayjs().format('YYYY-MM-DD');
  const currentDay = dayjs().format('ddd'); // 'Sun', 'Mon', etc.

  const convertAttachmentsToFiles = (attachments: FileItem[]): any[] => {
    if (!attachments || attachments.length === 0) return [];

    return attachments.map((item) => {
      const extension = item.fileName.split('.').pop() || '';
      return {
        id: item.id,
        url: item.blobUrl,
        name: item.fileName,
        size: item.fileSize || null,
        type: extension,
        isRemote: true,
      };
    });
  };

  const getInitialFormData = (): FormFields => {
    return {
      tblStaffId: data?.staffId || '',
      startDate: data?.startDate
        ? dayjs(data?.startDate).format('YYYY-MM-DD')
        : today,
      endDate: data?.endDate
        ? dayjs(data?.endDate).format('YYYY-MM-DD')
        : today,
      partDayStart: convertToShortTime(data?.startTime) || '09:00',
      partDayEnd: convertToShortTime(data?.endTime) || '17:00',

      durationType: data?.isFullDay ? 'full_day' : 'part_day',
      leaveType: data?.leaveType || '',
      reason: data?.reason || '',
      attachment: data?.attachmentPath || '',
      imageFile: data?.imageFile || '',
      staffDailyHours: data?.staffDailyHours ?? 12,
      uploadedFiles: convertAttachmentsToFiles(data?.files) || [],
      repeatType: data?.isRepeatsWeekly ? 'weekly' : 'no_repeat',
      repeatDays: data?.repeatDays || [currentDay],
      isOngoing: data?.isOngoing ?? false,
    };
  };

  const [formData, setFormData] = useState<FormFields>(getInitialFormData());
  const [defaultFormData, setDefaultFormData] =
    useState<FormFields>(getInitialFormData());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [requestHours, setRequestHours] = useState<any>();
  const employee = getStaffAI();
  const { setRefetchData } = useRefetchData();
  useEffect(() => {
    if (data) {
      let obj = {
        selectedStaff: data.selectedStaff || {},
        startDate: data.startDate
          ? dayjs(data.startDate).format('YYYY-MM-DD')
          : today,
        endDate: data.endDate
          ? dayjs(data.endDate).format('YYYY-MM-DD')
          : today,
        partDayStart: convertToShortTime(data?.startTime) || '09:00',
        partDayEnd: convertToShortTime(data?.endTime) || '17:00',
        durationType: data.isFullDay ? 'full_day' : 'part_day',
        leaveType: data.leaveType || '',
        reason: data.reason || '',
        attachment: data.attachment || '',
        imageFile: data.imageFile || '',
        staffDailyHours: data.staffDailyHours ?? 12,
        uploadedFiles: convertAttachmentsToFiles(data?.files) || [],
        repeatType: data.isRepeatsWeekly ? 'weekly' : 'no_repeat',
        repeatDays: data.repeatDays || [currentDay],
        isOngoing: data.isOngoing ?? false,
      };
      setFormData((prev) => ({
        ...prev,
        obj,
      }));
      setDefaultFormData((prev) => ({
        ...prev,
        obj,
      }));
    }
  }, [data]);

  useEffect(() => {
    const {
      startDate,
      endDate,
      durationType,
      partDayStart,
      partDayEnd,
      staffDailyHours,
    } = formData;

    const mergeDateWithTime = (
      date: string | Dayjs,
      time: string | Dayjs,
    ): string => {
      const base = dayjs(date);
      const timeObj = typeof time === 'string' ? dayjs(time, 'HH:mm') : time;

      return base
        .set('hour', timeObj.hour())
        .set('minute', timeObj.minute())
        .format('YYYY-MM-DDTHH:mm');
    };

    const formattedStartDate = dayjs(startDate).format('YYYY-MM-DD');
    const formattedEndDate = dayjs(endDate).format('YYYY-MM-DD');

    const formattedPartDayStart =
      partDayStart && startDate
        ? mergeDateWithTime(startDate, partDayStart)
        : undefined;

    const formattedPartDayEnd =
      partDayEnd && startDate
        ? mergeDateWithTime(startDate, partDayEnd)
        : undefined;

    const result = calculateUsedHours({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      durationType,
      partDayStart: formattedPartDayStart,
      partDayEnd: formattedPartDayEnd,
      staffDailyHours,
    });

    setRequestHours(result);
  }, [formData]);

  const { mutate: submitLeave, isPending } = useAddUnavailability({
    mutationConfig: {
      onSuccess: (data) => {
        if (data == '-1') {
          toast.error(
            'You have already submitted an unavailability request for this date.',
          );

          return;
        }
        if (data == '-2') {
          toast.error(
            'You have already submitted an unavailability request for this date.',
          );

          return;
        }
        if (data == '-3') {
          toast.error(
            'You have already submitted an unavailability request for this date.',
          );

          return;
        }
        toast.success(
          'The unavailability request has been updated  successfully',
        );
        setRefetchData();
        onCloseSubmitted();
        handleClose();
      },
      onError: () => {
        toast.error('Failed to update unavailability request');
      },
    },
  });

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      const error = validateUnavailabilityField(field, value, updated);
      const {
        startDate,
        endDate,
        durationType,
        partDayStart,
        partDayEnd,
        staffDailyHours,
      } = updated;

      const result = calculateUsedHours({
        startDate: startDate ? dayjs(startDate).format('YYYY-MM-DD') : '',
        endDate: endDate ? dayjs(endDate).format('YYYY-MM-DD') : '',
        durationType,
        partDayStart: partDayStart
          ? dayjs(partDayStart).format('HH:mm')
          : undefined,
        partDayEnd: partDayEnd ? dayjs(partDayEnd).format('HH:mm') : undefined,
        staffDailyHours,
      });
      setRequestHours(result);
      setErrors((prevErrors) => ({
        ...prevErrors,
        [field]: error || '',
      }));
      return updated;
    });
  };

  const handleFileChange = (newFiles: File[]) => {
    setFormData((prev) => {
      const existingFiles = prev.uploadedFiles || [];

      // Filter out duplicates
      const uniqueNewFiles = newFiles.filter(
        (newFile) =>
          !existingFiles.some(
            (existingFile) =>
              existingFile.name === newFile.name &&
              existingFile.size === newFile.size &&
              existingFile.lastModified === newFile.lastModified,
          ),
      );

      const combinedFiles = [...existingFiles, ...uniqueNewFiles];

      // Read the first new file to show a preview (optional)
      if (uniqueNewFiles.length > 0) {
        const reader = new FileReader();
        reader.onload = () => {
          setFormData((p) => ({
            ...p,
            uploadedFiles: combinedFiles,
            attachment: reader.result as string,
          }));
        };
        reader.readAsDataURL(uniqueNewFiles[0]);
      } else {
        // No new files to preview
        return {
          ...prev,
          uploadedFiles: combinedFiles,
        };
      }

      return {
        ...prev,
        uploadedFiles: combinedFiles,
      };
    });
  };

  const handleRemoveFile = (index: number, file: any) => {
    const id = file?.id;

    if (id) {
      setRemoveAttachments((prev) => [...prev, id]);
    }
    setFormData((prev) => {
      const updatedFiles = [...(prev.uploadedFiles || [])];
      const removed = updatedFiles[index];
      updatedFiles.splice(index, 1);

      // Only use URL.createObjectURL if it's a real File
      const firstLocalFile = updatedFiles.find((f) => f instanceof File);

      return {
        ...prev,
        uploadedFiles: updatedFiles,
        attachment: firstLocalFile ? URL.createObjectURL(firstLocalFile) : '',
      };
    });
  };

  const handleClose = () => {
    // if (tab === 1) {
    //   return;
    // }
    setFormData(defaultFormData);
    setTab(0);
    // setFormData(initData as FormFields);
    setErrors({});
    onClose();
  };

  const handleCloseOutside = () => {
    handleClose();

    // if (!isClickInside && !isCancelButton) {
    //   // Allow close only if NOT on tab 2
    //   if (tab !== 2) {
    //     handleClose();
    //   }
    // }
  };

  const handleSubmit = async () => {
    try {
      const existingURLs =
        formData.uploadedFiles
          ?.filter((file: any) => file.isRemote)
          ?.map((file: any) => file.url) || [];

      const newUploads =
        formData.uploadedFiles?.filter((file: any) => !file.isRemote) || [];

      const finalPayload = new FormData();

      finalPayload.append(
        'TblStaffUnavailabilityId',
        data.staffUnavailabilityId,
      );
      finalPayload.append('TblTenantId', String(employee?.tenantId ?? ''));
      finalPayload.append('TblStaffId', String(employee?.staffId ?? ''));
      finalPayload.append(
        'StartDate',
        dayjs(formData.startDate).hour(12).minute(0).second(0).toISOString(),
      );
      finalPayload.append(
        'EndDate',
        formData.isOngoing
          ? dayjs(formData.startDate).hour(12).minute(0).second(0).toISOString()
          : dayjs(formData.endDate).hour(12).minute(0).second(0).toISOString(),
      );
      +finalPayload.append(
        'IsFullDay',
        String(formData.durationType === 'full_day'),
      );
      finalPayload.append(
        'IsRepeatsWeekly',
        String(formData.repeatType === 'weekly'),
      );

      // For part-day, include start and end times
      if (formData.durationType === 'part_day') {
        const start = normalizeToFullTime(
          dayjs.isDayjs(formData.partDayStart)
            ? formData.partDayStart.format('HH:mm')
            : formData.partDayStart,
        );

        const end = normalizeToFullTime(
          dayjs.isDayjs(formData.partDayEnd)
            ? formData.partDayEnd.format('HH:mm')
            : formData.partDayEnd,
        );

        if (start) finalPayload.append('StartTime', start);
        if (end) finalPayload.append('EndTime', end);
      }

      // Reason is optional, so ensure it's not undefined before appending
      if (formData.reason) {
        finalPayload.append('Reason', formData.reason);
      } else {
        finalPayload.append('Reason', '');
      }

      // RepeatDays should be a comma-separated string only if it exists
      if (
        formData.repeatType === 'weekly' &&
        Array.isArray(formData.repeatDays)
      ) {
        finalPayload.append('RepeatDays', formData.repeatDays.join(','));
      } else {
        finalPayload.append('RepeatDays', '');
      }

      if (formData.repeatType === 'weekly') {
        finalPayload.append('isOngoing', String(formData.isOngoing));
      } else {
        finalPayload.append('isOngoing', String(false));
      }
      finalPayload.append('Status', data.status);
      finalPayload.append('CreatedBy', data.createdBy);
      finalPayload.append('modifiedBy', String(employee?.id ?? ''));

      finalPayload.append('IsDeleted', data.isDeleted);

      if (existingURLs.length > 0) {
        const combinedUrls = existingURLs.join(',');
        finalPayload.append('attachmentPath', combinedUrls);
      }

      newUploads.forEach((file: File) => {
        finalPayload.append('attachments', file);
      });

      if (removeAttachments.length > 0) {
        finalPayload.append('RemovedAttachment', removeAttachments.join(','));
      }

      submitLeave({ data: finalPayload });
    } catch (err) {
      console.error('Error submitting leave request:', err);
      toast.error('An unexpected error occurred');
    }
  };

  const handleTabChange = (newTab: number) => {
    setTransitioning(true);
    setTimeout(() => {
      setTab(newTab);
      setTransitioning(false);
    }, 300);
  };

  const renderContent = () => {
    const content =
      tab === 0 ? (
        <UnavailabilityRequestForm
          ref={formRef}
          formData={formData}
          handleRemoveProfilePic={handleRemoveFile}
          handleButtonClick={handleFileChange}
          onChange={handleChange}
          onSubmit={() => setTab(1)}
          submitting={submitting}
          errors={errors}
          isEditMode={true}
        />
      ) : (
        <UnavailabilitySummary formData={formData} />
      );

    return (
      <div
        className={`transition-wrapper ${
          transitioning ? 'fade-exit-active' : 'fade-enter-active'
        }`}
      >
        {content}
      </div>
    );
  };

  const renderActions = () => {
    if (tab === 0) {
      return [
        {
          label: 'Cancel',
          onClick: handleClose,
          variant: 'dark' as const,
        },
        {
          label: isPending ? 'Updating...' : 'Update',
          onClick: () => {
            const result = formRef.current?.validateAndGetData();
            if (!result?.valid) {
              const firstError =
                (Object.values(result?.errors || {})[0] as string) ||
                'Please fix the errors above.';
              // toast.error(firstError);
              return;
            }
            setErrors({}); // Clear if valid

            // handleTabChange(1);
            handleSubmit();
          },
          variant: 'primary' as const,
          disabled: isPending,
        },
      ];
    }

    return [
      // {
      //   label: 'Cancel Leave',
      //   onClick: () => setShowCancelConfirm(true),
      //   variant: 'danger' as const,
      // },

      {
        label: 'Back',
        onClick: () => handleTabChange(0),
        variant: 'dark' as const,
      },
      {
        // label: submitting ? 'Requesting...' : 'Request Unavailability',
        label: submitting ? 'Updating...' : 'Update',
        onClick: handleSubmit,
        variant: 'primary' as const,
        disabled: submitting,
      },
    ];
  };

  return (
    <PrimaryOffCanvas
      open={open}
      onClose={handleCloseOutside}
      title="Edit Unavailability Request"
      width="lg"
      side="right"
      actions={renderActions()}
      bottomModal={{
        open: showCancelConfirm,
        onClose: () => setShowCancelConfirm(false),
        title: 'Cancel Unavailability Request?',
        children: (
          <p className="text-center font-dm text-3xl font-semibold text-gray-900">
            Are you sure you want to cancel this unavailability request? All
            progress will be lost.
          </p>
        ),
        actions: [
          {
            label: 'No',
            variant: 'dark',
            onClick: () => setShowCancelConfirm(false),
          },
          {
            label: 'Yes, Cancel',
            variant: 'danger',
            onClick: () => {
              setShowCancelConfirm(false);
              handleClose();
            },
          },
        ],
      }}
    >
      <div className={`form-container flex h-full flex-col  bg-[#F4FCFF] `}>
        <div className="rounded-lg bg-white  p-4 font-dm -mt-6 -mx-5 mb-4 ">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="attendance-popup-user-img">
                <img src={markJohn} alt="User" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center space-x-2">
                  <h3 className=" font-dm text-base font-semibold">
                    {data?.firstName} {data?.lastName}
                  </h3>
                </div>
                {data?.status.toLowerCase() === 'pending' && (
                  <span
                    className="flex items-center gap-1 rounded-full  border bg-[#FFF2E7] px-1 text-sm text-orange"
                    style={{
                      borderColor: '#FFC18D',
                    }}
                  >
                    <img src={PendingIcon} alt="" className="size-4" /> Pending
                    Request
                  </span>
                )}
                {data?.status.toLowerCase() === 'approved' && (
                  <span
                    className="flex items-center gap-1 rounded-full  border bg-[#E1FFD7] px-1 text-sm text-[#16C47F]"
                    style={{
                      borderColor: '#16C47F',
                    }}
                  >
                    <img src={ApprovedIcon} alt="" className="size-4" />{' '}
                    Approved Request
                  </span>
                )}
                {data?.status.toLowerCase() === 'declined' && (
                  <span
                    className="flex items-center gap-1 rounded-full  border bg-[#FFF5F7] px-1 text-sm text-[#FF204E]"
                    style={{
                      borderColor: '#FF204E',
                    }}
                  >
                    <img src={DeclinedIcon} alt="" className="size-4" />{' '}
                    Declined Request
                  </span>
                )}
              </div>
            </div>

            <div className="text-right  text-sm ">
              <p>Unavailability Request</p>
              <p>Created on {formatDate(data?.createdDate ?? '')}</p>
            </div>
          </div>
        </div>

        {renderContent()}
      </div>
    </PrimaryOffCanvas>
  );
};
