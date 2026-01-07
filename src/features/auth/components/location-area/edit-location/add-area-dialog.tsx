/* eslint-disable jsx-a11y/label-has-associated-control */
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Checkbox,
  Chip,
  FormHelperText,
  Grid,
  InputAdornment,
  Menu,
  MenuItem,
  TextField,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

import DeleteTagIcons from '@/assets/DeleteTagIcons.svg';
import FilterCaret from '@/assets/FilterCaret.svg';
import multiUser from '@/assets/multiUserIcon.svg';
import CloseRedIcon from '@/assets/RedClose.svg';

import 'react-toastify/dist/ReactToastify.css';
import StaffComplianceIcon from '@/assets/staffCompliance.svg';
import AreaName from '@/assets/suburbIcon.svg';
import CustomColorPickerTextField from '@/components/ui/color-selector/color-selector';
import { MuiDialog } from '@/components/ui/primary-mui-dialog';
import ControlledSearchableSelect from '@/components/ui/StateSelectWithSearch/ControlledSearchableSelect';
import InfoTooltip from '@/components/ui/tooltip/tooltip';
import { FieldLimits } from '@/constants/fieldLimits';
import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';
import { FieldValidators } from '@/utils/fieldPatterns';

import ColorPickerTextField from '../../../../../components/ui/color-picker/colorpickertextfield';
import { useRefetchData } from '../../admin-components/admin-store';
import {
  uerLocationDetails,
  useAPITrigger,
} from '../../staff-components/reuseablestores';

const areaRegistrationSchema = z.object({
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
    .string()
    .optional()
    .refine((val) => !isNaN(Number(val)), {
      message: 'Area Capacity must be a number',
    }),
  complianceRatio: z
    .string()
    .optional()
    .refine((val) => !isNaN(Number(val)), {
      message: 'Compliance Ratio must be a number',
    }),
  reqQualification: z.string().optional(),
  status: z.string().min(1, { message: 'Status is required' }),
  businessLocation: z.string().optional(),
  staff: z.string().optional(),
  managers: z.string().optional(),
  areaGroup: z.string().optional(),
  updatedGroupName: z.string().optional(),
  trainingRequirement: z.string().optional(),
  firstAidStaff: z.string().optional(),
  updatedGroupName1: z.string().optional(),
  dynamicQualifications: z
    .preprocess(
      (val) => {
        if (Array.isArray(val)) {
          return val.reduce(
            (acc, curr, index) => {
              if (curr !== undefined && curr !== null && curr !== '') {
                const number = Number(curr);
                acc[index] = number;
              }
              return acc;
            },
            {} as Record<string, number>,
          );
        }
        return val;
      },
      z.record(z.number({ required_error: 'Required staff must be a number' })),
    )
    .optional(),
});

type AreaRegistrationFormFields = z.infer<typeof areaRegistrationSchema>;

export const AddAreaDialog = ({
  open,
  onClose,
  selectedArea,
  modalType,
  locationId,
}: {
  open: boolean;
  onClose: () => void;
  selectedArea: any;
  modalType: any;
  locationId?: any;
}) => {
  const [loading, setLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [staff, setStaff] = useState<any>([]);
  const [training, setTraining] = useState<any>([]);
  const [color, setColor] = useState('#9747FF');
  const [allvalue, setAllvalue] = useState<{ tag: string; color: string }[]>(
    [],
  );
  const [selectedQualification, setSelectedQualification] = useState<
    {
      reqQualification: string;
      id: number;
    }[]
  >([]);
  const [areaColor, setAreaColor] = useState('');
  const [areaColorError, setAreaColorError] = useState('');
  const [tagsError, setTagsError] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const [areaGroups, setAreaGroups] = useState<any>([]);

  const id = getUserAI();
  const { changeValue } = useAPITrigger();
  const { setRefetchData } = useRefetchData();
  const handleRemove = (event: React.MouseEvent, index: number) => {
    event.preventDefault();
    const oldValues = [...allvalue];
    oldValues.splice(index, 1);
    setAllvalue(oldValues);

    if (oldValues.length > 0) {
      setTagsError('');
    }
  };
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const qualifications = [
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch training requirements
        const responseLookup = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=5927904E-0908-4849-9D10-FB97D074A716', //19
        );
        setTraining(responseLookup || []);

        // Fetch staff list
        const staffData = {
          search: '',
          sortBy: 'CreatedDate',
          order: 'desc',
          status: null,
          page: 1,
          pageSize: 200,
          tenantID: id?.tenantId ?? 11,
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
        setStaff(responseStaff.staffResponseListWithoutTotalCount);
      } catch (err: any) {
        console.error('Error fetching data:', err);
        if (err?.response?.status === 404) {
          setTraining([]);
          setStaff([]);
          setAreaGroups([]);
        }
      }
    };

    fetchData();
  }, []);

  const tabs = [
    { name: 'Area Info', label: 'Area Info' },
    { name: 'Advance area Settings', label: 'Advance area Settings' },
  ];
  const { locationDetails } = uerLocationDetails();
  // Create dynamic default values

  const {
    control,
    setValue,
    reset,
    formState: { errors },
    trigger,
    clearErrors, // Add this
  } = useForm<AreaRegistrationFormFields>({
    resolver: zodResolver(areaRegistrationSchema),
    mode: 'onChange', // Enable real-time validation
    reValidateMode: 'onChange',
    defaultValues: {
      areaName: selectedArea?.areaName,
      areaCapacity: '',
      complianceRatio: selectedArea?.complianceRatio,
      reqQualification: selectedArea?.reqQualification,
      status: '1',
      businessLocation: selectedArea?.tenantLocationId,
      staff: '',
      managers: '',
      areaGroup: '',
      updatedGroupName: '',
      updatedGroupName1: '',
      trainingRequirement: '',
      dynamicQualifications: {},
    },
  });

  // const watchedValues = watch();
  useEffect(() => {
    reset({
      areaName: selectedArea?.areaName || '',
      areaCapacity: selectedArea?.areaCapacity?.toString() || '',
      complianceRatio: selectedArea?.complianceRatio?.toString() || '',
      reqQualification: selectedArea?.reqQualification || '',
      status: selectedArea?.status?.toString() || '1',
      businessLocation: selectedArea?.tenantLocationId?.toString() || '',
      staff: selectedArea?.staffId?.toString() || '',
      managers: selectedArea?.managerId?.toString() || '',
      areaGroup: selectedArea?.areaGroup || '',
      updatedGroupName: selectedArea?.updatedGroupName || '',
      trainingRequirement: selectedArea?.trainingRequirement || '',
    });
    if (selectedArea?.addTagAndColors[0]?.tag[0] !== '') {
      setAllvalue(selectedArea?.addTagAndColors);
    }
    if (selectedArea?.areaColor !== '') {
      setAreaColor(selectedArea?.areaColor);
    }
  }, [selectedArea, reset]);

  useEffect(() => {
    if (modalType === 'add') {
      setAllvalue([]);
      setAreaColor('');
    }
  }, [modalType]);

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
    const data = control._formValues as AreaRegistrationFormFields;
    console.log(data, 'data');
    const reqQualification = Object.entries(data.dynamicQualifications || {})
      .filter(([_, val]) => val !== undefined)
      .map(([id, value]) => `${id}>${value}`)
      .join(',');
    setLoading(true);
    try {
      const formattedString = allvalue
        .map((item) => `${item.tag}-${item.color}`)
        .join(',');
      console.log(formattedString, 'formattedString');
      const payload = {
        tenantAreaId: selectedArea?.tenantAreaId,
        tenantId: id?.tenantId,
        areaName: data.areaName.trim(),
        areaCapacity: data.areaCapacity && parseInt(data?.areaCapacity),
        complianceRatio: data.complianceRatio,
        status: parseInt(data.status),
        createdBy: id?.id,
        modifiedBy: id?.id,
        tenantLocationId:
          modalType === 'edit'
            ? selectedArea?.tenantLocationId
            : locationId || locationDetails?.tenantLocationId,
        reqQualification: reqQualification,
        addTagAndColors: formattedString,
        areaGroup: data.areaGroup,
        tblStaffId: 0,
        trainingReq: data.trainingRequirement,
        areaColor: areaColor == '#9747FF' ? '' : areaColor,
        firstAidStaff: data.firstAidStaff,
        staffId: data.staff,
        managerId: data.managers,
      };

      const response = await postData(
        'tenant',
        `/api/Tenant/save-area`,
        payload,
      );
      selectedArea?.tenantAreaId
        ? toast.success('Area updated successfully')
        : toast.success('Area added successfully');
      setRefetchData();
      changeValue();
      onClose();
      reset();
      setAllvalue([]);
      setSelectedQualification([]); // Reset area color

      setAreaColor('#FFEBEE');
      setAreaColorError('');
      setTagsError('');
    } catch (error: any) {
      console.error('Error adding area:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAreaColorChange = (newColor: string) => {
    setAreaColor(newColor);

    if (newColor && newColor !== '') {
      setAreaColorError('');
    }
  };
  const handleClose = () => {
    setSelectedTab(0);
    reset();
    setAllvalue([]);
    setAreaColor('#9747FF');
    setSelectedQualification([]);
    setAreaColorError('');
    setTagsError('');
    clearErrors();
    onClose();
  };

  const allAreaGroupsOptions = areaGroups.map((s: any) => ({
    label: String(s.name),
    value: String(s.name),
  }));

  const allStaffOptions = staff.map((s: any) => ({
    label: `${s.firstName || ''} ${s.lastName || ''}`.trim(),
    value: String(s.firstName),
  }));

  const allTrainingOptions = training.map((s: any) => ({
    label: String(s.name),
    value: String(s.name),
  }));

  const handleFilterToggle = (option: {
    reqQualification: string;
    id: number;
  }) => {
    const isSelected = selectedQualification.find(
      (item) => item.id === option.id,
    );

    if (isSelected) {
      // Remove qualification
      setSelectedQualification((prev) =>
        prev.filter((item) => item.id !== option.id),
      );
      // Remove the corresponding form field value
      // setValue(`qualification_${option.id}` as any, undefined);
    } else {
      // Add qualification
      setSelectedQualification((prev) => [...prev, option]);
      // Initialize the form field
      // setValue(`qualification_${option.id}` as any, '');
    }
    setAnchorEl(null); // Close the menu after selection
  };
  const handleRemoveQualification = (id: number) => {
    setSelectedQualification((prev) => prev.filter((item) => item.id !== id));
    setValue(`dynamicQualifications.${id}`, 0);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <MuiDialog
      title={modalType == 'add' ? 'Add Area' : 'Edit Support Area'}
      open={open}
      onClose={handleClose}
      className="dialog-xl"
      actions={[
        {
          label: 'Cancel',
          onClick: handleClose,
          variant: 'dark',
          disabled: loading,
        },
        {
          label: loading ? 'Adding Area...' : 'Add Area',
          onClick: handleFormSubmit,
          variant: 'primary',
          disabled: loading,
        },
      ]}
    >
      <form>
        <div className="support-area-tab-list">
          {tabs.map((tab, index) => (
            <button
              key={index}
              className={`support-area-tab-btn ${
                selectedTab === index
                  ? 'active'
                  : ` text-gray-700   ${errors.areaName && selectedTab === 1 && 'active tab-error'}`
              }`}
              onClick={() => setSelectedTab(index)}
              type="button"
              disabled={loading}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="form-container">
          {selectedTab === 0 && (
            <>
              {/* Area Name */}
              <div className="inner-form-section">
                <h5 className="inner-form-title">Area Information</h5>
                <Grid
                  container
                  rowSpacing={1}
                  columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                >
                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="areaName" className="form-label">
                        Area Name <span style={{ color: 'red' }}>*</span>
                        <InfoTooltip title="Enter Area Name" />
                      </label>
                      <Controller
                        name="areaName"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            type="text"
                            color="info"
                            placeholder="Enter Area name"
                            size="small"
                            disabled={loading}
                            slotProps={{
                              htmlInput: { maxLength: FieldLimits.areaName },
                              input: {
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <img alt="micro" src={AreaName} />
                                  </InputAdornment>
                                ),
                              },
                            }}
                            error={!!errors.areaName}
                            helperText={errors.areaName?.message}
                          />
                        )}
                      />
                    </div>
                  </Grid>

                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="#staff" className="form-label">
                        Staff <InfoTooltip title="Enter Staff" />
                      </label>

                      <ControlledSearchableSelect
                        name="staff"
                        control={control}
                        options={allStaffOptions}
                        placeholder="Select Staff"
                        error={!!errors.staff}
                        helperText={errors.staff?.message}
                      />

                      <FormHelperText error>
                        {errors.staff?.message}
                      </FormHelperText>
                    </div>
                  </Grid>

                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label htmlFor="#managers" className="form-label">
                        Managers <InfoTooltip title="Select Managers" />
                      </label>

                      <ControlledSearchableSelect
                        name="managers"
                        control={control}
                        options={allStaffOptions}
                        placeholder="Select Manager"
                        error={!!errors.managers}
                        helperText={errors.managers?.message}
                        searchConfig={{
                          width: '60px',
                        }}
                      />

                      <FormHelperText error>
                        {errors.managers?.message}
                      </FormHelperText>
                    </div>
                  </Grid>

                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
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

                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label className="form-label">
                        Add Area Color <InfoTooltip title="Add Area Color." />
                      </label>
                      <CustomColorPickerTextField
                        color={areaColor}
                        setColor={handleAreaColorChange}
                        modalType={modalType}
                        errorMessage={areaColorError}
                      />{' '}
                    </div>
                  </Grid>

                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <div className="form-group">
                      <label className="form-label">
                        Add Tags with Colors{' '}
                        <InfoTooltip title="Add Tags with Colors" />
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

                          const trimmedTag = String(newTag.tag).trim();

                          if (trimmedTag === '') {
                            setTagsError('Tag cannot be empty or whitespace.');
                            return;
                          }

                          if (isDuplicate) {
                            setTagsError(
                              `"${newTag.tag}" tag already exists. Please choose a different tag.`,
                            );

                            return;
                          }

                          setTagsError('');
                          setAllvalue([...allvalue, newTag]);
                        }}
                        helperText={false}
                        errorMessage={tagsError}
                      />{' '}
                      <Grid
                        container
                        rowSpacing={1}
                        columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                      >
                        {allvalue?.map((value: any, index: any) => (
                          <Grid key={index}>
                            <div
                              style={{
                                backgroundColor: value.color,
                              }}
                              className="mx-1 mt-2 flex items-center  gap-2 rounded-3xl
                            p-1 pl-4 "
                            >
                              {value.tag}{' '}
                              <button
                                className="rounded-full bg-white p-1 py-1.5"
                                onClick={(event: any) =>
                                  handleRemove(event, index)
                                }
                              >
                                <img
                                  className="size-4"
                                  src={DeleteTagIcons}
                                  alt=""
                                />
                              </button>
                            </div>
                          </Grid>
                        ))}
                      </Grid>
                    </div>
                  </Grid>
                </Grid>
              </div>
              <div className="inner-form-section">
                <h5 className="inner-form-title">Required Qualifications</h5>
              </div>

              <Grid
                container
                rowSpacing={1}
                columnSpacing={{ xs: 1, sm: 2, md: 3 }}
              >
                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                  <div className="form-group">
                    <label className="form-label">
                      Required Qualification{' '}
                      <InfoTooltip title="Choose required qualifications for Area" />
                    </label>
                    <div className="multi-select-with-search">
                      <button
                        className="MuiButtonBase-root"
                        type="button"
                        onClick={handleClick}
                        aria-haspopup="listbox"
                        aria-expanded={Boolean(anchorEl)}
                      >
                        {selectedQualification.length === 0 && (
                          <p className="MuiTypography-root">
                            Choose required qualifications for Area
                          </p>
                        )}
                        {selectedQualification.length !== 0 && (
                          <div className="MuiBox-root">
                            {selectedQualification?.map((item, index) => (
                              <Chip
                                key={index}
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
                                deleteIcon={
                                  <img src={CloseRedIcon} alt="close" />
                                }
                                onDelete={(event) => {
                                  event.stopPropagation();
                                  handleRemoveQualification(item.id);
                                }}
                              />
                            ))}
                          </div>
                        )}

                        <img src={FilterCaret} alt="filter-caret" />
                      </button>
                    </div>
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl)}
                      onClose={handleMenuClose}
                      disableAutoFocusItem
                      keepMounted
                      MenuListProps={{
                        disablePadding: true,
                        onClick: (e) => e.stopPropagation(),
                      }}
                      sx={{
                        '& .MuiPaper-root': {
                          borderRadius: '12px',
                          width: anchorEl
                            ? `${anchorEl.offsetWidth}px`
                            : 'auto',
                          minWidth: anchorEl
                            ? `${anchorEl.offsetWidth > 170 ? anchorEl.offsetWidth : 170}px`
                            : 'auto',
                          boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.15)',
                          maxHeight: '300px',
                          overflowY: 'auto',
                          '&::-webkit-scrollbar': {
                            width: '4px', // Set scrollbar width
                          },
                          '&::-webkit-scrollbar-thumb': {
                            backgroundColor: '#ccc', // Set scrollbar thumb color
                            borderRadius: '10px', // Make thumb rounded
                          },
                          '&::-webkit-scrollbar-thumb:hover': {
                            backgroundColor: '#aaa', // Change color on hover
                          },
                          scrollbarWidth: 'thin', // For Firefox
                        },
                        '& .MuiMenu-list': {
                          padding: '0',
                        },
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

                          <span className="py-1">
                            {option.reqQualification}
                          </span>
                        </MenuItem>
                      ))}
                    </Menu>
                  </div>
                </Grid>
                {selectedQualification.map((item) => (
                  <Grid
                    key={item.id}
                    item
                    xs={12}
                    sm={12}
                    md={12}
                    lg={12}
                    xl={12}
                  >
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
                                ?.message === 'Expected number, received nan'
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

                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                  <h2 className="mb-2 font-dm text-lg font-medium text-gray-900">
                    Area Group
                  </h2>
                </Grid>

                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                  <div className="form-group">
                    <label htmlFor="#areaGroup" className="form-label">
                      Area Group <InfoTooltip title="Enter Area Group" />
                    </label>

                    <ControlledSearchableSelect
                      name="areaGroup"
                      control={control}
                      options={allAreaGroupsOptions}
                      placeholder="Select Area group"
                      error={!!errors.areaGroup}
                      helperText={errors.areaGroup?.message}
                    />

                    <FormHelperText error>
                      {errors.areaGroup?.message}
                    </FormHelperText>
                  </div>
                </Grid>

                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                  <div className="form-group">
                    <label htmlFor="updatedGroupName1" className="form-label">
                      Update Selected Group Name
                    </label>
                    <Controller
                      name="updatedGroupName1"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          disabled={loading}
                          type="text"
                          color="info"
                          // autoComplete="off"
                          placeholder="Update group name"
                          size="small"
                          slotProps={{
                            htmlInput: {
                              maxLength: FieldLimits.updateGroupName,
                            },
                            // input: { autoComplete: 'new-password' },
                          }}
                          error={!!errors.updatedGroupName1}
                          helperText={errors.updatedGroupName1?.message}
                        />
                      )}
                    />
                  </div>
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                  <div className="form-group">
                    <label htmlFor="newAreaGroup" className="form-label">
                      New Area Group
                    </label>
                    <TextField
                      disabled={loading}
                      type="text"
                      color="info"
                      autoComplete="off"
                      placeholder="Create New Area"
                      size="small"
                      name="newAreaGroup"
                      // onChange={(e) => {
                      //   if (e.target.value) {
                      //     control.setValue('areaGroup', e.target.value);
                      //   }
                      // }}
                      slotProps={{
                        htmlInput: { maxLength: FieldLimits.newAreaGroup },
                        input: { autoComplete: 'new-password' },
                      }}
                    />
                  </div>
                </Grid>
              </Grid>
            </>
          )}

          {selectedTab === 1 && (
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              {/* Area Capacity */}
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label className="form-label">
                    Area Capacity <InfoTooltip title="add Area Capacity" />
                  </label>
                  <Controller
                    name="areaCapacity"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        disabled={loading}
                        type="text"
                        color="info"
                        placeholder="Enter Area Capacity"
                        size="small"
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={multiUser} />
                              </InputAdornment>
                            ),
                          },
                          htmlInput: { maxLength: FieldLimits.areaCapacity },
                        }}
                        error={!!errors.areaCapacity}
                        helperText={errors.areaCapacity?.message}
                      />
                    )}
                  />
                </div>
              </Grid>

              {/* Compliance Ratio */}
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label className="form-label">
                    Staff Compliance Ratio{' '}
                    <InfoTooltip title="Enter staff compliance ratio" />
                  </label>
                  <Controller
                    name="complianceRatio"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        disabled={loading}
                        type="text"
                        color="info"
                        placeholder="Enter staff compliance ratio"
                        size="small"
                        error={!!errors.complianceRatio}
                        helperText={errors.complianceRatio?.message}
                        slotProps={{
                          input: {
                            inputProps: {
                              maxLength: FieldLimits.complianceRatio,
                            },
                            endAdornment: (
                              <InputAdornment position="end">
                                <img alt="micro" src={StaffComplianceIcon} />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                    )}
                  />
                </div>
              </Grid>
            </Grid>
          )}
        </div>
      </form>
    </MuiDialog>
  );
};
