import { zodResolver } from '@hookform/resolvers/zod';
/* eslint-disable react/no-unescaped-entities */
import {
  Button,
  Chip,
  FormHelperText,
  Grid2 as Grid,
  InputAdornment,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import React, { useState, useRef, useCallback, useEffect } from 'react';
import 'quill/dist/quill.snow.css';
import { useForm } from 'react-hook-form';
import ReactQuill from 'react-quill';
import { toast } from 'react-toastify';
import * as z from 'zod';

import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { getAdminAI } from '@/lib/auth';
import { API_BASE_URL, getData } from '@/services/apiservices';
import { emailSchema } from '@/utils/common-validation';

import AddAttachments from '../../../../assets/AddAttachments.svg';
import BrowseFiles from '../../../../assets/BrowseFiles.svg';
import FilterCaret from '../../../../assets/FilterCaret.svg';
import CloseRedIcon from '../../../../assets/RedClose.svg';
import { useSendMail } from '../api/send-mail';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

type EmailFormData = z.infer<typeof emailSchema>;
interface UserData {
  tblUserId?: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  mobileNumber?: string;
  phone?: string;
  tenantName: string;
}

interface AddUserDialogProps {
  open: boolean;
  onClose: () => void;
  userData?: UserData;
}

const SendMailDialog: React.FC<AddUserDialogProps> = ({
  open,
  onClose,
  userData,
}) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imgUrl, setImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>('');
  const [isDragging, setIsDragging] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      template: '',
      subject: '',
      body: '',
    },
  });

  const formData = watch();
  const tenantName = userData?.tenantName;
  const firstName = userData?.firstName;
  const lastName = userData?.lastName;
  const sendMail = useSendMail({
    mutationConfig: {
      onSuccess: () => {
        toast.success('Email sent successfully!');

        onClose();
      },
    },
    endPoint: tenantName ? 'send-tenant-emails' : 'send-user-emails',
  });

  const onSubmit = (data: EmailFormData) => {
    sendMail.mutate({
      data: {
        ToEmail: userData?.emailAddress,
        Subject: data.subject.trim(),
        Body: data.body,
        AttachFiles: imageFile,
      },
    });
  };

  const admin = getAdminAI();
  const [templateList, setTemplateList] = useState<any>([]);
  console.log(templateList);
  useEffect(() => {
    (async () => {
      try {
        const responseLocation: any = await getData(
          'staff',
          `/get-look-up?LookUpTypeId=${tenantName ? 'F5838B40-EA60-40F9-8144-AB3A72400D7F' : 'E77CC32F-5ADD-44BF-AF98-06B6BFEA5589'}`, //16 // 13
        );
        setTemplateList(responseLocation);
      } catch (err: any) {
        console.error(err);
      }
    })();
  }, []);
  const processFile = (file: File) => {
    if (file) {
      const validFileTypes = [
        'image/svg+xml',
        'image/png',
        'image/jpeg',
        'image/gif',
      ];
      const maxSizeInBytes = 10 * 1024 * 1024;
      if (file.size >= maxSizeInBytes) {
        setErrorMessage('File size must be less than 10MB.');
        return;
      }
      if (!validFileTypes.includes(file.type)) {
        setErrorMessage(
          'Invalid file type. Please upload SVG, PNG, JPG, or GIF.',
        );
        return;
      }
      const img = new Image();
      const reader = new FileReader();

      reader.onload = () => {
        img.src = reader.result as string;

        img.onload = () => {
          const { width, height } = img;
          if (width > 800 || height > 400) {
            setErrorMessage('Image dimensions should not exceed 800x400px.');
            return;
          }
          setImageFile(file);
          setImageUrl(reader.result as string);
          setErrorMessage(null);
        };
      };

      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleRemoveProfilePic = () => {
    // setFormData({ ...formData, logo: '' });
    setImageFile(null);
    setImageUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Drag and drop handlers
  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isDragging) {
        setIsDragging(true);
      }
    },
    [isDragging],
  );

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  }, []);

  const allTemplateListOptions = templateList.map((s: any) => ({
    label: s.name.split('###')[0],
    value: s.name,
  }));

  return (
    <PrimaryOffCanvas
      title={
        tenantName
          ? `Send Email to ${tenantName}`
          : `Send Email to ${firstName} ${lastName}`
      }
      open={open}
      onClose={onClose}
      width="xl"
      actions={[
        { label: 'Cancel', onClick: onClose, variant: 'dark' },
        {
          label: sendMail.isPending ? 'Loading...' : 'Send Email',
          onClick: handleSubmit(onSubmit),
          variant: 'primary',
          disabled: sendMail.isPending,
        },
      ]}
    >
      {/* // <MuiDialog
    //   title={
    //     tenantName
    //       ? `Send Email to ${tenantName}`
    //       : `Send Email to ${firstName} ${lastName}`
    //   }
    //   open={open}
    //   className="wide-dialog"
    //   onClose={onClose}
    //   actions={[
    //     { label: 'Cancel', onClick: onClose, variant: 'dark' },
    //     {
    //       label: sendMail.isPending ? 'Loading...' : 'Send Email',
    //       onClick: handleSubmit(onSubmit),
    //       variant: 'primary',
    //       disabled: sendMail.isPending,
    //     },
    //   ]}
    // >*/}
      <div className="form-container">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group ">
              <label className="form-label">
                Template
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>

              {/* <SearchableSelect
                name="template"
                options={allTemplateListOptions}
                value={formData.template}
                onChange={(e) => {
                  const selectedTemplate = templateList.find(
                    (item: any) => item.name === e.target.value,
                  );
                  setValue('template', e.target.value.split('###')[0]); // Update template
                  setValue(
                    'body',
                    selectedTemplate?.name.split('###')[1] || '',
                  ); // Auto-fill body
                }}
                error={!!errors.template}
                placeholder=" Select Template"
              /> */}

              <Select
                type="text"
                color="info"
                displayEmpty
                sx={{
                  height: '50px',
                  borderRadius: 2,
                  marginTop: 1,
                  '& .MuiInputBase-root': {
                    borderRadius: '10px',
                  },
                }}
                className="select-button"
                size="small"
                {...register('template')}
                value={formData.template}
                onChange={(e) => {
                  const selectedTemplate = templateList.find(
                    (item: any) => item.name === e.target.value,
                  );
                  setValue('template', e.target.value.split('###')[0], {
                    shouldValidate: true,
                  }); // Update template
                  setValue(
                    'body',
                    selectedTemplate?.name.split('###')[1] || '',
                    {
                      shouldValidate: true,
                    },
                  ); // Auto-fill body
                }}
                error={!!errors.template}
                // helperText={errors.template?.message}
                renderValue={(selected: string) => {
                  if (!selected) {
                    return (
                      <span className="text-start text-gray-500">
                        Select Template
                      </span>
                    );
                  }
                  return selected.split('###')[0];
                }}
                IconComponent={(props) => (
                  <button {...props} onClick={(e) => e.stopPropagation()}>
                    <img
                      src={FilterCaret}
                      alt="dropdown"
                      style={{ cursor: 'pointer' }}
                    />
                  </button>
                )}
              >
                <MenuItem value="" disabled>
                  Select Template
                </MenuItem>
                {templateList.map((value: any, index: any) => (
                  <MenuItem key={index} value={value.name}>
                    {value.name.split('###')[0]}
                  </MenuItem>
                ))}
              </Select>
              {errors.template && (
                <FormHelperText error>
                  {errors.template?.message}
                </FormHelperText>
              )}
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group">
              <label className="form-label">
                Send To
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <TextField
                type="text"
                color="info"
                autoComplete="off"
                size="small"
                name="lastName"
                slotProps={{
                  htmlInput: {
                    maxLength: 31,
                  },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Chip
                          label={
                            tenantName
                              ? `${tenantName}`
                              : `${firstName} ${lastName}`
                          }
                          color="default"
                          sx={{
                            height: '30px',
                            fontSize: '16px',
                            marginLeft: '15px',
                            padding: '0 8px',
                            maxWidth: '200px',
                            borderRadius: '10px',
                            backgroundColor: '#F8F8F8',

                            textOverflow: 'ellipsis',
                            '& .MuiChip-label': {
                              color: '#01ADEF',
                              paddingLeft: '4px',

                              paddingRight: '4px',
                            },
                            '& .MuiChip-deleteIcon': {
                              width: '15px',
                              height: '15px',
                            },
                          }}
                          deleteIcon={<img src={CloseRedIcon} alt="close" />}
                        />
                      </InputAdornment>
                    ),
                  },
                }}
                onMouseDown={(e) => e.preventDefault()}
              />
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
            <div className="form-group">
              <label className="form-label">
                From
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <TextField
                type="email"
                autoComplete="off"
                placeholder="Marin Vanture"
                size="small"
                name="email"
                slotProps={{ htmlInput: { maxLength: 31 } }}
                disabled
                value={`${admin?.firstName} ${admin?.lastName}`}
              />
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
            <div className="form-group">
              <label className="form-label">
                From Email Address
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <TextField
                type="text"
                autoComplete="off"
                placeholder="admin@marinvanture.com"
                size="small"
                name="phone"
                disabled
                value={admin?.emailAddress}
              />
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
            <div className="form-group">
              <label className="form-label">
                Subject
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <TextField
                autoComplete="off"
                type="text"
                placeholder="Reminder to complete your enrolment"
                size="small"
                {...register('subject')}
                error={!!errors.subject}
              />
              {errors.subject && (
                <FormHelperText error>{errors.subject?.message}</FormHelperText>
              )}
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
            <div className="form-group">
              <label className="form-label">
                Reply to
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <TextField
                type="text"
                autoComplete="off"
                placeholder="admin@marinvanture.com"
                size="small"
                name="replyTo"
                disabled
                value={admin?.emailAddress}
              />
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group ">
              <label className="form-label" htmlFor="name">
                Body
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>
              </label>
              <div
                className={`custom-quill-container ${errors.body ? 'quill-error' : ''}`}
              >
                {' '}
                <ReactQuill
                  theme="snow"
                  value={watch('body')}
                  onChange={(value: string) => {
                    setValue('body', value, { shouldValidate: true });
                    trigger('body'); // 🧠 force validation manually
                  }}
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
                  className="mb-20 h-40"
                />{' '}
              </div>
              {errors.body && (
                <FormHelperText
                  style={{
                    marginTop: '-30px',
                  }}
                  error
                >
                  {' '}
                  {errors.body?.message}
                </FormHelperText>
              )}
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="inner-form-section">
              {/* <h5>Upload attachment</h5> */}
              <label className="form-label">
                Upload attachment
                {/* <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '} */}
              </label>

              <div className="MuiGrid-container">
                <div className="form-group">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".svg,.png,.jpg,.jpeg,.gif"
                    style={{ display: 'none' }}
                  />
                  <div
                    className="file-upload-container bg-white"
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        height: '100%',
                        padding: '0',
                      }}
                    >
                      {imgUrl ? (
                        <img
                          className="file-upload-img"
                          alt="uploaded profile"
                          src={imgUrl}
                        />
                      ) : (
                        <Button
                          sx={{
                            fontFamily: 'DM Sans, sans-serif',
                            background: '#F3F3F3',
                            color: '#222',
                            height: '80px',
                            fontWeight: 600,
                            borderRadius: '10px',
                          }}
                          onClick={handleButtonClick}
                        >
                          <img src={BrowseFiles} alt="Browse Files" />
                        </Button>
                      )}

                      <div className="file-upload-name">
                        <span
                          tabIndex={0}
                          onClick={handleButtonClick}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              handleButtonClick();
                            }
                          }}
                          role="button"
                        >
                          Drag and Drop file here
                        </span>
                        {imgUrl && (
                          <span
                            tabIndex={0}
                            onClick={handleRemoveProfilePic}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                handleRemoveProfilePic();
                              }
                            }}
                            role="button"
                            style={{ color: 'red', marginLeft: '12px' }}
                          >
                            Remove Photo
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      cursor: 'pointer',
                    }}
                  >
                    <button
                      onClick={handleButtonClick}
                      style={{
                        marginRight: '19px',
                        marginTop: '-120px',
                        zIndex: 1,
                      }}
                    >
                      <img
                        src={AddAttachments}
                        alt="Attachment Icon"
                        style={{
                          width: '18px',
                          height: '18px',
                        }}
                      />
                    </button>
                  </div>
                  {errorMessage && (
                    <FormHelperText error>{errorMessage}</FormHelperText>
                  )}
                </div>
              </div>
            </div>
          </Grid>
        </Grid>
      </div>
      {/* // </MuiDialog> */}
    </PrimaryOffCanvas>
  );
};

export default SendMailDialog;
