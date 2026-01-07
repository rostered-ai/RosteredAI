import dayjs, { Dayjs } from 'dayjs';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import ApprovedIcon from '@/assets/approve-leave.svg';
import markJohn from '@/assets/markJohn.png';
import PendingIcon from '@/assets/pending-leave.svg';
import DeclinedIcon from '@/assets/unavailability-request-icons/declineRequest.svg';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { getUserAI } from '@/lib/auth';

import { calculateUsedHours } from '../components/calculateUsedHours';
import UnavailabilityRequestFormPanel, {
  FormFields,
  UnavailabilityRequestFormPanelHandle,
} from '../components/UnavailabilityRequestFormPanel';
import UnavailabilitySummaryPanel from '../components/UnavailabilitySummaryPanel';
import UserInfoHeader from '../components/UserInfoHeader';
import { FileItem } from '@/types/unavailability-request-types';
import { formatDate } from '@/utils/format';
import {
  convertToShortTime,
  normalizeToFullTime,
} from '@/features/auth/components/time-attendance/leave-request/utils/validateLeaveForm';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { useAddUnavailability } from '@/features/auth/components/time-attendance/unavailability-request/api/add-new-unavailability';
import { validateUnavailabilityField } from '@/features/auth/components/time-attendance/unavailability-request/utils/validateUnavailabilityForm';

interface EditUnavailabilityRequestFormProps {
  open: boolean;
  onClose: () => void;
  onCloseSubmitted: () => void;
  data: any;
}

export const EditStaffUnavailability: React.FC<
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

  const convertAttachmentPathToFiles = (attachmentPath: string): any[] => {
    if (!attachmentPath) return [];

    return attachmentPath?.split(',').map((url) => {
      const filename = decodeURIComponent(
        url.split('/').pop()?.split('?')[0] || 'file',
      );
      return {
        url, // full presigned URL
        name: filename, // extracted filename
        size: null, // optionally fill in later with HEAD request
        type: '', // optionally fill in from mime or extension
        isRemote: true,
      };
    });
  };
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
      selectedStaff: data?.selectedStaff || {},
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

  // Helper to normalize repeatDays
  const normalizeRepeatDays = (repeatDays: any) => {
    const validDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    if (Array.isArray(repeatDays)) {
      return repeatDays.filter((d) => validDays.includes(d));
    }
    if (typeof repeatDays === 'string') {
      return repeatDays
        .split(',')
        .map((d) => d.trim())
        .filter((d) => validDays.includes(d));
    }
    return [];
  };

  const [formData, setFormData] = useState<FormFields>({
    ...getInitialFormData(),
    repeatDays: normalizeRepeatDays(getInitialFormData().repeatDays),
  });
  const [approvalStatus, setApprovalStatus] = useState('approved');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [requestHours, setRequestHours] = useState<any>();
  const user = getUserAI();
  const { setRefetchData } = useRefetchData();
  useEffect(() => {
    if (data) {
      setFormData((prev) => ({
        ...prev,
        tblStaffId: data.staffId || '',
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
      onSuccess: (response) => {
        if (response == 'ffffffff-ffff-ffff-ffff-ffffffffffff') {
          toast.error(
            'You have already submitted an unavailability request for this date.',
          );

          return;
        }
        if (response == 'ffffffff-ffff-ffff-ffff-fffffffeffff') {
          toast.error(
            'You have already submitted an unavailability request for this date.',
          );

          return;
        }
        if (response == 'ffffffff-ffff-ffff-ffff-ffffffffffff') {
          toast.error(
            'You have already submitted an unavailability request for this date.',
          );

          return;
        }
        const backendMessage = response?.message;
        if (backendMessage) {
          toast.success(backendMessage);
        } else {
          toast.success(
            'The unavailability request has been updated successfully',
          );
        }
        setRefetchData();
        onCloseSubmitted();
        handleClose();
      },
      onError: (error: any) => {
        console.error('API Error:', error);
        let errorMessage = 'Failed to update unavailability request';
        if (error && typeof error === 'object') {
          if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
          } else if (error.response?.data?.error) {
            errorMessage = error.response.data.error;
          } else if (error.message) {
            errorMessage = error.message;
          }
        } else if (typeof error === 'string') {
          errorMessage = error;
        }

        toast.error(errorMessage);
      },
    },
  });

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => {
      let newValue = value;
      if (field === 'repeatDays') {
        newValue = normalizeRepeatDays(value);
      }
      const updated = { ...prev, [field]: newValue };
      const error = validateUnavailabilityField(field, newValue, updated);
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
      finalPayload.append('TblTenantId', String(user?.tenantId ?? ''));
      finalPayload.append('TblStaffId', String(formData.tblStaffId));
      finalPayload.append(
        'StartDate',
        dayjs(formData.startDate).hour(12).minute(0).second(0).toISOString(),
      );
      finalPayload.append(
        'EndDate',
        dayjs(formData.endDate).hour(12).minute(0).second(0).toISOString(),
      );

      finalPayload.append(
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

      // Always submit repeatDays as a comma-separated string of valid days
      if (formData.repeatType === 'weekly' && formData.repeatDays) {
        const repeatDaysValue = normalizeRepeatDays(formData.repeatDays).join(
          ',',
        );
        finalPayload.append('RepeatDays', repeatDaysValue);
      } else {
        finalPayload.append('RepeatDays', '');
      }

      finalPayload.append('isOngoing', String(formData.isOngoing));
      finalPayload.append('Status', data.status);
      finalPayload.append('CreatedBy', data.createdBy);
      finalPayload.append('modifiedBy', String(user?.id ?? ''));

      finalPayload.append('IsDeleted', data.isDeleted);
      if (removeAttachments.length > 0) {
        finalPayload.append('RemoveAttachment', removeAttachments.join(','));
      }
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
        <UnavailabilityRequestFormPanel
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
        <UnavailabilitySummaryPanel
          formData={formData}
          approvalStatus={approvalStatus}
          onChangeApproval={setApprovalStatus}
          requestHours={requestHours}
        />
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
        <div className="attendance-popup-header flex flex-wrap bg-white">
          <div className="attendance-popup-user-img">
            <img src={markJohn} alt="User" />
          </div>
          <div className="attendance-popup-user-info">
            <div className="attendance-popup-user-name-status flex flex-wrap">
              <h5 className="attendance-popup-user-name">
                {data?.firstName} {data?.lastName}
              </h5>
              {data?.status.toLowerCase() === 'pending' && (
                <span className="attendance-popup-request-status request-status-pending">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M18.6091 11.1667H16.1666C15.2457 11.1667 14.4999 10.4208 14.4999 9.5V5.82833C13.2774 5.32917 11.8791 5.17417 10.4141 5.51917C7.90406 6.11 5.92406 8.185 5.4524 10.72C4.66323 14.9642 7.89906 18.6667 11.9999 18.6667C15.6816 18.6667 18.6666 15.6817 18.6666 12C18.6666 11.7175 18.6432 11.44 18.6091 11.1667ZM14.8657 14.6625L11.1674 12.36V6.99917H12.8341V11.4367L15.7507 13.2492L14.8657 14.6625ZM21.9999 3.66667V7.83333C21.9999 8.75417 21.2541 9.5 20.3332 9.5H16.1666V7.83333H19.1966C17.4249 4.77417 13.9316 3.10083 10.2791 3.84083C6.9799 4.50917 4.36323 7.21167 3.7924 10.53C2.89156 15.7708 6.9224 20.3333 11.9991 20.3333C12.3224 20.3333 12.6491 20.315 12.9716 20.2775L13.1632 21.9325C12.7774 21.9775 12.3857 22 11.9991 22C5.9324 22 1.1099 16.5683 2.13906 10.3125C2.78823 6.36583 5.83156 3.115 9.73656 2.25C13.9766 1.31083 18.0882 3.0825 20.3332 6.4775V3.66583H21.9999V3.66667ZM15.8499 19.3925L16.6216 20.87C16.0841 21.1508 15.5191 21.3825 14.9416 21.56L14.4516 19.9667C14.9316 19.8192 15.4024 19.6267 15.8499 19.3925ZM20.3332 12H21.9999C21.9999 12.6067 21.9449 13.215 21.8366 13.8075L20.1974 13.5083C20.2874 13.0133 20.3332 12.5067 20.3332 12ZM18.2266 17.5383L19.4716 18.6467C19.0691 19.0992 18.6224 19.5167 18.1466 19.8875L17.1224 18.5725C17.5191 18.2642 17.8907 17.9158 18.2266 17.5383ZM19.7916 14.9617L21.3491 15.5558C21.1349 16.1175 20.8666 16.6667 20.5516 17.1867L19.1257 16.3225C19.3891 15.8883 19.6132 15.4308 19.7916 14.9617Z"></path>
                  </svg>
                  <span>Pending Request</span>
                </span>
              )}
              {data?.status.toLowerCase() === 'approved' && (
                <span className="attendance-popup-request-status request-status-approved">
                  <img src={ApprovedIcon} alt="" />
                  <span>Approved Request</span>
                </span>
              )}
              {data?.status.toLowerCase() === 'declined' && (
                <span className="attendance-popup-request-status request-status-declined">
                  <img src={DeclinedIcon} alt="" />
                  <span>Declined Request</span>
                </span>
              )}
            </div>
            <p className="attendance-popup-user-details">
              Koala's Diploma @ Brisbane CBD Day Care
            </p>
          </div>
          <div className="attendance-popup-request-info">
            <p>
              Unavailability Request <br />
              Created on {formatDate(data?.createdDate ?? '')}
            </p>
          </div>
        </div>
        {renderContent()}
      </div>
    </PrimaryOffCanvas>
  );
};
