import dayjs, { Dayjs } from 'dayjs';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { calculateUsedHours } from '@/features/auth/components/time-attendance/leave-request/components/calculateUsedHours';
import { normalizeToFullTime } from '@/features/auth/components/time-attendance/leave-request/utils/validateLeaveForm';
import { useAddUnavailability } from '@/features/auth/components/time-attendance/unavailability-request/api/add-new-unavailability';
import { getStaffAI } from '@/lib/auth';

// import { normalizeToFullTime } from '../../leave-request/utils/validateLeave;

import UnavailabilityRequestForm, {
  FormFields,
  UnavailabilityRequestFormPanelHandle,
} from '../components/unavailability-request-from';
import UnavailabilitySummary from '../components/unavailability-summary';
import { validateUnavailabilityField } from '../utils/validateUnavailabilityForm';

interface AddUnavailabilityRequestFormProps {
  open: boolean;
  onClose: () => void;
}

export const AddUnavailabilityRequestForm: React.FC<
  AddUnavailabilityRequestFormProps
> = ({ open, onClose }) => {
  const [tab, setTab] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const formRef = useRef<UnavailabilityRequestFormPanelHandle>(null);
  const today = dayjs().format('YYYY-MM-DD');
  const currentDay = dayjs().format('ddd'); // 'Sun', 'Mon', etc.

  const initData = {
    tblStaffId: '',
    selectedStaff: {},
    startDate: today, // '2025-05-28'
    endDate: today, // same as start by default
    partDayStart: '09:00', // 'HH:mm' string for 9 AM
    partDayEnd: '17:00', // 'HH:mm' string for 5 PM
    durationType: 'full_day',
    leaveType: '',
    reason: '',
    attachment: '',
    imageFile: '',
    staffDailyHours: 12,
    uploadedFiles: [],
    repeatType: 'no_repeat',
    repeatDays: [currentDay], // ['Sun', 'Mon', 'Tue', ...]
    isOngoing: false,
  };

  const [formData, setFormData] = useState<FormFields>(initData as FormFields);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const employee = getStaffAI();
  const { setRefetchData } = useRefetchData();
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
          'Your Unavailability request has been submitted successfully!',
        );
        setRefetchData();
        handleClose();
      },
      onError: (error) => {
        console.log(error, 'errosp');
        toast.error(
          error?.message || 'Failed to submit unavailability request',
        );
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
        repeatType,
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
      setErrors((prevErrors) => {
        const newErrors = {
          ...prevErrors,
          [field]: error || '',
        };

        // Cross-field validation for dates
        if ((field === 'startDate' || field === 'repeatDays') && endDate) {
          const endDateError = validateUnavailabilityField(
            'endDate',
            endDate,
            updated,
          );
          newErrors.endDate = endDateError || '';
        }

        return newErrors;
      });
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

  const handleRemoveFile = (index: number) => {
    setFormData((prev) => {
      const updatedFiles = [...(prev.uploadedFiles || [])];
      updatedFiles.splice(index, 1);

      return {
        ...prev,
        uploadedFiles: updatedFiles,
        // Optional: clear preview or set to next file
        attachment:
          updatedFiles.length > 0 ? URL.createObjectURL(updatedFiles[0]) : '',
      };
    });
  };

  const handleClose = () => {
    // if (tab === 1) {
    //   return;
    // }
    setTab(0);
    setFormData(initData as FormFields);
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
      const finalPayload = new FormData();

      finalPayload.append(
        'TblStaffUnavailabilityId',
        '00000000-0000-0000-0000-000000000000',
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

      finalPayload.append(
        'IsFullDay',
        String(formData.durationType === 'full_day'),
      );
      finalPayload.append(
        'IsRepeatsWeekly',
        String(formData.repeatType === 'weekly'),
      );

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

      finalPayload.append('Status', 'pending');
      finalPayload.append('CreatedBy', String(employee?.id ?? ''));
      // finalPayload.append('ModifiedBy', '');
      finalPayload.append('AttachmentPath', '');

      finalPayload.append('IsDeleted', 'false');

      // Append uploaded files if any
      formData.uploadedFiles.forEach((file, index) => {
        finalPayload.append(`attachments`, file);
      });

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
          isEditMode={false}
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
          label: 'Next',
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

            handleTabChange(1);
          },
          variant: 'primary' as const,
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
        label: isPending ? 'Requesting...' : 'Request Unavailability',
        onClick: handleSubmit,
        variant: 'primary' as const,
        disabled: isPending,
      },
    ];
  };

  return (
    <PrimaryOffCanvas
      open={open}
      onClose={handleCloseOutside}
      title="Add Unavailability Request"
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
      <div
        className={`form-container flex h-full flex-col  overflow-x-hidden bg-[#F4FCFF]`}
      >
        {renderContent()}
      </div>
    </PrimaryOffCanvas>
  );
};
