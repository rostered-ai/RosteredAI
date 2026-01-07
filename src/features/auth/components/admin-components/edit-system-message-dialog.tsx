import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { getAdminAI } from '@/lib/auth';
import { useUpdateSystemMessage } from '../api/update-system-message';
import { useRefetchData } from './admin-store';
import { messageSchema } from '@/utils/common-validation';
import { SystemMessage } from '@/types/admin-components-types';

import {
  Checkbox,
  GlobalStyles,
  Grid2 as Grid,
  InputAdornment,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import 'quill/dist/quill.snow.css';
import ReactQuill from 'react-quill';
import {
  DatePicker,
  TimePicker,
  LocalizationProvider,
} from '@mui/x-date-pickers';

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import Timecelendericon from '@/assets/calendarIcon.svg';
import Clockicon from '@/assets/clockIcon.svg';
import { API_BASE_URL, getData } from '@/services/apiservices';

import FilterCaret from '../../../../assets/FilterCaret.svg';
import { getSystemMessage } from '../api/get-system-message';
import { generateBannerHtml } from '@/utils/generateBannerHtml';
import SwitchConcent from '@/components/ui/switch/switch';
import { toast } from 'react-toastify';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { FieldLimits } from '@/constants/fieldLimits';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

type SystemMessageFormData = z.infer<typeof messageSchema>;

type DateErrors = {
  scheduleDate?: string;
  scheduleTime?: string;
  expiryDate?: string;
  expiryTime?: string;
};

interface EditSystemMessageDialogProps {
  open: boolean;
  onClose: () => void;
  modes: string;
  bulkIds: any;
  selectedEmails?: string;
  selectedMessage: SystemMessage;
  messageData: SystemMessage[];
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

const EditSystemMessageDialog: React.FC<EditSystemMessageDialogProps> = ({
  open,
  onClose,
  selectedMessage,
}) => {
  const [activeTab, setActiveTab] = useState<ActionType>(ActionType.NONE);
  const [messageTypeList, setMessageTypeList] = useState([]);
  const [schedule, setSchedule] = useState<boolean>(false);
  const [expiry, setExpiry] = useState<boolean>(false);
  const [scheduleDate, setScheduleDate] = useState<string>('');
  const [scheduleTime, setScheduleTime] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [expiryTime, setExpiryTime] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false); // State to track loading
  const [messageData, setMessageData] = useState<SystemMessage | null>(null);
  // State to store fetched data
  const [buttonText, setButtonText] = useState<string>('');
  const [buttonLink, setButtonLink] = useState<string>('');
  const [linkText, setLinkText] = useState<string>('');
  const [linkUrl, setLinkUrl] = useState<string>('');
  const today = new Date().toISOString().split('T')[0];
  const [dateErrors, setDateErrors] = useState<{ [key: string]: string }>({});

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SystemMessageFormData>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      id: undefined,
      messageType: '',
      title: '',
      content: '',
      status: undefined,
      startTime: null,
      expireTime: null,
      createdBy: undefined,
      creatorEmail: '',
      creatorFirstName: '',
      creatorLastName: '',
      createdDate: undefined,
      modifiedBy: undefined,
      modifiedDate: undefined,
      isDeleted: false,
    },
  });

  // Fetch the single system message when the dialog opens
  useEffect(() => {
    const fetchMessageData = async () => {
      if (selectedMessage?.id) {
        setLoading(true);
        try {
          const response: any = (await getSystemMessage(
            selectedMessage.id,
          )) as SystemMessage; // Fetch data by ID

          const parsedData = JSON.parse(response.content);

          setMessageData(response); // Store the fetched data
          reset(response); // Reset form with fetched data
          setValue('content', parsedData.content);

          setValue('messageType', response.messageType || ''); // Ensure messageType is set

          // Set schedule and expiry states
          setSchedule(!!response.startTime);
          setExpiry(!!response.expireTime);

          // Parse and set schedule date and time
          if (response.startTime) {
            const d = dayjs(response.startTime);
            setScheduleDate(d.format('YYYY-MM-DD'));
            setScheduleTime(d.format('HH:mm'));
          } else {
            setScheduleDate('');
            setScheduleTime('');
          }

          // Parse and set expiry date and time
          if (response.expireTime) {
            const d = dayjs(response.expireTime);
            setExpiryDate(d.format('YYYY-MM-DD'));
            setExpiryTime(d.format('HH:mm'));
          } else {
            setExpiryDate('');
            setExpiryTime('');
          }

          const actions = parsedData.actions;
          if (actions) {
            setActiveTab(
              actions.type === 'button'
                ? ActionType.BUTTON
                : actions.type === 'text'
                  ? ActionType.INLINE_LINK
                  : actions.type === 'both'
                    ? ActionType.BOTH
                    : ActionType.NONE,
            );

            if (actions.button) {
              setButtonText(actions.button.text || '');
              setButtonLink(actions.button.url || '');
            }

            if (actions.link) {
              setLinkText(actions.link.text || '');
              setLinkUrl(actions.link.url || '');
            }
          }
        } catch (error) {
          console.error('Failed to fetch system message:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    if (open) {
      fetchMessageData(); // Fetch data when the dialog opens
    }
  }, [open, selectedMessage, reset, setValue]);

  const formData = watch();

  const { setRefetchData } = useRefetchData();
  const updateSystemMessage = useUpdateSystemMessage({
    mutationConfig: {
      onSuccess: () => {
        toast.success('The system message updated sucessfully!');

        setRefetchData();
        onClose();
      },
      onError: (error: any) => {
        console.error('Failed to update system message:', error);
      },
    },
  });

  const admin = getAdminAI();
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

  // Generate the updated HTML
  const { html, jsonPayload } = generateBannerHtml({
    type: (() => {
      switch (formData.messageType) {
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
    title: formData.title,
    content: formData.content,
    cta: {
      buttonLabel: buttonText,
      buttonLink: buttonLink,
      linkText: linkText,
      linkUrl: linkUrl,
    },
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
    onCancel: () => {
      console.log('Cancel button clicked');
    },
  });

  const validateDateTime = (
    type: 'schedule' | 'expiry',
    dateValue: string,
    timeValue: string,
  ) => {
    const now = dayjs();

    let newErrors: DateErrors = {};

    // 1. If either date or time is missing, show required error
    if (!dateValue) {
      newErrors[`${type}Date`] = `Please fill ${type} date.`;
    }
    if (!timeValue) {
      newErrors[`${type}Time`] = `Please fill ${type} time.`;
    }

    // 2. Only if both are present, check for "in the past"
    if (dateValue && timeValue) {
      const combined = dayjs(`${dateValue}T${timeValue}`);
      if (combined.isBefore(now, 'minute')) {
        newErrors[`${type}Date`] =
          'Date and time cannot be in the past. Please select a future date and time.';
        newErrors[`${type}Time`] =
          'Date and time cannot be in the past. Please select a future date and time.';
      }
    }

    // 3. If expiry, check that expiry is after schedule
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
      // Remove old errors for this type
      [`${type}Date`]: undefined,
      [`${type}Time`]: undefined,
      ...(type === 'expiry'
        ? { expiryDate: undefined, expiryTime: undefined }
        : {}),
      // Add new errors
      ...newErrors,
    }));

    return !Object.keys(newErrors).length;
  };

  const onSubmit = (data: SystemMessageFormData) => {
    // Combine schedule date and time into ISO format
    const startTime =
      schedule && scheduleDate && scheduleTime
        ? new Date(`${scheduleDate}T${scheduleTime}:00Z`).toISOString()
        : null;

    // Combine expiry date and time into ISO format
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

      // Expiry validation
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

      // Expiry must be after schedule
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

    // Update the content field with the generated HTML
    data.content = JSON.stringify(jsonPayload, null, 2);

    // Show error if schedule is true but date or time is missing
    if (schedule && (!scheduleDate || !scheduleTime)) {
      toast.error('Please fill schedule date and time.');
      return;
    }

    // Show error if expiry is true but date or time is missing
    if (expiry && (!expiryDate || !expiryTime)) {
      toast.error('Please fill expiry date and time.');
      return;
    }

    updateSystemMessage.mutate({
      id: selectedMessage?.id, // Pass the message ID for the update
      data: {
        ...data,
        title: data.title.trim(),
        startTime,
        expireTime,
        status,
        modifiedBy: admin?.id, // Include the admin ID for tracking
        modifiedDate: new Date().toISOString(), // Generate the current date and time in ISO format
      },
    });
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case ActionType.INLINE_LINK:
        return (
          <Grid
            container
            rowSpacing={1}
            className="mt-2 !mb-0"
            columnSpacing={{ xs: 1, sm: 2, md: 2 }}
          >
            <Grid size={{ xs: 12, sm: 4, md: 4.5, lg: 4.5, xl: 4.5 }}>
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
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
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
            <Grid size={{ xs: 12, sm: 4, md: 4.5, lg: 4.5, xl: 4.5 }}>
              <div className="form-group">
                <label className="form-label">
                  Link Url{' '}
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                </label>
                <TextField
                  type="text"
                  autoComplete="off"
                  placeholder="Enter URL or Internal Path"
                  size="small"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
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
            <Grid size={{ xs: 12, sm: 4, md: 4.5, lg: 4.5, xl: 4.5 }}>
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
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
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
            <Grid size={{ xs: 12, sm: 4, md: 4.5, lg: 4.5, xl: 4.5 }}>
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
                  value={buttonLink}
                  onChange={(e) => setButtonLink(e.target.value)}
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
            <Grid size={{ xs: 12, sm: 4, md: 4.5, lg: 4.5, xl: 4.5 }}>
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
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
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
            <Grid size={{ xs: 12, sm: 4, md: 4.5, lg: 4.5, xl: 4.5 }}>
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
                  value={buttonLink}
                  onChange={(e) => setButtonLink(e.target.value)}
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
            <Grid size={{ xs: 12, sm: 4, md: 3, lg: 4.5, xl: 4.5 }}>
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
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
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
            <Grid size={{ xs: 12, sm: 4, md: 4.5, lg: 4.5, xl: 4.5 }}>
              <div className="form-group">
                <label className="form-label">
                  Link Url{' '}
                  <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
                </label>
                <TextField
                  type="text"
                  autoComplete="off"
                  placeholder="Enter URL or Internal Path"
                  size="small"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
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

  const handleScheduleChange = () => {
    setSchedule(!schedule);
  };
  const handleExpiryChange = () => {
    setExpiry(!expiry);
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
        { label: 'Cancel', onClick: onClose, variant: 'dark' },
        {
          label: 'Save & Publish Message',
          onClick: handleSubmit(onSubmit),
          variant: 'primary',
        },
      ]}
    >
      {/* <MuiDialog
      title="Edit System Message"
      open={open}
      onClose={onClose}
      actions={[
        { label: 'Cancel', onClick: onClose, variant: 'dark' },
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
                  setValue('messageType', e.target.value);
                }}
                error={!!errors.messageType}
                placeholder="Select Message Type"
                searchConfig={{
                  placeholder: 'Search message type',
                }}
              />

              {errors.messageType && (
                <p style={{ color: 'red', fontSize: '12px' }}>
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
                  onChange={(value: string) => setValue('content', value)}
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
                <p style={{ color: 'red', fontSize: '12px' }}>
                  {errors.content?.message}
                </p>
              )}
            </div>
          </Grid>

          <div className="flex flex-col gap-3 my-2">
            <p>Add Action Button or Link</p>

            {/* Tabs Navigation */}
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
                          scrollbarWidth: 'none', // Firefox
                          msOverflowStyle: 'none', // IE/Edge
                        },
                        '.MuiMultiSectionDigitalClockSection-root::-webkit-scrollbar':
                          {
                            display: 'none', // Chrome, Safari, Edge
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

                        // Also validate expiry-after-schedule
                        if (expiryDate && expiryTime) {
                          validateDateTime('expiry', expiryDate, expiryTime);
                        }
                      }}
                      slotProps={{
                        textField: {
                          error: !!dateErrors.scheduleTime,
                          // helperText: dateErrors.scheduleTime,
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
                              minWidth: 60, // or more, adjust as needed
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
                checked={expiry}
                className="!p-1"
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
                              minWidth: 60, // or more, adjust as needed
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

export default EditSystemMessageDialog;
