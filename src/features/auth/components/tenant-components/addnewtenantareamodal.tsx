import {
  CircularProgress,
  FormHelperText,
  Grid,
  InputAdornment,
  MenuItem,
  Modal,
  Select,
  SelectChangeEvent,
  TextField,
  Tooltip,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import CustomColorPickerTextField from '@/components/ui/color-selector/color-selector';
import { PRESET_COLORS } from '@/constants/presetColors';
import { getUserAI } from '@/lib/auth';
import { API_BASE_URL, postData } from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import RatioIcon from '../../../../assets/complienceRtioIcon.svg';
import DeleteTagIcon from '../../../../assets/DeleteTagIcons.svg';
import FilterCaret from '../../../../assets/FilterCaret.svg';
import globalCrossIcon from '../../../../assets/globalCrossIcon.svg';
import IconTooltip from '../../../../assets/IconTooltip.svg';
import multiUser from '../../../../assets/multiUserIcon.svg';
import AreaName from '../../../../assets/suburbIcon.svg';
import ColorPickerTextField from '../../../../components/ui/color-picker/colorpickertextfield';
import { useAPITrigger } from '../staff-components/reuseablestores';

import classes from './TenantRegistrationMain.module.css';

interface FormFields {
  tenantAreaId: any;
  businessLocation: any;
  areaName: string;
  areaCapacity: string;
  complianceRatio: string;
  status: string;
  tagswithColors: any;
  color: string;
  reqQualification: string;
}

interface Tags {
  tag: string;
  color: string;
}

export const TenantRegistrationAreaModal = ({
  open,
  setOpen,
  selectedArea,
  modalType,
  allLocations,
}: {
  open: boolean;
  setOpen: any;
  selectedArea: any;
  modalType: any;
  allLocations: any;
}) => {
  let errorMessage = '';
  const [loading, setLoading] = useState(false);
  const id = getUserAI();
  const { changeValue } = useAPITrigger();
  const [tagError, setTagError] = useState('');

  const [allvalue, setAllvalue] = useState<Tags[]>([]);
  const [color, setColor] = useState('#FFEBEE');
  const [areaColor, setAreaColor] = useState('#FFEBEE');

  const [formData, setFormData] = useState<FormFields>({
    tenantAreaId: 0,
    businessLocation: '',
    areaName: '',
    areaCapacity: '',
    complianceRatio: '',
    status: '1',
    tagswithColors: '',
    color: '',
    reqQualification: '',
  });

  interface Qualification {
    reqQualification: string;
    id: number;
  }

  const qualifications: Qualification[] = [
    { reqQualification: 'Bachelor of Science (B.Sc.)', id: 1 },
    { reqQualification: 'Master of Science (M.Sc.)', id: 2 },
    { reqQualification: 'Doctor of Philosophy (Ph.D.)', id: 3 },
    { reqQualification: 'Bachelor of Arts (B.A.)', id: 4 },
    { reqQualification: 'Master of Business Administration (MBA)', id: 5 },
    { reqQualification: 'Certified Public Accountant (CPA)', id: 6 },
    { reqQualification: 'Project Management Professional (PMP)', id: 7 },
    {
      reqQualification:
        'Certified Information Systems Security Professional (CISSP)',
      id: 8,
    },
    { reqQualification: 'Registered Nurse (RN)', id: 9 },
    { reqQualification: 'Certified Financial Planner (CFP)', id: 10 },
    { reqQualification: 'Law Degree (JD)', id: 11 },
  ];
  const [errors, setErrors] = useState<Partial<FormFields>>({});

  useEffect(() => {
    if (modalType === 'edit') {
      console.log(selectedArea);
      setFormData({
        ...selectedArea,
        tagswithColors: '',
        businessLocation: selectedArea.tenantLocationId,
      });

      setAllvalue(selectedArea.addTagAndColors);
    } else {
      setFormData({
        tenantAreaId: 0,
        businessLocation: '',
        areaName: '',
        areaCapacity: '',
        complianceRatio: '',
        status: '1',
        tagswithColors: '',
        color: '',
        reqQualification: '',
      });
      setAllvalue([]);
    }
  }, [open, modalType]);

  const handleChangeSelect = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;
    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    // validateField(fieldName, value);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    validateField(fieldName, value);
  };

  const handleRemove = (event: any, index: any) => {
    event.preventDefault();
    const oldValues = [...allvalue];
    oldValues.splice(index, 1);
    setAllvalue(oldValues);
  };

  const validateField = (name: keyof FormFields, value: string) => {
    switch (name) {
      case 'businessLocation':
        if (!value) {
          errorMessage = 'Business Location is required';
        }
        break;
      case 'areaName':
        if (!value) {
          errorMessage = 'Area Name is required';
        }
        break;
      case 'areaCapacity':
        if (!value) {
          errorMessage = 'Area Capacity is required';
        } else if (isNaN(Number(value))) {
          errorMessage = 'Area Capacity must be a number';
        }
        break;
      case 'complianceRatio':
        if (!value) {
          errorMessage = 'Compliance Ratio is required';
        } else if (isNaN(Number(value))) {
          errorMessage = 'Compliance Ratio must be a number';
        }
        break;
      case 'reqQualification':
        if (!value) {
          errorMessage = 'Req Qualification is required';
        }
        break;
      case 'status':
        if (!value) {
          errorMessage = 'Status is required';
        }
        break;
      default:
        break;
    }

    // if (allvalue.length === 0) {
    //   setTagError('Tags with Colors are required');
    // } else {
    //   setTagError('');
    // }
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: errorMessage,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // const isValid = Object.keys(formData).every((key) => {
    //   const fieldName = key as keyof FormFields;
    //   console.log(formData[fieldName]);

    //   validateField(fieldName, formData[fieldName]);
    //   return !errors[fieldName];
    // });
    // console.log(errorMessage, isValid);
    // if (errorMessage.length === 0 && isValid) {

    const newErrors: Partial<FormFields> = {};
    let newErrorsTag: any;
    const fieldsToValidate: (keyof FormFields)[] = [
      'businessLocation',
      'areaName',
      'areaCapacity',
      'complianceRatio',
      'reqQualification',
      'status',
      'tagswithColors',
    ];

    // Validate only the specified fields
    fieldsToValidate.forEach((field) => {
      const value = formData[field];

      let errorMessage = '';

      switch (field) {
        case 'businessLocation':
          if (!value) errorMessage = 'Business Location is required';
          break;
        case 'areaName':
          if (!value) errorMessage = 'Area Name is required';
          break;
        case 'areaCapacity':
          if (!value) errorMessage = 'Area Capacity is required';
          else if (isNaN(Number(value)))
            errorMessage = 'Area Capacity must be a number';
          break;
        case 'complianceRatio':
          if (!value) errorMessage = 'Compliance Ratio is required';
          else if (isNaN(Number(value)))
            errorMessage = 'Compliance Ratio must be a number';
          break;
        case 'reqQualification':
          if (!value) errorMessage = 'Required Qualification is required';
          break;
        case 'status':
          if (!value) errorMessage = 'Status is required';
          break;
      }

      if (errorMessage) newErrors[field] = errorMessage;
    });
    // let tagError = '';
    // if (allvalue.length === 0) {
    //   tagError = 'Tags with Colors are required';
    //   // errorMessage = 'Tags with Colors are required';
    // }
    // if (tagError) newErrorsTag = tagError;
    // setTagError(newErrorsTag);
    // setErrors(newErrors);

    // Stop API call if there are validation errors
    if (Object.keys(newErrors).length > 0) {
      toast.error('Please fill in all required fields.');
      return;
    }
    // if (tagError.length !== 0) {
    //   toast.error('Please fill in all required fields.');
    //   return;
    // }
    // Additional validation for Tags with Colors
    // if (allvalue.length === 0) {
    //   newErrors.tagswithColors = 'Tags with Colors are required';
    // }

    setErrors(newErrors);

    // Stop API call if there are validation errors
    if (Object.keys(newErrors).length > 0) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    (async () => {
      try {
        const response: any = await postData('tenant', `/api/Tenant/save-area`, {
          tenantAreaId: formData.tenantAreaId,
          tenantId: id?.tenantId,
          areaName: formData.areaName,
          areaCapacity: formData.areaCapacity,
          complianceRatio: formData.complianceRatio,
          status: formData.status,
          createdBy: id?.id,
          modifiedBy: id?.id,
          tenantLocationId: formData.businessLocation,
          addTagAndColors: allvalue
            .map((value: any) => `${value.tag[0]}-${value.color}`)
            .join(','),
          reqQualification: formData.reqQualification,
        });

        setFormData({
          tenantAreaId: 0,
          businessLocation: '',
          areaName: '',
          areaCapacity: '',
          complianceRatio: '',
          status: '1',
          tagswithColors: '',
          color: '',
          reqQualification: '',
        });
        setAllvalue([]);
        console.log(response);
        toast.success('Area Added Successfully!');
        setLoading(false);
        changeValue((prev: any) => prev + 1);
        setOpen(false);
      } catch (err) {
        console.log(err);
        setLoading(false);
        toast.error('Something went wrong!');
      }
    })();
    // } else {
    //   toast.error('Please check all required fields!');
    // }
  };

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      aria-labelledby="parent-modal-title"
      aria-describedby="parent-modal-description"
    >
      <div className="popup-box">
        <div className="popup-header">
          <h3>{modalType === 'edit' ? `Update Area` : 'Add Area'}</h3>
          <button
            className="popup-close"
            onClick={() => {
              setFormData({
                tenantAreaId: 0,
                businessLocation: '',
                areaName: '',
                areaCapacity: '',
                complianceRatio: '',
                status: '1',
                tagswithColors: '',
                color: '',
                reqQualification: '',
              });
              setAllvalue([]);
              setErrors({});
              setOpen(false);
            }}
          >
            <img src={globalCrossIcon} alt="globalCrossIcon" />
          </button>
        </div>
        <div className="popup-body">
          <div className="popup-form">
            <form>
              <div className="form-container">
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                >
                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="#tenantArea" className="form-label">
                        Business Location<span style={{ color: 'red' }}>*</span>{' '}
                        <Tooltip title="Enter Business Location" arrow>
                          <span
                            style={{
                              margin: '0px 0px 5px 5px',
                              display: 'inline-block',
                              verticalAlign: 'middle',
                            }}
                          >
                            <img
                              src={IconTooltip}
                              alt="info-button"
                              style={{ width: '14px', height: '14px' }}
                            />
                          </span>
                        </Tooltip>
                      </label>
                      <Select
                        disabled={loading}
                        type="text"
                        color="info"
                        displayEmpty
                        size="small"
                        name="businessLocation"
                        value={formData.businessLocation || ''}
                        error={!!errors.businessLocation}
                        onChange={handleChangeSelect}
                        IconComponent={() => (
                          <img
                            style={{ marginRight: '18px' }}
                            src={FilterCaret}
                            alt="industry-award"
                          />
                        )}
                      >
                        <MenuItem value="" disabled>
                          Select Business Location
                        </MenuItem>
                        {allLocations.map((value: any, index: any) => {
                          return (
                            <MenuItem
                              key={index}
                              value={value.tenantLocationId}
                            >
                              {value.locationName}
                            </MenuItem>
                          );
                        })}
                      </Select>
                      <FormHelperText error>
                        {errors.businessLocation}
                      </FormHelperText>
                    </div>
                  </Grid>
                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="#tenantArea" className="form-label">
                        Area Name<span style={{ color: 'red' }}>*</span>{' '}
                        <Tooltip title="Enter Area Name" arrow>
                          <span
                            style={{
                              margin: '0px 0px 5px 5px',
                              display: 'inline-block',
                              verticalAlign: 'middle',
                            }}
                          >
                            <img
                              src={IconTooltip}
                              alt="info-button"
                              style={{ width: '16px', height: '16px' }}
                            />
                          </span>
                        </Tooltip>
                      </label>
                      <TextField
                        disabled={loading}
                        inputProps={{ maxLength: 30 }}
                        type="text"
                        color="info"
                        autoComplete="false"
                        placeholder="Enter Area Name"
                        size="small"
                        name="areaName"
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <img alt="micro" src={AreaName} />
                            </InputAdornment>
                          ),
                          autoComplete: 'new-password',
                        }}
                        value={formData.areaName}
                        onChange={handleChange}
                        error={!!errors.areaName}
                        helperText={errors.areaName}
                      />
                    </div>
                  </Grid>

                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="#tenantArea" className="form-label">
                        Area Capacity<span style={{ color: 'red' }}>*</span>
                        <Tooltip title="Enter Area Capacity" arrow>
                          <span
                            style={{
                              margin: '0px 0px 5px 5px',
                              display: 'inline-block',
                              verticalAlign: 'middle',
                            }}
                          >
                            <img
                              src={IconTooltip}
                              alt="info-button"
                              style={{ width: '16px', height: '16px' }}
                            />
                          </span>
                        </Tooltip>
                      </label>
                      <TextField
                        disabled={loading}
                        inputProps={{ maxLength: 30 }}
                        type="text"
                        color="info"
                        autoComplete="false"
                        placeholder="Enter Area Capacity"
                        size="small"
                        name="areaCapacity"
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <img alt="micro" src={multiUser} />
                            </InputAdornment>
                          ),
                          autoComplete: 'new-password',
                        }}
                        value={formData.areaCapacity}
                        onChange={handleChange}
                        error={!!errors.areaCapacity}
                        helperText={errors.areaCapacity}
                      />
                    </div>
                  </Grid>

                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="#tenantArea" className="form-label">
                        Capacity to Staff Ratio
                        <span style={{ color: 'red' }}>*</span>
                        <Tooltip
                          title="Enter the number of staff required per given capacity. For example, if the capacity is 24 children and the requirement is 1 staff per 6 children, the ratio would be 4 staff members."
                          arrow
                        >
                          <span
                            style={{
                              margin: '0px 0px 5px 5px',
                              display: 'inline-block',
                              verticalAlign: 'middle',
                            }}
                          >
                            <img
                              src={IconTooltip}
                              alt="info-button"
                              style={{ width: '16px', height: '16px' }}
                            />
                          </span>
                        </Tooltip>
                      </label>
                      <TextField
                        disabled={loading}
                        type="text"
                        color="info"
                        autoComplete="false"
                        placeholder="Enter Compliance Ratio"
                        size="small"
                        name="complianceRatio"
                        inputProps={{ maxLength: 30 }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <img alt="micro" src={RatioIcon} />
                            </InputAdornment>
                          ),
                          autoComplete: 'new-password',
                        }}
                        value={formData.complianceRatio}
                        onChange={handleChange}
                        error={!!errors.complianceRatio}
                        helperText={errors.complianceRatio}
                      />
                    </div>
                  </Grid>
                </Grid>
                <div className="form-group">
                  <label htmlFor="#tenantArea" className="form-label">
                    Required Qualification
                    <span style={{ color: 'red' }}>*</span>
                    <Tooltip title="Enter  Require Qualification" arrow>
                      <span
                        style={{
                          margin: '0px 0px 5px 5px',
                          display: 'inline-block',
                          verticalAlign: 'middle',
                        }}
                      >
                        <img
                          src={IconTooltip}
                          alt="info-button"
                          style={{ width: '16px', height: '16px' }}
                        />
                      </span>
                    </Tooltip>
                  </label>
                  <Select
                    disabled={loading}
                    type="text"
                    color="info"
                    displayEmpty
                    size="small"
                    name="reqQualification"
                    value={formData.reqQualification || ''}
                    error={!!errors.reqQualification}
                    onChange={handleChangeSelect}
                    IconComponent={() => (
                      <img
                        style={{ marginRight: '18px' }}
                        src={FilterCaret}
                        alt="industry-award"
                      />
                    )}
                  >
                    <MenuItem value="" disabled>
                      Select Required Qualification
                    </MenuItem>
                    {qualifications.map((value: any, index: any) => {
                      return (
                        <MenuItem key={index} value={value.reqQualification}>
                          {value.reqQualification}
                        </MenuItem>
                      );
                    })}
                  </Select>
                  <FormHelperText error>
                    {errors.reqQualification}
                  </FormHelperText>
                </div>

                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                  <div className="form-group">
                    <label className="form-label">
                      Add Area Color <span style={{ color: 'red' }}>*</span>
                      {/* <InfoTooltip title="Add Area Color." /> */}
                    </label>
                    <CustomColorPickerTextField
                      color={areaColor}
                      setColor={setAreaColor}
                    />
                  </div>
                </Grid>
                <div className="form-group">
                  <label
                    htmlFor="#tenantArea"
                    style={{ display: 'block' }}
                    className="form-label"
                  >
                    Add Tags with Colors
                    <Tooltip title="Hit enter to add tags." arrow>
                      <span
                        style={{
                          margin: '0px 0px 5px 5px',
                          display: 'inline-block',
                          verticalAlign: 'middle',
                        }}
                      >
                        <img
                          src={IconTooltip}
                          alt="info-button"
                          style={{ width: '16px', height: '16px' }}
                        />
                      </span>
                    </Tooltip>
                  </label>
                  <ColorPickerTextField
                    color={color}
                    setColor={setColor}
                    setAllvalue={(
                      newValuesOrUpdater:
                        | { tag: string; color: string }[]
                        | ((
                          prev: { tag: string; color: string }[],
                        ) => { tag: string; color: string }[]),
                    ) => {
                      const resolvedNewValues =
                        typeof newValuesOrUpdater === 'function'
                          ? newValuesOrUpdater(allvalue)
                          : newValuesOrUpdater;

                      const newTag =
                        resolvedNewValues[resolvedNewValues.length - 1];

                      const isDuplicate = allvalue.some(
                        (item) =>
                          typeof item.tag?.[0] === 'string' &&
                          item.tag?.[0]?.toLowerCase() ===
                          newTag.tag?.[0]?.toLowerCase(),
                      );

                      if (isDuplicate) {
                        setTagError(
                          `"${newTag.tag}" tag already exists. Please choose a different tag.`,
                        );

                        return;
                      }

                      setTagError('');
                      setAllvalue([...allvalue, newTag]);
                    }}
                  />
                  <FormHelperText error>{tagError}</FormHelperText>
                </div>
                {/* <div style={{ display: 'flex', gap: '10px' }}> */}
                <Grid container sx={{ marginTop: '-25px' }} spacing={1}>
                  {allvalue.map((value: any, index: any) => {
                    return (
                      <Grid key={index}>
                        <div
                          style={{
                            backgroundColor: value.color,
                          }}
                          className="mx-1 flex items-center  gap-2 rounded-3xl
                            p-1 pl-4 "
                        >
                          {value.tag}{' '}
                          <button
                            className="rounded-full bg-white p-1 py-1.5"
                            onClick={(event: any) => handleRemove(event, index)}
                          >
                            <img
                              className="size-4"
                              src={DeleteTagIcon}
                              alt=""
                            />
                          </button>
                        </div>
                      </Grid>
                    );
                  })}
                </Grid>
              </div>
            </form>
          </div>
        </div>
        <div className="popup-footer">
          <div className="btn-container btn-gap flex justify-end">
            <button
              className="btn btn-dark"
              onClick={() => {
                // setFormData({
                //   tenantAreaId: 0,
                //   businessLocation: '',
                //   areaName: '',
                //   areaCapacity: '',
                //   complianceRatio: '',
                //   status: '1',
                //   tagswithColors: [],
                //   color: '',
                //   reqQualification: '',
                // });
                // setAllvalue([]);
                setOpen(false);
                setErrors({});
              }}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <CircularProgress className={classes.circularProgress} />
              ) : modalType === 'edit' ? (
                `Update Area`
              ) : (
                'Add Area'
              )}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
