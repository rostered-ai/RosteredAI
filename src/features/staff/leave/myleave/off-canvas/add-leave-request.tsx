import dayjs, { Dayjs } from 'dayjs';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { useRefetchData } from '@/features/auth/components/admin-components/admin-store';
import { useAddLeave } from '@/features/auth/components/time-attendance/leave-request/api/add-new-leave';
import { getStaffAI, getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';

import { calculateUsedHours } from '../components/calculateUsedHours';
import LeaveSummaryPanel from '../components/leave-summary-panel';
import LeaveRequestFormPanel, {
  FormFields,
  LeaveRequestFormPanelHandle,
} from '../components/LeaveRequestFormPanel';
import { DateEntry } from '../components/review-hours-table';
import {
  calculateTotalHours,
  getDurationText,
  normalizeToFullTime,
  validateLeaveField,
} from '../utils/validateLeaveForm';

interface AddLeaveRequestFormProps {
  open: boolean;
  onClose: () => void;
}

export const AddLeaveRequest: React.FC<AddLeaveRequestFormProps> = ({
  open,
  onClose,
}) => {
  const [tab, setTab] = useState<number>(0);
  const [transitioning, setTransitioning] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const formRef = useRef<LeaveRequestFormPanelHandle>(null);
  const today = dayjs().format('YYYY-MM-DD');
  const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');

  const user = getStaffAI();

  const initData = {
    tblStaffId: '',
    selectedStaff: {},
    startDate: today, // '2025-05-28'
    endDate: tomorrow, // same as start by default
    partDayStart: '09:00', // 'HH:mm' string for 9 AM
    partDayEnd: '17:00', // 'HH:mm' string for 5 PM
    durationType: 'full_day',
    leaveType: '',
    reason: '',
    attachment: '',
    imageFile: '',
    staffDailyHours: 8.0,
    uploadedFiles: [],
    leaveReviewData: [],
  };

  const [formData, setFormData] = useState<FormFields>(initData as FormFields);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [staffOptions, setStaffOptions] = useState<any[]>([]);
  useEffect(() => {
    const userId = user?.tenantId;
    (async () => {
      try {
        const staffData = {
          search: '',
          sortBy: 'CreatedDate',
          order: 'desc',
          status: null,
          page: 1,
          pageSize: 200,
          tenantID: userId,
        };
        const responseStaff: any = await postData(
          'staff',
          `/api/staff`,
          staffData,
        );
        const staffOpts = (
          responseStaff?.staffResponseListWithoutTotalCount || []
        ).map((s: any) => ({
          label: `${s.firstName || ''} ${s.lastName || ''}`.trim(),
          value: s.tblStaffId,
        }));
        setStaffOptions(staffOpts);

        const responseLookup: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=28827F6B-3E6A-488B-89E1-D43B1DFD3128', //48
        );
        const leaveTypeOpts = responseLookup.map((item: any) => ({
          label: item?.name,
          value: item?.name,
        }));
        setLeaveTypes(leaveTypeOpts);
      } catch (err) {
        console.error(err);
      }
    })();
  }, [user?.tenantId]);
  const [approvalStatus, setApprovalStatus] = useState('pending');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [requestHours, setRequestHours] = useState<any>();
  const { setRefetchData } = useRefetchData();
  console.log(approvalStatus, 'approvalsattas');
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

  const { mutate: submitLeave, isPending } = useAddLeave({
    mutationConfig: {
      onSuccess: (data) => {
        if (data == '-1') {
          toast.error(
            'You have already submitted an leave request for this date.',
          );

          return;
        }
        if (data == '-2') {
          toast.error(
            'You have already submitted an leave request for this date.',
          );

          return;
        }
        if (data == '-3') {
          toast.error(
            'You have already submitted an leave request for this date.',
          );

          return;
        }
        toast.success('Your leave request has been submitted successfully!');
        setRefetchData();
        handleClose();
      },
      onError: (err) => {
        const message =
          typeof err === 'object' &&
          err !== null &&
          'response' in err &&
          typeof (err as any).response?.data?.message === 'string'
            ? (err as any).response.data.message
            : 'Failed to submit leave request';
        toast.error(`${message}`);
      },
    },
  });

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      const error = validateLeaveField(field, value, updated);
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
      setErrors((prevErrors) => {
        const newErrors = {
          ...prevErrors,
          [field]: error || '',
        };

        if (
          field === 'startDate' &&
          endDate &&
          durationType === 'multiple_day'
        ) {
          const endDateError = validateLeaveField('endDate', endDate, updated);
          newErrors.endDate = endDateError || '';
        }

        if (
          field === 'endDate' &&
          startDate &&
          durationType === 'multiple_day'
        ) {
          const startDateError = validateLeaveField(
            'startDate',
            startDate,
            updated,
          );
          newErrors.startDate = startDateError || '';
        }

        return newErrors;
      });

      return updated;
    });
  };

  const handleFileChange = (newFiles: File[]) => {
    setFormData((prev) => {
      const existingFiles = prev.uploadedFiles || [];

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
    setApprovalStatus('pending');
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
      const durationDisplay = getDurationText(formData);
      const formattedHours = calculateTotalHours(
        formData.leaveReviewData || [],
      );

      const finalPayload = new FormData();
      finalPayload.append(
        'leaveRequest.tblLeaveRequestId',
        '00000000-0000-0000-0000-000000000000',
      );
      finalPayload.append('leaveRequest.tblStaffId', String(user?.staffId));
      finalPayload.append('leaveRequest.leaveDuration', durationDisplay);
      finalPayload.append(
        'leaveRequest.leaveStartDate',
        dayjs(formData.startDate).hour(12).minute(0).second(0).toISOString(),
      );

      if (formData.durationType === 'multiple_day') {
        finalPayload.append(
          'leaveRequest.leaveEndDate',
          dayjs(formData.endDate).hour(12).minute(0).second(0).toISOString(),
        );
      } else {
        finalPayload.append(
          'leaveRequest.leaveEndDate',
          dayjs(formData.startDate).hour(12).minute(0).second(0).toISOString(),
        );
      }
      if (formData.partDayStart) {
        finalPayload.append(
          'leaveRequest.leaveHoursFrom',
          String(formData.partDayStart ?? 0),
        );
      }
      if (formData.partDayEnd) {
        finalPayload.append(
          'leaveRequest.leaveHoursTo',
          String(formData.partDayEnd ?? 0),
        );
      }

      finalPayload.append(
        'leaveRequest.leaveTotalHours',
        String(formattedHours ?? 0),
      );
      finalPayload.append('leaveRequest.leaveType', formData.leaveType);
      finalPayload.append('leaveRequest.leaveReason', formData.reason);
      finalPayload.append(
        'leaveRequest.leaveStatus',
        approvalStatus || 'pending',
      );
      finalPayload.append('leaveRequest.createdBy', String(user?.id));
      // finalPayload.append('leaveRequest.modifiedBy', '0');
      finalPayload.append('leaveRequest.isDeleted', 'false');
      finalPayload.append('leaveRequest.tenantId', String(user?.tenantId));

      const leaveBreakdowns = (formData?.leaveReviewData ?? []).map(
        (entry: DateEntry) => ({
          tblLeaveRequestBreakdownId: '00000000-0000-0000-0000-000000000000',
          leaveDate: dayjs(entry.date)
            .hour(12)
            .minute(0)
            .second(0)
            .toISOString(),

          leaveTime: entry.inputType === 'hours' ? `${entry.hours ?? 0}` : null,
          leaveHoursFrom:
            entry.inputType === 'time'
              ? normalizeToFullTime(entry.startTime)
              : '09:00',
          leaveHoursTo:
            entry.inputType === 'time'
              ? normalizeToFullTime(entry.endTime)
              : '17:00',
          locationWithArea: `${(entry.globalArea ?? entry.areaData)?.locationName ?? ''}>${(entry.globalArea ?? entry.areaData)?.areaName ?? ''}`,

          createdBy: String(user?.id),
          modifiedBy: '00000000-0000-0000-0000-000000000000',
          isDeleted: false,
        }),
      );

      finalPayload.append(
        'leaveRequest.leaveRequestBreakdown',
        JSON.stringify(leaveBreakdowns),
      );

      formData.uploadedFiles.forEach((file, index) => {
        finalPayload.append(`leaveRequest.attachments`, file);
      });

      submitLeave({ data: finalPayload });
    } catch (err: any) {
      let errorMessage = 'Failed to save leave request';

      if (err && typeof err === 'object') {
        if (err.response?.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.response?.data?.error) {
          errorMessage = err.response.data.error;
        } else if (err.message) {
          errorMessage = err.message;
        }
      } else if (typeof err === 'string') {
        errorMessage = err;
      }

      toast.error(errorMessage);
    }
  };

  const resetFormDataIfNeeded = (
    newTab: number,
    staffOptions: any[],
    leaveTypes: any[],
    setFormData: React.Dispatch<React.SetStateAction<any>>,
  ) => {
    if (newTab !== 0) return;

    setFormData((prev: FormFields) => ({
      ...prev,
      tblStaffId: staffOptions.some(
        (opt) => String(opt.value) === String(prev.tblStaffId),
      )
        ? prev.tblStaffId
        : '',
      leaveType: leaveTypes.some(
        (opt) => String(opt.value) === String(prev.leaveType),
      )
        ? prev.leaveType
        : '',
    }));
  };

  const handleTabChange = (newTab: number) => {
    setTransitioning(true);

    setTimeout(() => {
      setTab(newTab);
      setTransitioning(false);
      resetFormDataIfNeeded(newTab, staffOptions, leaveTypes, setFormData);
    }, 300);
  };

  const renderContent = () => {
    const content =
      tab === 0 ? (
        <LeaveRequestFormPanel
          ref={formRef}
          formData={formData}
          handleRemoveProfilePic={handleRemoveFile}
          handleButtonClick={handleFileChange}
          onChange={handleChange}
          onSubmit={() => setTab(1)}
          submitting={isPending}
          errors={errors}
          requestHours={requestHours}
          leaveTypes={leaveTypes}
          staffOptions={staffOptions}
        />
      ) : (
        <LeaveSummaryPanel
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

  console.log('Form Data:', formData);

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
              return;
            }
            setErrors({});

            handleTabChange(1);
          },
          variant: 'primary' as const,
        },
      ];
    }

    return [
      {
        label: 'Back',
        onClick: () => handleTabChange(0),
        variant: 'dark' as const,
        disabled: isPending,
      },
      {
        label: isPending ? 'Requesting...' : 'Request Leave',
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
      title="New Leave Request"
      width="xl"
      side="right"
      actions={renderActions()}
      bottomModal={{
        open: showCancelConfirm,
        onClose: () => setShowCancelConfirm(false),
        title: 'Cancel Leave Request?',
        children: (
          <p className="text-center font-dm text-3xl font-semibold text-gray-900">
            Are you sure you want to cancel this leave request? All progress
            will be lost.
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
      <div className={`form-container`}>{renderContent()}</div>
    </PrimaryOffCanvas>
  );
};
