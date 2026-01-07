/* eslint-disable react/no-unescaped-entities */
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Chip,
  FormHelperText,
  Grid2 as Grid,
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
import { Tenant } from '@/types/admin-components-types';
import { emailSchema } from '@/utils/common-validation';

import AddAttachments from '../../../../assets/AddAttachments.svg';
import BrowseFiles from '../../../../assets/BrowseFiles.svg';
import FilterCaret from '../../../../assets/FilterCaret.svg';
import CloseRedIcon from '../../../../assets/RedClose.svg';
import { useSendMail } from '../api/send-mail';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
interface UserData {
  tblUserId: string;
  firstName: string;
  lastName: string;
  emailAddress: string;
  phone: string;
  tenantId: string;
  tenantName: string;
}
type EmailFormData = z.infer<typeof emailSchema>;
interface AddUserDialogProps {
  open: boolean;
  onClose: () => void;
  userData?: UserData;
  selectedEmails?: string;
  selectedNames?: string;
  selectedUser: Tenant[];
}

const SendBulkOrganisationMailDialog: React.FC<AddUserDialogProps> = ({
  open,
  onClose,
  selectedUser,
}) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [selectedOrganisation, setSelectedOrganisation] = useState<Tenant[]>(
    [],
  );
  const [imgUrl, setImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>('');
  const [isDragging, setIsDragging] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      template: '',
      subject: '',
      body: '',
    },
  });

  const formData = watch(); // Get form d
  const sendMail = useSendMail({
    mutationConfig: {
      onSuccess: () => {
        toast.success('Email sent successfully!');
        onClose();
      },
    },
    endPoint: 'send-tenant-emails',
  });
  useEffect(() => {
    setSelectedOrganisation(selectedUser);
  }, [selectedUser]);
  const [templateList, setTemplateList] = useState<any>([]);
  console.log(templateList);
  useEffect(() => {
    (async () => {
      try {
        const responseLocation: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=F5838B40-EA60-40F9-8144-AB3A72400D7F', //16
        );
        setTemplateList(responseLocation);
      } catch (err: any) {
        console.error(err);
      }
    })();
  }, []);
  const handleRemove = (i: number) => {
    if (selectedOrganisation.length > 1) {
      setSelectedOrganisation((prev) =>
        prev.filter((item) => item.tenantId !== i),
      );
    }
  };

  const getAdmin = getAdminAI();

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
      console.log(imageFile);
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
  const onSubmit = (data: EmailFormData) => {
    sendMail.mutate({
      data: {
        ToEmail: selectedOrganisation
          .map((item) => item.emailAddress)
          .join(','),
        Subject: data.subject.trim(),
        Body: data.body,
        AttachFiles: imageFile,
      },
    });
  };

  const allTemplateListOptions = templateList.map((s: any) => ({
    label: s.name.split('###')[0],
    value: s.name,
  }));

  return (
    <PrimaryOffCanvas
      title="Send Email to Selected Organisations"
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
      {/* <MuiDialog
        title="Send Email to Selected Organisations"
        open={open}
        onClose={onClose}
        className="wide-dialog"
        actions={[
          { label: 'Cancel', onClick: onClose, variant: 'dark' },
          {
            label: sendMail.isPending ? 'Loading...' : 'Send Email',
            onClick: handleSubmit(onSubmit),
            variant: 'primary',
            disabled: sendMail.isPending,
          },
        ]}
      > */}
      <div className="form-container">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
            <div className="form-group ">
              <label className="form-label">
                Select Email Template
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>

              {/* <SearchableSelect
                name="template"
                options={allTemplateListOptions}
                value={formData.template}
                onChange={(e: any) => {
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
                Selected Organisation(s)
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <div
                style={{
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  padding: '10px',
                  minHeight: '40px',
                  maxHeight: '120px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignContent: 'flex-start',
                  gap: '8px',
                  overflowY: 'scroll',
                  msOverflowStyle: 'none',
                  scrollbarWidth: 'none',
                }}
              >
                {selectedOrganisation?.map((item, index) => (
                  <Chip
                    key={index}
                    label={item.tenantName}
                    color="default"
                    sx={{
                      height: '30px',
                      fontSize: '16px',
                      borderRadius: '10px',
                      backgroundColor: '#F8F8F8',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '',
                      '& .MuiChip-label': {
                        color: '#01ADEF',
                        paddingLeft: '8px',
                        paddingRight: '10px',
                      },
                      '& .MuiChip-deleteIcon': {
                        width: '15px', // Increase delete icon width
                        height: '15px', // Increase delete icon height
                        marginTop: '-2px',
                      },
                    }}
                    deleteIcon={<img src={CloseRedIcon} alt="close" />}
                    onDelete={() => handleRemove(item.tenantId)}
                  />
                ))}
              </div>
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <div className="form-group">
              <label className="form-label">
                Sender Name
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <TextField
                type="email"
                autoComplete="off"
                placeholder="Enter your Email Address"
                size="small"
                name="email"
                slotProps={{
                  htmlInput: {
                    maxLength: 31,
                  },
                }}
                disabled
                value={`${getAdmin?.firstName} ${getAdmin?.lastName}`}
              />
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <div className="form-group">
              <label className="form-label">
                Sender Email
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <TextField
                type="text"
                autoComplete="off"
                placeholder="Enter your Contact Phone Number"
                size="small"
                name="emailAddress"
                disabled
                value={getAdmin?.emailAddress}
              />
            </div>
          </Grid>

          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <div className="form-group">
              <label className="form-label">
                Email Subject Line
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <TextField
                type="text"
                autoComplete="off"
                placeholder="Enter subject"
                size="small"
                {...register('subject')}
                error={!!errors.subject}
              />
              {errors.subject && (
                <FormHelperText error>{errors.subject?.message}</FormHelperText>
              )}
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12, lg: 6, xl: 6 }}>
            <div className="form-group">
              <label className="form-label">
                Reply-To Address
                <span style={{ color: 'red', marginLeft: '2px' }}>*</span>{' '}
              </label>
              <TextField
                type="text"
                autoComplete="off"
                placeholder="Enter reply-to address"
                size="small"
                name="replyTo"
                disabled
                value={getAdmin?.emailAddress}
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
                <ReactQuill
                  theme="snow"
                  value={watch('body')}
                  onChange={(value: string) =>
                    setValue('body', value, {
                      shouldValidate: true,
                    })
                  }
                  modules={{
                    toolbar: [
                      [{ header: [1, 2, 3, 4, 5, 6, false] }],
                      // [{ size: ['12', '14', '16', '18', '20', '24', '30'] }],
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
                  className="mb-20 h-40 "
                />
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
            </div>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 12, lg: 12, xl: 12 }}>
            <div className="inner-form-section">
              <h5>Add Attachment(s)</h5>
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
                          Drag & Drop File Here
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
      {/* </MuiDialog> */}
    </PrimaryOffCanvas>
  );
};

export default SendBulkOrganisationMailDialog;
