import { zodResolver } from '@hookform/resolvers/zod';
import {
  Checkbox,
  Chip,
  FormHelperText,
  Grid2 as Grid,
  InputAdornment,
  Menu,
  MenuItem,
  TextField,
  Tooltip,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { z } from 'zod';

import DeleteTagIcons from '@/assets/DeleteTagIcons.svg';
import CloseRedIcon from '@/assets/RedClose.svg';
import CustomColorPickerTextField from '@/components/ui/color-selector/color-selector';
import { Spinner } from '@/components/ui/spinner';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import { FieldLimits } from '@/constants/fieldLimits';
import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import { FieldValidators } from '@/utils/fieldPatterns';

import FilterCaret from '../../../../assets/FilterCaret.svg';
import IconTooltip from '../../../../assets/IconTooltip.svg';
import suburbIcon from '../../../../assets/suburbIcon.svg';
import ColorPickerTextField from '../../../../components/ui/color-picker/colorpickertextfield';

import ControlledSearchableSelect from '@/components/ui/StateSelectWithSearch/ControlledSearchableSelect';

const formSchema = z.object({
  tenantAreaId: z.any().optional(),
  tenantId: z.any().optional(),
  areaName: z
    .string()
    .min(1, { message: 'Area Name is required' })
    .refine(
      (val) => !!val.trim() && FieldValidators.areaName.pattern.test(val),
      {
        message: FieldValidators.areaName.message,
      },
    ),

  areaCapacity: z
    .number()
    .min(0, 'Area Capacity must be 0 or greater')
    .optional(),
  complianceRatio: z.string().optional(),
  status: z.number().default(1),
  manager: z.string().optional(),
  selectedGoroup: z.string().optional(),
  createdBy: z.any().optional(),
  modifiedBy: z.any().nullable().optional(),
  tenantLocationId: z.string().min(1, 'Business Location is required'),
  reqQualification: z.string().optional(),
  trainingRequirement: z.string().optional(),

  addTagAndColors: z.string().optional(),
  areaGroup: z.string().optional(),
  tblStaffId: z.string().optional(),
  newAreaGroup: z.string().optional(),
  updateGroupName: z.string().optional(),
  dynamicQualifications: z
    .preprocess(
      (val) => {
        if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
          const entries = Object.entries(val as Record<string, any>);
          return entries.reduce(
            (acc, [key, value]) => {
              const number = Number(value);
              acc[key] = Number.isNaN(number) ? value : number;
              return acc;
            },
            {} as Record<string, number | string>,
          );
        }
        return val;
      },
      z.record(
        z.number({
          required_error: 'Required staff must be a number',
          invalid_type_error: 'Required staff must be a number',
        }),
      ),
    )
    .optional(),
});

type FormData = z.infer<typeof formSchema>;

interface TagColor {
  tag: string;
  color: string;
}

interface Qualification {
  reqQualification: string;
  id: number;
}

export const AddAreaForm = () => {
  const id = getUserAI();
  const navigate = useNavigate();

  const {
    control,
    setValue,
    formState: { errors, isSubmitting },
    trigger,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: {
      tenantAreaId: '',
      tenantId: id?.tenantId,
      areaName: '',
      manager: '',
      areaCapacity: 0,
      selectedGoroup: '',
      complianceRatio: '1:4',
      status: 1,
      createdBy: id?.id,
      modifiedBy: null,
      tenantLocationId: '00000000-0000-0000-0000-000000000000',
      reqQualification: '',
      addTagAndColors: '',
      areaGroup: '',
      tblStaffId: '',
      newAreaGroup: '',
      updateGroupName: '',
      trainingRequirement: '',
      dynamicQualifications: {},
    },
  });

  const [allValue, setAllValue] = useState<TagColor[]>([]);
  const [color, setColor] = useState('');
  const [allLocations, setAllLocations] = useState([]);
  const [allStaff, setallStaff] = useState([]);
  const [areaColor, setAreaColor] = useState('');
  const [tagError, setTagError] = useState<string | null>(null);
  const [training, setTraining] = useState<any>([]);
  const [areaColorError, setAreaColorError] = useState('');
  const [loading, setLoading] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedQualification, setSelectedQualification] = useState<
    Qualification[]
  >([]);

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

  // Handle menu operations
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleFormSubmit = async () => {
    const isFormValid = await trigger();

    // const areCustomFieldsValid = validateCustomFields();

    if (!isFormValid) {
      // Focus on first field with error
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const element: any = document.querySelector(
          `[name="${firstErrorField}"]`,
        );
        element?.focus();
      }
      return;
    }

    // Proceed with form submission
    const data = control._formValues as FormData;
    const reqQualification = Object.entries(data.dynamicQualifications || {})
      .filter(([_, val]) => val !== undefined)
      .map(([id, value]) => `${id}>${value}`)
      .join(',');
    try {
      setLoading(true);
      await postData('tenant', `/api/Tenant/save-area`, {
        tenantAreaId: 0,
        tenantId: id?.tenantId,
        areaName: data.areaName.trim(),
        areaCapacity: data.areaCapacity,
        complianceRatio: data.complianceRatio,
        status: 1,
        createdBy: id?.id,
        modifiedBy: null,
        tenantLocationId: data.tenantLocationId,
        areaGroup: data.areaGroup?.toString(),
        tblStaffId: 0,
        trainingRequirement: data.trainingRequirement,
        staffId: data.tblStaffId,
        addTagAndColors:
          allValue.length > 0
            ? allValue.map((value) => `${value.tag}-${value.color}`).join(',')
            : '',
        reqQualification: reqQualification,
        areaColor: areaColor,
      });
      setLoading(false);
      toast.success('Area added successfully!');
      navigate('/app/location-area');
    } catch (err) {
      console.error(err);
      setLoading(false);
      toast.error('Error adding area. Please try again.');
    }
  };
  // Handle tag removal
  const handleRemove = (event: React.MouseEvent, index: number) => {
    event.preventDefault();
    const oldValues = [...allValue];
    oldValues.splice(index, 1);
    setAllValue(oldValues);
  };

  // Handle qualification selection
  const handleFilterToggle = (option: Qualification) => {
    const isSelected = selectedQualification.find(
      (item) => item.id === option.id,
    );

    if (isSelected) {
      setSelectedQualification((prev) =>
        prev.filter((item) => item.id !== option.id),
      );
    } else {
      setSelectedQualification((prev) => [...prev, option]);
    }
    setAnchorEl(null);
  };

  const handleRemoveQualification = (id: number) => {
    setSelectedQualification((prev) => prev.filter((item) => item.id !== id));
    setValue(`dynamicQualifications.${id}`, 0);
  };

  // Load initial data
  useEffect(() => {
    (async () => {
      try {
        const responseLookup = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=5927904E-0908-4849-9D10-FB97D074A716', //19
        );
        setTraining(responseLookup || []);

        const response: any = await getData(
          'tenant',
          `/api/Tenant/get-location?TenantID=${id?.tenantId}`,
        );

        const staffData = {
          search: '',
          sortBy: 'CreatedDate',
          order: 'desc',
          status: null,
          page: 1,
          pageSize: 200,
          tenantID: id?.tenantId || 11,
          locationFilter: '',
          awardTagsFilter: '',
          qualificationFilter: '',
          positionsFilter: '',
          areaFilter: '',
          permissionFilter: '',
          payGroupFilter: '',
          payrollIDFilter: '00000000-0000-0000-0000-000000000000',
        };

        const responseStaff: any = await postData(
          'staff',
          `/api/staff`,
          staffData,
        );
        const activeLocations = response.filter(
          (location: any) => !location.isArchived,
        );

        setallStaff(responseStaff.staffResponseListWithoutTotalCount);
        setAllLocations(activeLocations);
      } catch (err) {
        console.error(err);
        toast.error('Error loading data. Please refresh the page.');
      }
    })();
  }, []);
  console.log(errors, 'errors');
  // Transform data for select options
  const allLocationsOptions = allLocations.map((s: any) => ({
    label: String(s.locationName),
    value: String(s.tenantLocationId),
  }));

  const allStaffOptions = allStaff.map((s: any) => ({
    label: `${s.firstName || ''} ${s.lastName || ''}`.trim(),
    value: String(s.tblStaffId),
  }));
  const allTrainingOptions = training.map((s: any) => ({
    label: String(s.name),
    value: String(s.name),
  }));
  return (
    <div>
      <div className="form-container has-sticky-btn">
        <div className="inner-form-section">
          <h5 className="inner-form-title">Area information</h5>
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label
                  htmlFor="#text-business-name"
                  style={{ display: 'block' }}
                  className="form-label"
                >
                  Business Location <span style={{ color: 'red' }}>*</span>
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

                <Controller
                  name="tenantLocationId"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      name={field.name}
                      options={allLocationsOptions}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      error={!!errors.tenantLocationId}
                      placeholder="Select Location"
                      searchConfig={{ placeholder: 'Search location' }}
                    />
                  )}
                />

                {errors.tenantLocationId && (
                  <FormHelperText error>
                    {errors.tenantLocationId.message}
                  </FormHelperText>
                )}
              </div>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label htmlFor="#middle-name" className="form-label">
                  Area Name <span style={{ color: 'red' }}>*</span>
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
                        style={{ width: '14px', height: '14px' }}
                      />
                    </span>
                  </Tooltip>
                </label>

                <Controller
                  name="areaName"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      disabled={isSubmitting}
                      fullWidth
                      type="text"
                      id="middle-name"
                      color="info"
                      autoComplete="false"
                      placeholder="Enter Area Name"
                      size="small"
                      error={!!errors.areaName}
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <img alt="micro" src={suburbIcon} />
                            </InputAdornment>
                          ),
                          autoComplete: 'new-password',
                          inputProps: {
                            maxLength: FieldLimits.areaName,
                          },
                        },
                      }}
                    />
                  )}
                />

                {errors.areaName && (
                  <FormHelperText error>
                    {errors.areaName.message}
                  </FormHelperText>
                )}
              </div>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Add Area Color <InfoTooltip title="Add Area Color." />
                </label>
                <CustomColorPickerTextField
                  color={areaColor}
                  errorMessage={areaColorError}
                  setColor={(newColor: string) => {
                    setAreaColor(newColor);
                    if (areaColorError) {
                      setAreaColorError('');
                    }
                  }}
                />
              </div>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label htmlFor="#text-business-name" className="form-label">
                  Staff
                  <Tooltip title="Staff" arrow>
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

                <Controller
                  name="tblStaffId"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      name={field.name}
                      options={allStaffOptions}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      error={!!errors.tblStaffId}
                      placeholder="Select Staff"
                      searchConfig={{ placeholder: 'Search staff' }}
                    />
                  )}
                />

                {errors.tblStaffId && (
                  <FormHelperText error>
                    {errors.tblStaffId.message}
                  </FormHelperText>
                )}
              </div>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label htmlFor="#middle-name" className="form-label">
                  Managers
                  <Tooltip title="Managers" arrow>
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

                <Controller
                  name="manager"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      name={field.name}
                      options={allStaffOptions}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      error={!!errors.manager}
                      placeholder="Select Manager"
                      searchConfig={{ placeholder: 'Search manager' }}
                    />
                  )}
                />

                {errors.manager && (
                  <FormHelperText error>
                    {errors.manager.message}
                  </FormHelperText>
                )}
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label className="form-label">
                  Training Requirement{' '}
                  <InfoTooltip title="Select training requirements" />
                </label>

                <ControlledSearchableSelect
                  name="trainingRequirement"
                  control={control}
                  options={allTrainingOptions}
                  placeholder="Select Training Requirement"
                  error={!!errors.trainingRequirement}
                  helperText={errors.trainingRequirement?.message}
                />

                <FormHelperText error>
                  {errors.trainingRequirement?.message}
                </FormHelperText>
              </div>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label htmlFor="#text-business-name" className="form-label">
                  Add Tags with Colors
                  <Tooltip title="Add Tags with Colors" arrow>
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

                <ColorPickerTextField
                  color={color}
                  setColor={setColor}
                  errorMessage={tagError}
                  setAllvalue={(
                    newValuesOrUpdater:
                      | { tag: string; color: string }[]
                      | ((
                          prev: { tag: string; color: string }[],
                        ) => { tag: string; color: string }[]),
                  ) => {
                    const resolvedNewValues =
                      typeof newValuesOrUpdater === 'function'
                        ? newValuesOrUpdater(allValue)
                        : newValuesOrUpdater;

                    const newTag = resolvedNewValues.at(-1);

                    const trimmedTag = String(newTag?.tag).trim();

                    if (trimmedTag === '') {
                      setTagError('Tag cannot be empty or whitespace.');
                      return;
                    }

                    const isDuplicate = allValue.some(
                      (item) =>
                        typeof item.tag?.[0] === 'string' &&
                        item.tag?.[0]?.toLowerCase() ===
                          newTag?.tag?.[0]?.toLowerCase(),
                    );

                    if (isDuplicate) {
                      setTagError(
                        `"${newTag?.tag}" tag already exists. Please choose a different tag.`,
                      );

                      return;
                    }

                    setTagError('');
                    if (newTag) {
                      setAllValue([...allValue, newTag]);
                    }
                  }}
                />

                <Grid container spacing={1}>
                  {allValue.map((value: any, index: any) => (
                    <Grid key={index}>
                      <div
                        style={{ backgroundColor: value.color }}
                        className="mx-1 mt-2 flex items-center gap-2 rounded-3xl p-1 pl-4"
                      >
                        {value.tag}
                        <button
                          type="button"
                          className="rounded-full bg-white p-1 py-1.5"
                          onClick={(event: React.MouseEvent) =>
                            handleRemove(event, index)
                          }
                        >
                          <img className="size-4" src={DeleteTagIcons} alt="" />
                        </button>
                      </div>
                    </Grid>
                  ))}
                </Grid>
              </div>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <h2 className="mb-2 font-dm text-lg font-medium text-gray-900">
                Required Qualifications{' '}
              </h2>
            </Grid>
            <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
              <div className="form-group">
                <label className="form-label">
                  Required Qualification{' '}
                  <InfoTooltip title="Choose required qualifications for Area" />
                </label>

                <button
                  type="button"
                  onClick={handleClick}
                  style={{
                    border: '1px solid #ccc',
                    borderRadius: '10px',
                    padding: '14px',
                    minHeight: '40px',
                    maxHeight: '120px',
                    display: 'flex',
                    alignContent: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    overflowY: 'scroll',
                    msOverflowStyle: 'none',
                    scrollbarWidth: 'none',
                    background: 'none',
                    width: '100%',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={Boolean(anchorEl)}
                >
                  {selectedQualification.length === 0 && (
                    <span
                      style={{
                        color: '#999',
                        fontSize: '14px',
                        fontWeight: 400,
                      }}
                    >
                      Choose required qualifications for Area
                    </span>
                  )}

                  <span className="flex flex-wrap gap-1">
                    {selectedQualification?.map((item) => (
                      <Chip
                        key={item.id}
                        label={`${item.reqQualification}`}
                        color="default"
                        sx={{
                          height: '30px',
                          fontSize: '16px',
                          borderRadius: '7px',
                          backgroundColor: '#F8F8F8',
                          padding: '0 8px',
                          '& .MuiChip-label': {
                            color: '#01ADEF',
                            paddingLeft: '8px',
                            paddingRight: '10px',
                          },
                          '& .MuiChip-deleteIcon': {
                            width: '15px',
                            height: '15px',
                            marginTop: '-2px',
                          },
                        }}
                        deleteIcon={<img src={CloseRedIcon} alt="close" />}
                        onDelete={(event) => {
                          event.stopPropagation();
                          handleRemoveQualification(item.id);
                        }}
                      />
                    ))}
                  </span>
                  <img src={FilterCaret} alt="filter-caret" />
                </button>

                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                  disableAutoFocusItem
                  keepMounted
                  slotProps={{
                    root: {
                      onClick: (e: any) => e.stopPropagation(),
                    },
                  }}
                  sx={{
                    '& .MuiPaper-root': {
                      borderRadius: '12px',
                      width: anchorEl ? `${anchorEl.offsetWidth}px` : 'auto',
                      minWidth: anchorEl
                        ? `${Math.max(anchorEl.offsetWidth, 170)}px`
                        : 'auto',
                      boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
                      maxHeight: '300px',
                      overflowY: 'auto',
                      '&::-webkit-scrollbar': { width: '4px' },
                      '&::-webkit-scrollbar-thumb': {
                        backgroundColor: '#ccc',
                        borderRadius: '10px',
                      },
                      '&::-webkit-scrollbar-thumb:hover': {
                        backgroundColor: '#aaa',
                      },
                      scrollbarWidth: 'thin',
                    },
                    '& .MuiMenu-list': { padding: '0' },
                    marginTop: '8px',
                  }}
                >
                  {qualifications.map((option) => (
                    <MenuItem
                      key={option.id}
                      onClick={() => handleFilterToggle(option)}
                      sx={{
                        py: 1.2,
                        display: 'flex',
                        alignItems: 'center',
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                        overflowWrap: 'break-word',
                        gap: '8px',
                        transition: '0.3s',
                        backgroundColor: 'white',
                        '&:hover': {
                          color: '#01ADEF',
                          backgroundColor: 'rgba(1, 173, 239, 0.1)',
                        },
                      }}
                    >
                      <Checkbox
                        color="primary"
                        checked={
                          !!selectedQualification?.find(
                            (item) => item.id === option.id,
                          )
                        }
                        icon={
                          <img
                            src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                            alt="unchecked"
                            style={{ minWidth: '20px', minHeight: '20px' }}
                          />
                        }
                        checkedIcon={
                          <img
                            src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                            alt="checked"
                            style={{ minWidth: '20px', minHeight: '20px' }}
                          />
                        }
                      />
                      <span className="py-1">{option.reqQualification}</span>
                    </MenuItem>
                  ))}
                </Menu>
              </div>
            </Grid>
            {selectedQualification.map((item) => (
              <Grid key={item.id} size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                <div className="form-group">
                  <label className="form-label">
                    {item.reqQualification} Required Staff{' '}
                    <InfoTooltip
                      title={`${item.reqQualification} Required Staff`}
                    />
                  </label>
                  <Controller
                    name={`dynamicQualifications.${item.id}`}
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        helperText={
                          errors.dynamicQualifications?.[item.id]
                            ? 'Required staff must be a number'
                            : ''
                        }
                        error={!!errors.dynamicQualifications?.[item.id]}
                        placeholder={`${item.reqQualification} Required Staff`}
                        size="small"
                        type="text"
                      />
                    )}
                  />
                </div>
              </Grid>
            ))}
          </Grid>
        </div>

        <div className="inner-form-section">
          <h5 className="inner-form-title">Area Group</h5>
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label htmlFor="#address-1" className="form-label">
                  Area Group
                  <Tooltip title="Area Group" arrow>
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

                <Controller
                  name="areaGroup"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      name={field.name}
                      options={allLocationsOptions}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      error={!!errors.areaGroup}
                      placeholder="Select Area Group"
                      searchConfig={{ placeholder: 'Search area group' }}
                    />
                  )}
                />

                {errors.areaGroup && (
                  <FormHelperText error>
                    {errors.areaGroup.message}
                  </FormHelperText>
                )}
              </div>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label htmlFor="address-2" className="form-label">
                  Update Selected Group Name
                  <Tooltip title="Update Selected Group Name" arrow>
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

                <Controller
                  name="selectedGoroup"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      disabled={isSubmitting}
                      fullWidth
                      type="text"
                      color="info"
                      autoComplete="false"
                      placeholder="Update Selected Group Name"
                      size="small"
                      slotProps={{
                        input: {
                          inputProps: {
                            maxLength: FieldLimits.updateGroupName,
                          },
                        },
                      }}
                    />
                  )}
                />
              </div>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="form-group">
                <label htmlFor="#suburb" className="form-label">
                  New Area Group
                  <Tooltip title="New Area Group" arrow>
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

                <Controller
                  name="newAreaGroup"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      disabled={isSubmitting}
                      fullWidth
                      type="text"
                      color="info"
                      autoComplete="false"
                      placeholder="Create New Area"
                      size="small"
                      slotProps={{
                        input: {
                          inputProps: {
                            maxLength: FieldLimits.newAreaGroup,
                          },
                        },
                      }}
                    />
                  )}
                />
              </div>
            </Grid>
          </Grid>
        </div>
        <div className=" -ml-2 mb-3 flex items-center">
          <Checkbox
            color="primary"
            // checked={selectedFilters[currentFilter!]?.includes(option) || false}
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
          {''}
          <span>This group is available across all locations.</span>
        </div>
        <div className="btn-column device-sticky-btn">
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
              <div className="btn-container btn-gap flex">
                <button
                  className="btn btn-dark"
                  onClick={() => navigate('/app/location-area')}
                >
                  Back
                </button>
                <button
                  className="btn btn-primary"
                  disabled={loading}
                  onClick={handleFormSubmit}
                >
                  {loading ? <Spinner /> : 'Save & Next'}
                </button>
              </div>
            </Grid>
          </Grid>
        </div>
      </div>
    </div>
  );
};
