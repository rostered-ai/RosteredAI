import { zodResolver } from '@hookform/resolvers/zod';
import {
  Checkbox,
  GlobalStyles,
  Grid2 as Grid,
  TextField,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import 'quill/dist/quill.snow.css';
import { useForm } from 'react-hook-form';
import ReactQuill from 'react-quill';
import * as z from 'zod';
import {
  DatePicker,
  TimePicker,
  LocalizationProvider,
} from '@mui/x-date-pickers';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';

import { API_BASE_URL, getData } from '@/services/apiservices';
import { messageSchema } from '@/utils/common-validation';

import FilterCaret from '../../../../assets/FilterCaret.svg';
import { getAdminAI } from '@/lib/auth';
import { useAddSystemMessage } from '../api/add-system-message';
import { toast } from 'react-toastify';
import { useRefetchData } from './admin-store';
import { generateBannerHtml } from '@/utils/generateBannerHtml';

import SwitchConcent from '@/components/ui/switch/switch';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { FieldLimits } from '@/constants/fieldLimits';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

type MessageFormData = z.infer<typeof messageSchema>;

type DateErrors = {
  scheduleDate?: string;
  scheduleTime?: string;
  expiryDate?: string;
  expiryTime?: string;
};

interface AddSystemMessageProps {
  open: boolean;
  onClose: () => void;
}

// Action buttons data
enum ActionType {
  NONE = 1,
  BUTTON = 2,
  INLINE_LINK = 3,
  BOTH = 4,
}

interface Action {
  id: ActionType;
  label: string;
}

const ACTION_BUTTONS: Action[] = [
  { id: ActionType.NONE, label: 'None' },
  { id: ActionType.BUTTON, label: 'Button with Link' },
  { id: ActionType.INLINE_LINK, label: 'Inline Text Link' },
  { id: ActionType.BOTH, label: 'Both (Button with Link or Inline Text Link)' },
];

const AddSystemMessage: React.FC<AddSystemMessageProps> = ({
  open,
  onClose,
}) => {
  const defaultValues = {
    messageType: '',
    title: '',
    content: '',
    startDate: '',
    time: '',
    expiryDate: '',
    expiryTime: '',
    status: 2,
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<MessageFormData>({
    resolver: zodResolver(messageSchema),
    defaultValues,
  });

  const formData = watch();
  const [activeTab, setActiveTab] = useState<ActionType>(ActionType.NONE);
  const [messageTypeList, setMessageTypeList] = useState([]);
  const [schedule, setSchedule] = useState<boolean>(false);
  const [expiry, setExpiry] = useState<boolean>(false);
  const [scheduleDate, setScheduleDate] = useState<string>('');
  const [scheduleTime, setScheduleTime] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [expiryTime, setExpiryTime] = useState<string>('');
  const [dateErrors, setDateErrors] = useState<{ [key: string]: string }>({});

  const today = new Date().toISOString().split('T')[0];

  const [ctaData, setCtaData] = useState({
    linkText: '',
    linkUrl: '',
    buttonLabel: '',
    buttonLink: '',
  });

  const watchAllFields = watch(); // from useForm()
  const { html, jsonPayload } = generateBannerHtml({
    type: (() => {
      switch (watchAllFields.messageType) {
        case 'Maintenance':
          return 'warning';
        case 'Announcement':
          return 'success';
        case 'Critical/Error':
          return 'error';
        default:
          return 'warning'; // Fallback type
      }
    })(),
    title: watchAllFields.title,
    content: watchAllFields.content,
    cta: ctaData,
    actionType: (() => {
      switch (activeTab) {
        case ActionType.NONE:
          return 'none';
        case ActionType.BUTTON:
          return 'button';
        case ActionType.INLINE_LINK:
          return 'text';
        case ActionType.BOTH:
          return 'both';
        default:
          return 'none'; // Fallback action type
      }
    })(),
    onCancel: () => {},
  });

  const handleScheduleChange = () => {
    setSchedule(!schedule);
  };
  const handleExpiryChange = () => {
    setExpiry(!expiry);
  };

  const handleCtaChange = (field: string, value: string) => {
    setCtaData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const fetchMessageTypes = async () => {
    try {
      const responseLocation: any = await getData(
        'staff',
        '/get-look-up?LookUpTypeId=61381B88-EE32-4839-BF97-357238FD4889', //36
      );
      setMessageTypeList(responseLocation);
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMessageTypes();
  }, []);

  const admin = getAdminAI();
  const { setRefetchData } = useRefetchData();

  const { mutate: addSystemMessage } = useAddSystemMessage({
    mutationConfig: {
      onSuccess: () => {
        toast.success('System message added successfully!');
        setRefetchData();
        reset(defaultValues);
        onClose();
      },
      onError: (error) => {
        console.error(error);
        toast.error('Failed to add system message.');
      },
    },
  });

  const validateDateTime = (
    type: 'schedule' | 'expiry',
    dateValue: string,
    timeValue: string,
  ) => {
    const now = dayjs();

    let newErrors: DateErrors = {};

    if (!dateValue) {
      newErrors[`${type}Date`] = `Please fill ${type} date.`;
    }
    if (!timeValue) {
      newErrors[`${type}Time`] = `Please fill ${type} time.`;
    }

    if (dateValue && timeValue) {
      const combined = dayjs(`${dateValue}T${timeValue}`);
      if (combined.isBefore(now, 'minute')) {
        newErrors[`${type}Date`] =
          'Date and time cannot be in the past. Please select a future date and time.';
        newErrors[`${type}Time`] =
          'Date and time cannot be in the past. Please select a future date and time.';
      }
    }

    if (scheduleDate && scheduleTime && dateValue && timeValue) {
      const scheduleDT = dayjs(`${scheduleDate}T${scheduleTime}`);
      const expiryDT = dayjs(`${dateValue}T${timeValue}`);
      if (
        expiryDT.isBefore(scheduleDT, 'minute') ||
        expiryDT.isSame(scheduleDT, 'minute')
      ) {
        newErrors.expiryDate =
          'Expiry time must be later than the schedule time.';
        newErrors.expiryTime =
          'Expiry time must be later than the schedule time.';
      }
    }

    setDateErrors((prev) => ({
      ...prev,
      [`${type}Date`]: undefined,
      [`${type}Time`]: undefined,
      ...(type === 'expiry'
        ? { expiryDate: undefined, expiryTime: undefined }
        : {}),
      ...newErrors,
    }));

    return !Object.keys(newErrors).length;
  };

  const onSubmit = (data: MessageFormData) => {
    const startTime =
      schedule && scheduleDate && scheduleTime
        ? new Date(`${scheduleDate}T${scheduleTime}:00Z`).toISOString()
        : null;

    const expireTime =
      expiry && expiryDate && expiryTime
        ? new Date(`${expiryDate}T${expiryTime}:00Z`).toISOString()
        : null;

    const validateDateFields = (): boolean => {
      const newErrors: DateErrors = {};
      const now = new Date();

      let scheduleDateTime: Date | null = null;
      let expiryDateTime: Date | null = null;

      // Schedule validation
      if (schedule) {
        if (!scheduleDate)
          newErrors.scheduleDate = 'Please fill schedule date.';
        if (!scheduleTime)
          newErrors.scheduleTime = 'Please fill schedule time.';

        if (scheduleDate && scheduleTime) {
          scheduleDateTime = new Date(`${scheduleDate}T${scheduleTime}`);
          if (scheduleDateTime < now) {
            newErrors.scheduleDate =
              'Scheduled date and time cannot be in the past. Please select a future date and time.';
            newErrors.scheduleTime =
              'Scheduled date and time cannot be in the past. Please select a future date and time.';
          }
        }
      }

      if (expiry) {
        if (!expiryDate) newErrors.expiryDate = 'Please fill expiry date.';
        if (!expiryTime) newErrors.expiryTime = 'Please fill expiry time.';

        if (expiryDate && expiryTime) {
          expiryDateTime = new Date(`${expiryDate}T${expiryTime}`);
          if (expiryDateTime < now) {
            newErrors.expiryDate =
              'Expiry date and time cannot be in the past. Please select a future date and time.';
            newErrors.expiryTime =
              'Expiry date and time cannot be in the past. Please select a future date and time.';
          }
        }
      }

      if (
        schedule &&
        expiry &&
        scheduleDateTime &&
        expiryDateTime &&
        expiryDateTime <= scheduleDateTime
      ) {
        newErrors.expiryDate =
          'Expiry time must be later than the schedule time.';
        newErrors.expiryTime =
          'Expiry time must be later than the schedule time.';
      }

      setDateErrors(newErrors);

      if (Object.keys(newErrors).length > 0) {
        toast.error('Please Fill required fields.');
        return false;
      }

      return true;
    };
    if (!validateDateFields()) {
      return;
    }

    const status = schedule ? 3 : 2;

    const payload = {
      ...data,
      status,
      title: data.title.trim(),
      content: JSON.stringify(jsonPayload, null, 2),
      // jsonPayload,
      startTime,
      expireTime,
      createdBy: admin?.id ?? null,
    };
    addSystemMessage({ data: payload });
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case ActionType.INLINE_LINK:
        return (
          <Grid
            container
            rowSpacing={1}
            className="mt-2 !mb-0"
            columnSpacing={{ xs: 2, sm: 2, md: 2 }}
          >
            <Grid size={{ xs: 12, sm: 6 }}>
              <div className="form-group !mb-0">
                <label className="form-label">
                  Link Text{' '}
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                </label>
                <TextField
                  type="text"
                  autoComplete="off"
                  placeholder="Enter Link Text"
                  size="small"
                  value={ctaData.linkText}
                  onChange={(e) => handleCtaChange('linkText', e.target.value)}
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.actionLinkText,
                      },
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Link URL{' '}
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                </label>
                <TextField
                  type="text"
                  autoComplete="off"
                  placeholder="Enter URL or Internal Path"
                  size="small"
                  value={ctaData.linkUrl}
                  onChange={(e) => handleCtaChange('linkUrl', e.target.value)}
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.actionLinkURL,
                      },
                    },
                  }}
                />
              </div>
            </Grid>
          </Grid>
        );

      case ActionType.BUTTON:
        return (
          <Grid
            container
            rowSpacing={1}
            className="mt-2 !mb-0"
            columnSpacing={{ xs: 1, sm: 2, md: 2 }}
          >
            <Grid size={{ xs: 12, sm: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Button Label{' '}
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                </label>
                <TextField
                  type="text"
                  autoComplete="off"
                  placeholder="Enter Button Label"
                  size="small"
                  value={ctaData.buttonLabel}
                  onChange={(e) =>
                    handleCtaChange('buttonLabel', e.target.value)
                  }
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.actionButtonLabel,
                      },
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Button Link{' '}
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                </label>
                <TextField
                  type="text"
                  autoComplete="off"
                  placeholder="Enter URL or Internal Path"
                  size="small"
                  value={ctaData.buttonLink}
                  onChange={(e) =>
                    handleCtaChange('buttonLink', e.target.value)
                  }
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.actionButtonLink,
                      },
                    },
                  }}
                />
              </div>
            </Grid>
          </Grid>
        );

      case ActionType.BOTH:
        return (
          <Grid
            container
            rowSpacing={1}
            className="mt-2 !mb-0"
            columnSpacing={{ xs: 1, sm: 2, md: 2 }}
          >
            <Grid size={{ xs: 12, sm: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Button Label{' '}
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                </label>
                <TextField
                  type="text"
                  autoComplete="off"
                  placeholder="Enter Button Label"
                  size="small"
                  value={ctaData.buttonLabel}
                  onChange={(e) =>
                    handleCtaChange('buttonLabel', e.target.value)
                  }
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.actionButtonLabel,
                      },
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Button Link{' '}
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                </label>
                <TextField
                  type="text"
                  autoComplete="off"
                  placeholder="Enter URL or Internal Path"
                  size="small"
                  value={ctaData.buttonLink}
                  onChange={(e) =>
                    handleCtaChange('buttonLink', e.target.value)
                  }
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.actionButtonLink,
                      },
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Link Text{' '}
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                </label>
                <TextField
                  type="text"
                  autoComplete="off"
                  placeholder="Enter Link Text"
                  size="small"
                  value={ctaData.linkText}
                  onChange={(e) => handleCtaChange('linkText', e.target.value)}
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.actionLinkText,
                      },
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Link URL{' '}
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                </label>
                <TextField
                  type="text"
                  autoComplete="off"
                  placeholder="Enter URL or Internal Path"
                  size="small"
                  value={ctaData.linkUrl}
                  onChange={(e) => handleCtaChange('linkUrl', e.target.value)}
                  slotProps={{
                    input: {
                      inputProps: {
                        maxLength: FieldLimits.actionLinkURL,
                      },
                    },
                  }}
                />
              </div>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  const handleClose = () => {
    reset();
    setScheduleDate('');
    setScheduleTime('');
    setExpiryDate('');
    setExpiryTime('');
    setSchedule(false);
    setExpiry(false);
    setDateErrors({});
    onClose();
  };

  const allMessageTypeListOptions = messageTypeList.map((s: any) => ({
    label: s.name,
    value: s.name,
  }));

  return (
    <PrimaryOffCanvas
      title="Send Email to Selected Users"
      open={open}
      onClose={onClose}
      width="xl"
      actions={[
        { label: 'Cancel', onClick: handleClose, variant: 'dark' },
        {
          label: 'Save & Publish Message',

          onClick: handleSubmit(onSubmit),
          variant: 'primary',
        },
      ]}
    >
      {/* <MuiDialog
        title="Add New System Message"
        open={open}
        onClose={handleClose}
        actions={[
          { label: 'Cancel', onClick: handleClose, variant: 'dark' },
          {
            label: 'Save & Publish Message',

            onClick: handleSubmit(onSubmit),
            variant: 'primary',
          },
        ]}
      > */}
      <div className="form-container">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group ">
              <label className="form-label">
                Message Type
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>

              <SearchableSelect
                name="messageType"
                options={allMessageTypeListOptions}
                value={formData.messageType}
                onChange={(e: any) => {
                  setValue('messageType', e.target.value, {
                    shouldValidate: true,
                  });
                }}
                error={!!errors.messageType}
                placeholder="Select Message Type"
                searchConfig={{
                  placeholder: 'Search message type',
                }}
              />

              {errors.messageType && (
                <p
                  style={{
                    color: '#d32f2f',
                    fontSize: '12px',
                    lineHeight: '20px',
                    fontFamily: 'Helvetica',
                    marginTop: '3px',
                  }}
                >
                  {errors.messageType?.message}
                </p>
              )}
            </div>
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group">
              <label className="form-label">
                Message Title
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <TextField
                type="text"
                autoComplete="off"
                placeholder="e.g., Server Maintenance Tonight "
                size="small"
                {...register('title')}
                error={!!errors.title}
                helperText={errors.title?.message}
                slotProps={{
                  input: {
                    inputProps: {
                      maxLength: FieldLimits.messageTitle,
                    },
                  },
                }}
              />
            </div>
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group ">
              <label className="form-label" htmlFor="name">
                Message Content
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
              </label>
              <div className="custom-quill-container">
                <ReactQuill
                  placeholder="Enter Detailed explanation of the issue/update"
                  theme="snow"
                  value={watch('content')}
                  onChange={(value: string) =>
                    setValue('content', value, {
                      shouldValidate: true,
                    })
                  }
                  modules={{
                    toolbar: [
                      [{ header: [1, 2, 3, 4, 5, 6, false] }],
                      [{ color: [] }],
                      ['bold', 'italic', 'underline', 'strike'],
                      [{ align: '' }, { align: 'center' }, { align: 'right' }],
                      [{ list: 'ordered' }, { list: 'bullet' }],
                      ['link'],
                    ],
                  }}
                  formats={[
                    'header',
                    'bold',
                    'italic',
                    'underline',
                    'strike',
                    'blockquote',
                    'header',
                    'list',
                    'script',
                    'color',
                  ]}
                  className="mb-14 h-40 "
                />
              </div>
              {errors.content && (
                <p
                  style={{
                    color: '#d32f2f',
                    fontSize: '12px',
                    lineHeight: '20px',
                    fontFamily: 'Helvetica',
                  }}
                >
                  {errors.content?.message}
                </p>
              )}
            </div>
          </Grid>

          <div className="flex flex-col gap-3 my-2">
            <p className="">Add Action Button or Link</p>

            <div className="flex flex-wrap items-center gap-2">
              {ACTION_BUTTONS.map((action) => (
                <button
                  key={action.id}
                  onClick={() => setActiveTab(action.id)}
                  className={`
                    rounded-3xl px-4 py-2 font-dm transition-colors
                    ${
                      activeTab === action.id
                        ? 'bg-primaryBlue text-white'
                        : 'bg-[#F3F3F3] hover:bg-gray-200'
                    }
                  `}
                >
                  {action.label}
                </button>
              ))}
            </div>

            {renderTabContent()}
            {/* <div
              className="my-4 p-2 border rounded bg-white"
              dangerouslySetInnerHTML={{ __html: html }}
            /> */}

            <div
              className={`flex items-center gap-2 ${activeTab === ActionType.NONE && 'mt-4'} mb-2`}
            >
              <SwitchConcent
                className="input-switch"
                checked={schedule}
                onChange={handleScheduleChange}
              />
              Schedule for Later
            </div>
            {schedule && (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={{ xs: 1, sm: 2, md: 2 }}
                >
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <label className="form-label">Select Time</label>

                    <GlobalStyles
                      styles={{
                        '.MuiMultiSectionDigitalClockSection-root': {
                          scrollbarWidth: 'none',
                          msOverflowStyle: 'none',
                        },
                        '.MuiMultiSectionDigitalClockSection-root::-webkit-scrollbar':
                          {
                            display: 'none',
                          },
                      }}
                    />
                    <TimePicker
                      value={
                        scheduleTime ? dayjs(`${today}T${scheduleTime}`) : null
                      }
                      onChange={(date) => {
                        const newTime = date ? date.format('HH:mm') : '';
                        setScheduleTime(newTime);
                        validateDateTime('schedule', scheduleDate, newTime);

                        if (expiryDate && expiryTime) {
                          validateDateTime('expiry', expiryDate, expiryTime);
                        }
                      }}
                      slotProps={{
                        textField: {
                          error: !!dateErrors.scheduleTime,
                          sx: {
                            '& .MuiOutlinedInput-root': {
                              height: '50px',
                              borderRadius: '10px',
                            },
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderRadius: '12px',
                            },
                            '& .MuiSvgIcon-root': {
                              fill: '#01ADEF',
                              width: '18px',
                              height: '18px',
                            },
                            '& .MuiFormHelperText-root': {
                              marginLeft: 1,
                              marginRight: 0,
                            },
                          },
                        },
                        popper: {
                          sx: {
                            '& .MuiMultiSectionDigitalClockSection-root': {
                              minWidth: 60,
                            },
                          },
                        },
                      }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <label className="form-label">Select Date</label>
                    <DatePicker
                      value={scheduleDate ? dayjs(scheduleDate) : null}
                      onChange={(date) => {
                        const newDate = date ? date.format('YYYY-MM-DD') : '';
                        setScheduleDate(newDate);
                        validateDateTime('schedule', newDate, scheduleTime);
                        if (expiryDate && expiryTime) {
                          validateDateTime('expiry', expiryDate, expiryTime);
                        }
                      }}
                      slotProps={{
                        textField: {
                          error: !!dateErrors.scheduleDate,
                          // helperText: dateErrors.scheduleDate,
                          sx: {
                            '& .MuiOutlinedInput-root': {
                              height: '50px',
                              borderRadius: '10px',
                            },
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderRadius: '12px',
                            },
                            '& .MuiSvgIcon-root': {
                              fill: '#01ADEF',
                              width: '18px',
                              height: '18px',
                            },
                            '& .MuiFormHelperText-root': {
                              marginLeft: 1,
                              marginRight: 0,
                            },
                          },
                        },
                        popper: {
                          sx: {
                            '& .MuiMultiSectionDigitalClockSection-root': {
                              minWidth: 80, // or more, adjust as needed
                            },
                          },
                        },
                      }}
                      minDate={dayjs(today)}
                    />
                  </Grid>
                  {(dateErrors.scheduleDate || dateErrors.scheduleTime) && (
                    <Grid size={{ xs: 12 }}>
                      <span
                        style={{
                          color: '#d32f2f',
                          fontSize: '12px',
                          lineHeight: '20px',
                          fontFamily: 'Helvetica',
                        }}
                      >
                        {dateErrors.scheduleDate || dateErrors.scheduleTime}
                      </span>
                    </Grid>
                  )}
                </Grid>
              </LocalizationProvider>
            )}

            <div className=" flex items-center gap-3 mt-3 ">
              <Checkbox
                color="primary"
                className="!p-1"
                checked={expiry}
                onChange={handleExpiryChange}
                icon={
                  <img
                    src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                    alt="unchecked"
                    style={{ width: 18, height: 18 }}
                  />
                }
                checkedIcon={
                  <img
                    src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                    alt="checked"
                    style={{ width: 18, height: 18 }}
                  />
                }
              />
              Set Expiry Time
            </div>
            {expiry && (
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={{ xs: 1, sm: 2, md: 2 }}
                >
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <label className="form-label">Select Time</label>
                    <TimePicker
                      value={
                        expiryTime ? dayjs(`${today}T${expiryTime}`) : null
                      }
                      onChange={(date) => {
                        const newTime = date ? date.format('HH:mm') : '';
                        setExpiryTime(newTime);
                        validateDateTime('expiry', expiryDate, newTime);
                      }}
                      slotProps={{
                        textField: {
                          error: !!dateErrors.expiryTime,
                          sx: {
                            '& .MuiOutlinedInput-root': {
                              height: '50px',
                              borderRadius: '10px',
                            },
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderRadius: '12px',
                            },
                            '& .MuiSvgIcon-root': {
                              fill: '#01ADEF',
                              width: '18px',
                              height: '18px',
                            },
                            '& .MuiFormHelperText-root': {
                              marginLeft: 1,
                              marginRight: 0,
                            },
                          },
                        },
                        popper: {
                          sx: {
                            '& .MuiMultiSectionDigitalClockSection-root': {
                              minWidth: 60,
                            },
                          },
                        },
                      }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <label className="form-label">Select Date</label>
                    <DatePicker
                      value={expiryDate ? dayjs(expiryDate) : null}
                      onChange={(date) => {
                        const newDate = date ? date.format('YYYY-MM-DD') : '';
                        setExpiryDate(newDate);
                        validateDateTime('expiry', newDate, expiryTime);
                      }}
                      slotProps={{
                        textField: {
                          error: !!dateErrors.expiryDate,
                          // helperText: dateErrors.expiryDate,
                          sx: {
                            '& .MuiOutlinedInput-root': {
                              height: '50px',
                              borderRadius: '10px',
                            },
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderRadius: '12px',
                            },
                            '& .MuiSvgIcon-root': {
                              fill: '#01ADEF',
                              width: '18px',
                              height: '18px',
                            },
                            '& .MuiFormHelperText-root': {
                              marginLeft: 1,
                              marginRight: 0,
                            },
                          },
                        },
                      }}
                      minDate={dayjs(today)}
                    />
                  </Grid>
                  {(dateErrors.expiryDate || dateErrors.expiryTime) && (
                    <Grid size={{ xs: 12 }}>
                      <span
                        style={{
                          color: '#d32f2f',
                          fontSize: '12px',
                          lineHeight: '20px',
                          fontFamily: 'Helvetica',
                        }}
                      >
                        {dateErrors.expiryDate || dateErrors.expiryTime}
                      </span>
                    </Grid>
                  )}
                </Grid>
              </LocalizationProvider>
            )}
          </div>
        </Grid>
      </div>
      {/* </MuiDialog> */}
    </PrimaryOffCanvas>
  );
};

export default AddSystemMessage;
