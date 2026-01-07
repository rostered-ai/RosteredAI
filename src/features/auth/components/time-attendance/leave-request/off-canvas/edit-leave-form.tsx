import dayjs, { Dayjs } from 'dayjs';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

import ApprovedIcon from '@/assets/approve-leave.svg';
import markJohn from '@/assets/markJohn.png';
import DeclinedIcon from '@/assets/unavailability-request-icons/declineRequest.svg';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { Area } from '@/hooks/type';
import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';
import { FileItem } from '@/types/unavailability-request-types';
import { formatDate } from '@/utils/format';

import { useRefetchData } from '../../../admin-components/admin-store';
import { useAddLeave } from '../api/add-new-leave';
import { calculateUsedHours } from '../components/calculateUsedHours';
import LeaveSummaryPanel from '../components/leave-summary-panel';
import LeaveRequestFormPanel, {
  FormFields,
  LeaveRequestFormPanelHandle,
} from '../components/LeaveRequestFormPanel';
import { DateEntry } from '../components/review-hours-table';
import {
  calculateTotalHours,
  convertToShortTime,
  getDurationText,
  normalizeToFullTime,
  validateLeaveField,
} from '../utils/validateLeaveForm';

interface EditLeaveRequestFormProps {
  open: boolean;
  onClose: () => void;
  onCloseSubmitted: () => void;
  data: any;
}
type DurationType = 'full_day' | 'part_day' | 'multiple_day';
type InputType = 'hours' | 'time';

interface BreakdownItem {
  locationWithArea: string;
  leaveDate: string;
  area: string;
  leaveTime?: string;
  leaveHoursFrom?: string;
  leaveHoursTo?: string;
  tblLeaveRequestBreakdownId: any;
}
export const EditLeaveRequestForm: React.FC<EditLeaveRequestFormProps> = ({
  open,
  onClose,
  onCloseSubmitted,
  data,
}) => {
  const [tab, setTab] = useState<number>(0);
  const [transitioning, setTransitioning] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [removeAttachments, setRemoveAttachments] = useState<any[]>([]);

  const formRef = useRef<LeaveRequestFormPanelHandle>(null);
  const today = dayjs().format('YYYY-MM-DD');
  const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');
  const [loading, setLoading] = useState<boolean>(false);
  const [leaveDetails, setLeaveDetails] = useState<any>(null);
  const user = getUserAI();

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
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const responseDetails: any = await getData(
          'staff',
          `/api/LeaveRequest/leave-request-details-list?Id=${data?.tblLeaveRequestId}`,
        );
        setLeaveDetails(responseDetails);

        setLoading(false);
      } catch (error) {
        setLoading(false);
        console.error('Error fetching areas:', error);
      }
    };
    fetchData();
  }, [data]);

  const getInitialFormData = (): FormFields => {
    return {
      tblStaffId: data?.tblStaffId || '',
      selectedStaff: data?.tblStaffId || {},
      startDate: data?.leaveStartDate
        ? dayjs(data?.leaveStartDate).format('YYYY-MM-DD')
        : today,
      endDate: data?.leaveEndDate
        ? dayjs(data?.leaveEndDate).format('YYYY-MM-DD')
        : tomorrow,
      partDayStart: convertToShortTime(data?.leaveHoursFrom) || '09:00',
      partDayEnd: convertToShortTime(data?.leaveHoursTo) || '17:00',
      durationType:
        data?.leaveDuration === 'Full Day'
          ? 'full_day'
          : data?.leaveDuration === 'Part Day'
            ? 'part_day'
            : 'multiple_day',
      leaveType: data?.leaveType || '',
      reason: data?.leaveReason || '',
      attachment: data?.attachmentPath || '',
      imageFile: data?.imageFile || '',
      staffDailyHours: data?.staffDailyHours ?? 8.0,
      uploadedFiles: convertAttachmentsToFiles(leaveDetails?.files) || [],
      leaveReviewData: data?.leaveReviewData || [],
    };
  };

  const [formData, setFormData] = useState<FormFields>(getInitialFormData());
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [staffOptions, setStaffOptions] = useState<any[]>([]);
  const [approvalStatus, setApprovalStatus] = useState('approved');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [requestHours, setRequestHours] = useState<any>();
  const { setRefetchData } = useRefetchData();
  const [areas, setAreas] = useState<Area[]>([]);
  const convertLocationAreaToData = (
    locationWithArea: string,
    availableAreas: Area[],
  ): Area | null => {
    if (!locationWithArea || !locationWithArea.includes('>')) {
      return null;
    }
    const [locationName, areaName] = locationWithArea.split('>');

    // Find the matching area from available areas list
    const matchingArea = availableAreas.find(
      (area) => area.areaName === areaName.trim(),
    );

    return matchingArea || null;
  };

  // Function to convert API breakdown data to leaveReviewData format
  const convertBreakdownToLeaveReviewData = (
    leaveRequestBreakdown: BreakdownItem[],
    availableAreas: Area[],
    durationType: string = 'multiple_day',
  ): any[] => {
    return leaveRequestBreakdown.map((breakdown): any => {
      // Convert locationWithArea back to area data
      const areaData = convertLocationAreaToData(
        breakdown.area,
        availableAreas,
      );
      // Determine input type based on available data
      const inputType: InputType = breakdown.leaveTime ? 'hours' : 'time';

      // Determine type based on duration with proper typing
      let type: DurationType = 'multiple_day';
      if (durationType === 'full') type = 'full_day';
      else if (durationType === 'part') type = 'part_day';
      else type = 'multiple_day';

      return {
        date: dayjs(breakdown.leaveDate).format('YYYY-MM-DD'),
        area: areaData?.tenantAreaId || null,
        areaData: areaData,
        globalArea: areaData,
        tblLeaveRequestBreakdownId: breakdown?.tblLeaveRequestBreakdownId,
        inputType: inputType,
        hours: breakdown.leaveTime ? parseInt(breakdown.leaveTime) : 0,
        startTime: breakdown.leaveHoursFrom || '09:00',
        endTime: breakdown.leaveHoursTo || '17:00',
      };
    });
  };
  // Now your useEffect should work properly
  useEffect(() => {
    const loadAreasAndSetFormData = async () => {
      try {
        // First load areas
        const responseArea: any = await getData(
          'tenant',
          `/api/Tenant/get-area?TenantID=${user?.tenantId}`,
        );

        setAreas(responseArea);

        // Then set form data if we have the required data
        if (data || leaveDetails) {
          const leaveReviewData = convertBreakdownToLeaveReviewData(
            leaveDetails?.leaveRequestBreakDown ?? [],
            responseArea || [], // Use the just-loaded areas
            data?.leaveDuration || 'multiple_day',
          );
          setFormData((prev) => ({
            ...prev,
            tblStaffId: data?.tblStaffId || '',
            selectedStaff: data?.tblStaffId || {},
            startDate: data?.leaveStartDate
              ? dayjs(data.leaveStartDate).format('YYYY-MM-DD')
              : today,
            endDate: data?.leaveEndDate
              ? dayjs(data.leaveEndDate).format('YYYY-MM-DD')
              : tomorrow,
            partDayStart: convertToShortTime(data?.leaveHoursFrom) || '09:00',
            partDayEnd: convertToShortTime(data?.leaveHoursTo) || '17:00',
            durationType:
              data?.leaveDuration === 'full'
                ? 'full_day'
                : data?.leaveDuration === 'part'
                  ? 'part_day'
                  : 'multiple_day',
            leaveType: data?.leaveType || '',
            reason: data?.leaveReason || '',
            // attachment: data?.attachmentPath || '',
            // imageFile: data?.imageFile || '',
            staffDailyHours: data?.staffDailyHours ?? 8.0,
            uploadedFiles: convertAttachmentsToFiles(leaveDetails?.files) || [],
            leaveReviewData: leaveReviewData || [],
          }));
        }
      } catch (err) {
        console.error(err);
      }
    };

    loadAreasAndSetFormData();
  }, [data, leaveDetails]); //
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
      onSuccess: (response) => {
        if (response == 'ffffffff-ffff-ffff-ffff-ffffffffffff') {
          toast.error(
            'You have already submitted a leave request for this date.',
          );
          return;
        }
        if (response == 'ffffffff-ffff-ffff-ffff-fffffffeffff') {
          toast.error(
            'You have already submitted a leave request for this date.',
          );
          return;
        }
        if (response == 'ffffffff-ffff-ffff-ffff-ffffffffffff') {
          toast.error(
            'You have already submitted a leave request for this date.',
          );
          return;
        }

        const backendMessage = response?.message;
        if (backendMessage) {
          toast.success(backendMessage);
        } else {
          toast.success('The leave request has been updated successfully');
        }

        setRefetchData();
        onCloseSubmitted();
        handleClose();
      },
      onError: (error: any) => {
        console.error('API Error:', error);
        let errorMessage = 'Failed to update leave request';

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

  const handleRemoveFile = (index: number, file: any) => {
    console.log(file, 'file');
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
    setTab(0);
    setErrors({});
    onClose();
  };

  const handleCloseOutside = () => {
    handleClose();
  };
  console.log(formData.leaveReviewData, 'leave reviewdata');
  const handleSubmit = async () => {
    try {
      const existingURLs =
        formData.uploadedFiles
          ?.filter((file: any) => file.isRemote)
          ?.map((file: any) => file.url) || [];

      const newUploads =
        formData.uploadedFiles?.filter((file: any) => !file.isRemote) || [];

      const durationDisplay = getDurationText(formData);
      const formattedHours = calculateTotalHours(
        formData.leaveReviewData || [],
      );

      const finalPayload = new FormData();
      finalPayload.append(
        'leaveRequest.tblLeaveRequestId',
        data.tblLeaveRequestId,
      );
      finalPayload.append(
        'leaveRequest.tblStaffId',
        String(formData.tblStaffId),
      );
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
        data.leaveStatus || 'pending',
      );
      // finalPayload.append('leaveRequest.createdBy', data.createdBy);
      finalPayload.append('leaveRequest.modifiedBy', String(user?.id));
      finalPayload.append('leaveRequest.isDeleted', data.isDeleted || 'false');
      finalPayload.append('leaveRequest.tenantId', String(user?.tenantId));
      if (removeAttachments.length > 0) {
        finalPayload.append(
          'leaveRequest.RemovedAttachment',
          removeAttachments.join(','),
        );
      }
      const leaveBreakdowns = (formData?.leaveReviewData ?? []).map(
        (entry: DateEntry) => ({
          tblLeaveRequestBreakdownId:
            entry.tblLeaveRequestBreakdownId?.toString() ||
            '00000000-0000-0000-0000-000000000000',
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
          // locationWithArea: `${(entry.areaData ?? entry.globalArea)?.locationName ?? ''}>${(entry.areaData ?? entry.globalArea)?.areaName ?? ''}`,
          modifiedBy: user?.id,
          tblTenantAreaId: [entry?.area],

          // isDeleted: entry.isDeleted || false,
        }),
      );

      finalPayload.append(
        'leaveRequest.leaveRequestBreakdown',
        JSON.stringify(leaveBreakdowns),
      );

      // Handle existing attachments
      if (existingURLs.length > 0) {
        const combinedUrls = existingURLs.join(',');
        finalPayload.append('leaveRequest.attachmentPath', combinedUrls);
      }

      // Add new uploaded files
      newUploads.forEach((file: File) => {
        finalPayload.append('leaveRequest.attachments', file);
      });

      submitLeave({ data: finalPayload });
    } catch (err) {
      console.error('Error submitting leave request:', err);
      toast.error('An unexpected error occurred');
    }
  };

  const handleTabChange = (newTab: number) => {
    setFormData(getInitialFormData());
    setTransitioning(true);
    setTimeout(() => {
      setTab(newTab);
      setTransitioning(false);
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
          isEditMode={true}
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
              return;
            }
            setErrors({});
            handleSubmit();
          },
          variant: 'primary' as const,
          disabled: isPending,
        },
      ];
    }

    return [
      {
        label: 'Back',
        onClick: () => handleTabChange(0),
        variant: 'dark' as const,
      },
      {
        label: isPending ? 'Updating...' : 'Update',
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
      title="Edit Leave Request"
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
      <>
        <div className="attendance-popup-header flex flex-wrap bg-white">
          <div className="attendance-popup-user-img">
            <img src={markJohn} alt="User" />
          </div>
          <div className="attendance-popup-user-info">
            <div className="attendance-popup-user-name-status flex flex-wrap">
              <h5 className="attendance-popup-user-name">
                {data?.firstName} {data?.lastName}
              </h5>
              {data?.leaveStatus.toLowerCase() === 'pending' && (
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
              {data?.leaveStatus.toLowerCase() === 'approved' && (
                <span className="attendance-popup-request-status request-status-approved gap-1">
                  <img src={ApprovedIcon} alt="" />
                  <span>Approved Request</span>
                </span>
              )}
              {data?.leaveStatus.toLowerCase() === 'declined' && (
                <span className="attendance-popup-request-status request-status-declined gap-1">
                  <img src={DeclinedIcon} alt="" />
                  <span>Declined Request</span>
                </span>
              )}
            </div>
            <p className="attendance-popup-user-details">
              {data?.areaLocation ? data.areaLocation : ``}
            </p>
          </div>
          <div className="attendance-popup-request-info">
            <p>
              Leave Request <br />
              Created on {formatDate(data?.createdDate ?? '')}
            </p>
          </div>
        </div>
        <div className={`flex h-full flex-col bg-[#F4FCFF] pt-1`}>
          {renderContent()}
        </div>
      </>
    </PrimaryOffCanvas>
  );
};
