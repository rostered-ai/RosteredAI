import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import {
  FormHelperText,
  TextField,
  Checkbox,
  FormControlLabel,
  Select,
  MenuItem,
  IconButton,
  Box,
  TextareaAutosize,
} from '@mui/material';
import { GripVertical } from 'lucide-react';
import FilterCaret from '@/assets/FilterCaret.svg';
import AddIcon from '@/assets/AddIcon.svg';
import DeleteIconStaff from '@/assets/deleteIcon.svg';
import { getData, postData } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import { toast } from 'react-toastify';
import MultiSelectSearch from '@/components/ui/StateSelectWithSearch/MultiSelectSearch';
import { Spinner } from '@/components/ui/spinner';
import { QualificationType } from '@/types/qualification-types';
import { useRefetchData } from '../../../admin-components/admin-store';

interface NewQualificationProps {
  open: boolean;
  onClose: () => void;
  qualification: QualificationType;
}

// Enhanced schema with custom fields validation
const qualificationSchema = z
  .object({
    qualification: z.string().min(1, 'Select Qualification Is Required'),
    state: z.array(z.string()).optional().default([]),

    qualificationType: z.string().optional(),
    qualificationName: z.string().optional(),
    registerNumberLabel: z.string().optional(),
    customFields: z.array(
      z.object({
        label: z.string().min(1, 'Label is required'),
        isRequired: z.boolean(),
        fieldType: z.string(),
        options: z.array(z.string()).optional(),
      }),
    ),
    issueDateVisibility: z.string().optional(),
    attachmentRequire: z.string().optional(),
    issueDateLabel: z.string().optional(),
    expiryVisibility: z.string().optional(),
    expiryDateLabel: z.string().optional(),
    validityPeriod: z.string().optional(),
    sendExpiryWarning: z.boolean().optional(),
    lowExpiryRisk: z.string().optional(),
    mediumExpiryRisk: z.string().optional(),
    highExpiryRisk: z.string().optional(),
    limitWorkerHours: z.boolean().optional(),
    advance: z.boolean().optional(),
    hoursRestrictionType: z.string().optional(),
    maxHours: z.string().optional(),
    note: z.string().optional(),

    blockRosterPublishing: z.boolean().optional(),
  })
  .refine(
    (data) => {
      if (data.qualification === 'other') {
        return data.qualificationType && data.qualificationType.length > 0;
      }
      return true;
    },
    {
      message: 'Select Qualification Type Is Required',
      path: ['qualificationType'],
    },
  )
  .refine(
    (data) => {
      if (data.qualification === 'other') {
        return data.qualificationName && data.qualificationName.length > 0;
      }
      return true;
    },
    {
      message: 'Qualification Name Is Required',
      path: ['qualificationName'],
    },
  );

type QualificationFormData = z.infer<typeof qualificationSchema>;

export const EditQualification: React.FC<NewQualificationProps> = ({
  open,
  onClose,
  qualification,
}) => {
  const {
    control,
    reset,
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<QualificationFormData>({
    resolver: zodResolver(qualificationSchema),
    defaultValues: {
      qualification: '',
      state: [],
      qualificationType: '',
      qualificationName: '',
      registerNumberLabel: '',
      customFields: [],
      issueDateVisibility: 'None',
      attachmentRequire: 'optional',
      issueDateLabel: '',
      expiryVisibility: 'None',
      expiryDateLabel: '',
      validityPeriod: '',
      sendExpiryWarning: false,
      advance: false,
      lowExpiryRisk: '',
      mediumExpiryRisk: '',
      highExpiryRisk: '',
      limitWorkerHours: false,
      hoursRestrictionType: 'perWeek',
      maxHours: '',
      blockRosterPublishing: false,
      note: '',
    },
  });

  // useFieldArray for managing custom fields
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'customFields',
  });

  // Watch values
  const { setRefetchData } = useRefetchData();
  const customFields = watch('customFields');
  const [isLoading, setIsloading] = useState<boolean>(false);
  const [selectedQualification, setSelectedQualification] = useState<any>(null);
  const [qualificationList, setQualificationList] = useState<any>([]);
  const [qualificationType, setQualificationType] = useState([]);
  const [allFields, setAllFields] = useState([]);
  const [stateList, setStateList] = useState([]);
  const user = getUserAI();
  useEffect(() => {
    if (selectedQualification?.qualificationName !== 'other') {
      setValue('qualificationType', '');
      setValue('qualificationName', '');
    } else {
      if (fields.length === 0) {
        append({
          label: '',
          isRequired: false,
          fieldType: 'e6b927e5-5d55-468d-af3b-6fb0722fa011',
          options: [''],
        });
      }
    }
  }, [selectedQualification, setValue, fields.length, append]);
  useEffect(() => {
    (async () => {
      try {
        setIsloading(true);
        const responseQualification: any = await getData(
          'staff',
          `/get-admin-qualification-list?industryId=EB383DEC-7341-4C77-A746-89DF4538DD58`,
        );

        setQualificationList(responseQualification);

        const responseQualificationType: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=B1238770-16A6-46D6-BFF3-FEE6B97295D7',
        );
        const qualificationTypes = responseQualificationType.map(
          (item: any) => ({
            label: item?.name,
            value: item?.tblLookUpId,
          }),
        );
        setQualificationType(qualificationTypes);

        const responseField: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=5EE421BD-FD5B-4925-A08E-0EEC6117E566',
        );
        const customfields = responseField.map((item: any) => ({
          label: item?.name,
          value: item?.tblLookUpId,
        }));
        setAllFields(customfields);

        const responseStates: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=E61B0F32-5234-4D03-9256-01F88E67AD7B',
        );

        const states = responseStates.map((item: any) => ({
          label: item?.name,
          value: item?.tblLookUpId,
        }));
        setStateList(states);
        setIsloading(false);
      } catch (err: any) {
        setIsloading(false);
        console.error('Error fetching locations:', err);
      }
    })();
  }, []);
  useEffect(() => {
    if (qualification?.tblQualificationId && qualificationList.length > 0) {
      (async () => {
        try {
          setIsloading(true);
          const response: any = await getData(
            'staff',
            `/get-qualification-details?qualificationId=${qualification?.tblQualificationId}`,
          );

          const mappedStates =
            response.stateMappings?.map((mapping: any) => mapping.stateId) ||
            [];

          let qualificationValue = response.parentAdminTblQualificationId;

          if (qualificationValue === '00000000-0000-0000-0000-000000000000') {
            qualificationValue = '00000000-0000-0000-0000-000000000000';
            setSelectedQualification({
              tblQualificationId: '00000000-0000-0000-0000-000000000000',
              qualificationName: 'other',
            });
          } else {
            const selected = qualificationList.find(
              (i: any) => i.tblQualificationId === qualificationValue,
            );
            setSelectedQualification(selected);
          }

          // Parse expiry warning days - FIXED THE TYPO
          const expiryWarningDays =
            response.sendExpiryWarning?.split(',') || [];

          reset({
            qualification: qualificationValue, // THIS WAS MISSING
            note: response.note,
            registerNumberLabel: response.registrationNumberLabel,
            validityPeriod: response?.qualificationValidity.toString(),
            qualificationName: response.qualificationName,
            qualificationType: response.tblQualificationTypeId,
            blockRosterPublishing: response.blockStaffRoaster,
            limitWorkerHours:
              response.limitWorkersHour || response.limitWorkersHourPerWeek,
            hoursRestrictionType:
              response.limitWorkersHourPerWeek === true
                ? 'perWeek'
                : 'perFortnight',
            maxHours: response.limitWorkersHourValue?.toString(),
            state: mappedStates,
            sendExpiryWarning: expiryWarningDays.length > 0,
            highExpiryRisk:
              expiryWarningDays.length > 0 ? expiryWarningDays[0] : '',
            mediumExpiryRisk:
              expiryWarningDays.length > 1 ? expiryWarningDays[1] : '',
            lowExpiryRisk:
              expiryWarningDays.length > 2 ? expiryWarningDays[2] : '',
            advance: response.addRemoveStaffToAreaAuto,
            issueDateLabel: response.issueDateLabel,
            issueDateVisibility:
              response.issueDateRequired === 1 ? 'Required' : 'Optional',
            expiryVisibility:
              response.expiryDateRequired === 1 ? 'Required' : 'Optional',
            expiryDateLabel: response.expiryDateLabel,
            attachmentRequire:
              response.attachmentRequired === true ? 'atleast1' : 'optional ',
            // Add custom fields if they exist
            customFields:
              response.additionalFields?.map((field: any) => ({
                label: field.label,
                isRequired: field.fieldRequired,
                fieldType: field.fieldTypeId,
                options: field.optionValue
                  ? field.optionValue.split(',')
                  : [''],
              })) || [],
          });
          setIsloading(false);
        } catch (err) {
          setIsloading(false);
          console.error('Error fetching qualification details:', err);
        }
      })();
    }
  }, [qualification, qualificationList]); // Added qualificationList dependency
  const handleClose = () => {
    reset();
    onClose();
  };

  const handleCloseOutside = () => {
    handleClose();
  };

  const onSubmit = async (data: QualificationFormData) => {
    console.log('Form submitted with data:', data);
    // Add your save logic here

    const finalData = {
      tblQualificationId: qualification?.tblQualificationId,
      parentAdminTblQualificationId: data.qualification,
      tenantId: user?.tenantId,
      qualificationTypeId: data.qualificationType,
      qualificationName: data.qualificationName,
      registrationNumberLabel:
        data.registerNumberLabel ?? 'Registration Number',
      issueDateRequired: data.issueDateVisibility === 'Required' ? 1 : 0,
      issueDateLabel: data.issueDateLabel,
      expiryDateRequired: data.expiryVisibility === 'Required' ? 1 : 0,
      expiryDateLabel: data.expiryDateLabel,
      qualificationValidity: data.validityPeriod,
      status: true,
      sendExpiryWarning: `${data.highExpiryRisk},${data.mediumExpiryRisk},${data.lowExpiryRisk}`,
      limitWorkersHour:
        data?.hoursRestrictionType === 'perFortnight' && data?.limitWorkerHours
          ? true
          : false,
      limitWorkersHourPerWeek:
        data?.hoursRestrictionType === 'perWeek' && data?.limitWorkerHours
          ? true
          : false,

      limitWorkersHourValue: data?.maxHours,
      blockStaffRoaster: data.blockRosterPublishing,
      attachmentRequired: data.attachmentRequire === 'optional' ? false : true,
      addRemoveStaffToAreaAuto: data.advance,
      note: data.note,
      createdBy: user?.id,
      additionalFields: data.customFields?.map((field) => ({
        tblQualificationAdditionalFieldId:
          '00000000-0000-0000-0000-000000000000',
        label: field.label,
        fieldTypeId: field.fieldType,
        fieldRequired: field.isRequired,
        optionValue: field.options ? field.options.join(',') : '',
        createdBy: user?.id,
      })),

      // [
      //   {
      //     tblQualificationAdditionalFieldId:
      //       '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      //     label: 'string',
      //     fieldTypeId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      //     fieldRequired: true,
      //     optionValue: 'string',
      //     createdBy: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      //     modifiedBy: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      //   },
      // ],
      stateMappings:
        data?.state?.map((field: any) => ({
          tblQualificationStateMappingId:
            '00000000-0000-0000-0000-000000000000',
          stateId: field,
          createdBy: user?.id,
        })) || [],

      // industryMappings: [
      //   {
      //     tblQualificationIndustryMappingId:
      //       '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      //     tblTenantIndustryId: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      //     createdBy: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      //     modifiedBy: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      //   },
      // ],
    };
    try {
      const post = await postData(
        'staff',
        '/add-update-qualification',
        finalData,
      );

      toast.success('Add New Qualification Successfully');
      setRefetchData();
      handleClose();
    } catch (error) {
      toast.error('Something went wrong');
    }
  };

  const allQualificationOptions = [
    ...(qualificationList || [])
      .map((s: any) => ({
        label: s?.qualificationName?.trim() || 'Unnamed Qualification',
        value: s?.tblQualificationId || '',
      }))
      .filter((option: any) => option.value && option.label), // Filter out invalid options
    { label: 'Other', value: '00000000-0000-0000-0000-000000000000' },
  ];

  // Add new empty custom field
  const addCustomField = () => {
    append({
      label: '',
      isRequired: false,
      fieldType: 'e6b927e5-5d55-468d-af3b-6fb0722fa011',
      options: [''],
    });
  };

  // Remove custom field - prevent removing the last field when "Other" is selected
  const removeCustomField = (fieldIndex: number) => {
    // Only allow removal if more than 1 field exists
    if (fields.length > 1) {
      remove(fieldIndex);
    }
  };
  const addOption = (fieldIndex: number) => {
    const currentField = customFields[fieldIndex];
    const currentOptions = currentField?.options || [''];

    // Use setValue instead of update to prevent re-rendering issues
    setValue(`customFields.${fieldIndex}.options`, [...currentOptions, '']);
  };

  // Updated removeOption function
  const removeOption = (fieldIndex: number, optionIndex: number) => {
    const currentField = customFields[fieldIndex];
    const currentOptions = currentField?.options || [''];
    const newOptions = currentOptions.filter(
      (_: any, i: number) => i !== optionIndex,
    );

    // Use setValue instead of update to prevent re-rendering issues
    setValue(
      `customFields.${fieldIndex}.options`,
      newOptions.length > 0 ? newOptions : [''],
    );
  };

  return (
    <PrimaryOffCanvas
      open={open}
      onClose={handleCloseOutside}
      title={`Edit ${qualification?.qualificationName} Qualification`}
      width="lg2"
      side="right"
      actions={[
        {
          label: 'Cancel',
          onClick: handleClose,
          variant: 'dark' as const,
        },
        {
          label: 'Save',
          onClick: handleSubmit(onSubmit),
          variant: 'primary' as const,
          disabled: isSubmitting,
        },
      ]}
    >
      {isLoading ? (
        <Spinner />
      ) : (
        <div className="inner-form-section">
          <div className="form-group">
            <label className="form-label">
              Select Qualification <span style={{ color: 'red' }}>*</span>
            </label>
            <Controller
              name="qualification"
              control={control}
              render={({ field }) => (
                <SearchableSelect
                  name={field.name}
                  options={allQualificationOptions || []} // Ensure array is never undefined
                  value={field.value}
                  isLoading={isLoading}
                  onChange={(e) => {
                    if (
                      e.target.value === '00000000-0000-0000-0000-000000000000'
                    ) {
                      field.onChange(e.target.value);
                      setSelectedQualification({
                        tblQualificationId:
                          '00000000-0000-0000-0000-000000000000',
                        qualificationName: 'other',
                      });
                    } else {
                      const selected = (qualificationList || []).find(
                        // Add fallback here too
                        (i: any) => i?.tblQualificationId === e.target.value,
                      );
                      setSelectedQualification(selected);
                      field.onChange(e.target.value);
                    }
                  }}
                  error={!!errors.qualification}
                  placeholder="Select Qualification"
                  className="select-button bg-white"
                  searchConfig={{
                    placeholder: 'Search qualification',
                  }}
                />
              )}
            />
            {errors.qualification && (
              <FormHelperText error>
                {errors.qualification.message}
              </FormHelperText>
            )}
          </div>

          {selectedQualification?.qualificationName === 'other' && (
            <>
              <div className="form-group">
                <label className="form-label">
                  Select Qualification Type{' '}
                  <span style={{ color: 'red' }}>*</span>
                </label>
                <Controller
                  name="qualificationType"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      name={field.name}
                      options={qualificationType}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      error={!!errors.qualificationType}
                      placeholder="Select Qualification Type"
                      className="select-button bg-white"
                      searchConfig={{
                        placeholder: 'Search qualification Type',
                      }}
                    />
                  )}
                />
                {errors.qualificationType && (
                  <FormHelperText error>
                    {errors.qualificationType.message}
                  </FormHelperText>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Qualification Name <span style={{ color: 'red' }}>*</span>
                </label>
                <TextField
                  fullWidth
                  placeholder="Enter qualification name"
                  type="text"
                  color="info"
                  size="small"
                  {...register('qualificationName')}
                  error={!!errors.qualificationName}
                />
                {errors.qualificationName && (
                  <FormHelperText error>
                    {errors.qualificationName?.message}
                  </FormHelperText>
                )}
              </div>
            </>
          )}

          <h5 className="inner-form-title">Register Number Label</h5>
          {selectedQualification?.qualificationName === 'other' && (
            <p className="">
              Shown when people are adding this qualification if blank will
              default to "Registration Number"
            </p>
          )}
          <div className="form-group">
            <TextField
              fullWidth
              placeholder="e.g. License number"
              type="text"
              color="info"
              size="small"
              {...register('registerNumberLabel')}
              error={!!errors.registerNumberLabel}
            />

            {selectedQualification?.qualificationName === 'other' && (
              <div className="mt-6">
                {/* Custom Fields - Now displaying horizontally */}
                {fields.map((field, fieldIndex) => {
                  // Get the current field type from watched values for real-time updates
                  const currentFieldType =
                    customFields?.[fieldIndex]?.fieldType || field.fieldType;

                  return (
                    <div key={field.id} className="mb-4">
                      <div className="flex items-center gap-3">
                        {/* Label Input */}
                        <div className="flex-1">
                          <div className="flex -mt-3 items-center justify-between">
                            <label className="form-label">Label</label>
                            <Controller
                              name={`customFields.${fieldIndex}.isRequired`}
                              control={control}
                              render={({ field: checkboxField }) => (
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      color="primary"
                                      checked={checkboxField.value}
                                      onChange={(e) =>
                                        checkboxField.onChange(e.target.checked)
                                      }
                                      sx={{
                                        '& .MuiSvgIcon-root': {
                                          display: 'none',
                                        },
                                        '&::after': {
                                          content: '""',
                                          display: 'block',
                                          borderRadius: '4px',
                                        },
                                      }}
                                      icon={
                                        <img
                                          src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                                          alt="unchecked"
                                          style={{ width: 14, height: 14 }}
                                        />
                                      }
                                      checkedIcon={
                                        <img
                                          src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                                          alt="checked"
                                          style={{ width: 14, height: 14 }}
                                        />
                                      }
                                    />
                                  }
                                  sx={{
                                    '& .MuiFormControlLabel-label': {
                                      fontSize: '14px',
                                      fontFamily: 'DM Sans',
                                    },
                                  }}
                                  label="Make it Required"
                                />
                              )}
                            />
                          </div>
                          <Controller
                            name={`customFields.${fieldIndex}.label`}
                            control={control}
                            render={({ field: labelField }) => (
                              <TextField
                                fullWidth
                                placeholder="e.g. License issued from where"
                                type="text"
                                color="info"
                                size="small"
                                value={labelField.value}
                                onChange={(e) =>
                                  labelField.onChange(e.target.value)
                                }
                                error={
                                  !!errors.customFields?.[fieldIndex]?.label
                                }
                              />
                            )}
                          />
                          {errors.customFields?.[fieldIndex]?.label && (
                            <FormHelperText error>
                              {errors.customFields[fieldIndex]?.label?.message}
                            </FormHelperText>
                          )}
                        </div>

                        {/* Field Type */}
                        <div className="md:w-40">
                          <label className="form-label">Field Type</label>
                          <Controller
                            name={`customFields.${fieldIndex}.fieldType`}
                            control={control}
                            render={({ field: typeField }) => (
                              <Select
                                fullWidth
                                size="small"
                                value={typeField?.value}
                                onChange={(e) => {
                                  const newValue = e.target?.value;
                                  typeField.onChange(newValue);

                                  // Initialize options array when switching to Dropdown
                                  if (
                                    newValue ===
                                      'e6b927e5-5d55-468d-af3b-6fb0722fa011' &&
                                    (!field.options ||
                                      field.options.length === 0)
                                  ) {
                                    update(fieldIndex, {
                                      ...customFields[fieldIndex],
                                      fieldType: newValue,
                                      options: [''],
                                    });
                                  } else {
                                    // For non-Dropdown types, clear options
                                    if (
                                      newValue !==
                                      'e6b927e5-5d55-468d-af3b-6fb0722fa011'
                                    ) {
                                      update(fieldIndex, {
                                        ...customFields[fieldIndex],
                                        fieldType: newValue,
                                        options: undefined,
                                      });
                                    }
                                  }
                                }}
                                IconComponent={() => (
                                  <img
                                    src={FilterCaret}
                                    alt="dropdown"
                                    style={{
                                      width: '16px',
                                      height: '16px',
                                      marginRight: '10px',
                                    }}
                                  />
                                )}
                              >
                                {allFields.map((i: any) => (
                                  <MenuItem key={i?.value} value={i?.value}>
                                    {i.label}
                                  </MenuItem>
                                ))}
                              </Select>
                            )}
                          />
                        </div>

                        {/* Action Buttons */}
                        <Box sx={{ display: 'flex', gap: 1, pt: 3 }}>
                          <button
                            type="button"
                            className="btn btn-outline-primary btn-small copy-btn"
                            onClick={addCustomField}
                          >
                            <img src={AddIcon} alt="AddIcon" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCustomField(fieldIndex)}
                            className="btn btn-outline-danger btn-small copy-btn"
                            disabled={fields.length === 1}
                            style={{
                              opacity: fields.length === 1 ? 0.5 : 1,
                              cursor:
                                fields.length === 1 ? 'not-allowed' : 'pointer',
                            }}
                          >
                            <img alt="delete-icon" src={DeleteIconStaff} />
                          </button>
                        </Box>
                      </div>

                      {/* Dropdown Options Section - Use currentFieldType */}
                      {currentFieldType ===
                        'e6b927e5-5d55-468d-af3b-6fb0722fa011' && (
                        <div className="bg-light flex flex-col rounded-lg p-4 mt-4">
                          <h6 className="font-semibold mb-3">
                            Add Options (Dropdown listing)
                          </h6>

                          <div className="space-y-3">
                            {customFields[fieldIndex]?.options?.map(
                              (option: string, optionIndex: number) => (
                                <Box
                                  key={`${fieldIndex}-option-${optionIndex}`}
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1.5,
                                  }}
                                >
                                  <GripVertical
                                    size={20}
                                    className="text-[#222222] cursor-move"
                                  />
                                  <Controller
                                    name={`customFields.${fieldIndex}.options.${optionIndex}`}
                                    control={control}
                                    render={({ field: optionField }) => (
                                      <TextField
                                        fullWidth
                                        size="small"
                                        placeholder="Label Name e.g. Victoria, Queensland"
                                        value={optionField.value || ''}
                                        onChange={(e) =>
                                          optionField.onChange(e.target.value)
                                        }
                                      />
                                    )}
                                  />
                                  {(customFields[fieldIndex]?.options?.length ||
                                    0) > 1 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeOption(fieldIndex, optionIndex)
                                      }
                                      className="btn btn-outline-danger btn-small copy-btn"
                                    >
                                      <img
                                        alt="delete-icon"
                                        src={DeleteIconStaff}
                                      />
                                    </button>
                                  )}
                                </Box>
                              ),
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => addOption(fieldIndex)}
                            className="btn self-end btn-primary btn-small mt-2"
                          >
                            Add Other Options
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {/* Issue Date Visibility */}
          <div className="form-group mt-5">
            <label className="text-base font-medium">
              Issue Date Visibility
            </label>
            <Controller
              name="issueDateVisibility"
              control={control}
              render={({ field }) => (
                <div className="flex gap-6">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value === 'None'}
                        onChange={() => field.onChange('None')}
                        icon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1px solid #01ADEF',
                            }}
                          />
                        }
                        checkedIcon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                backgroundColor: '#01ADEF',
                              }}
                            />
                          </div>
                        }
                      />
                    }
                    sx={{
                      color: '#222222', // label color
                      '& .MuiFormControlLabel-label': {
                        color: '#222222', // ensures correct label styling
                      },
                    }}
                    label="None"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value === 'Optional'}
                        onChange={() => field.onChange('Optional')}
                        icon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                            }}
                          />
                        }
                        checkedIcon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                backgroundColor: '#01ADEF',
                              }}
                            />
                          </div>
                        }
                      />
                    }
                    sx={{
                      color: '#222222',
                      '& .MuiFormControlLabel-label': {
                        color: '#222222',
                      },
                    }}
                    label="Optional"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value === 'Required'}
                        onChange={() => field.onChange('Required')}
                        icon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                            }}
                          />
                        }
                        checkedIcon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                backgroundColor: '#01ADEF',
                              }}
                            />
                          </div>
                        }
                      />
                    }
                    sx={{
                      color: '#222222',
                      '& .MuiFormControlLabel-label': {
                        color: '#222222',
                      },
                    }}
                    label="Required"
                  />
                </div>
              )}
            />
          </div>

          {/* Issue Date Visibility Label */}
          {(watch('issueDateVisibility') === 'Optional' ||
            watch('issueDateVisibility') === 'Required') && (
            <div className="form-group -mt-5">
              <label className="text-lg text-[#222222] font-medium">
                Issue Date Visibility Label
              </label>
              <p className="text-sm text-[#222222] mb-2">
                Shown when people are adding this expiry if blank will default
                to "Issue Date"
              </p>
              <TextField
                fullWidth
                placeholder="e.g. License Expiry Date"
                type="text"
                color="info"
                size="small"
                {...register('issueDateLabel')}
              />
            </div>
          )}

          {/* Expiry Visibility */}
          <div className="form-group -mt-2 ">
            <label className="text-base text-[#222222] font-medium">
              Expiry Visibility
            </label>
            <Controller
              name="expiryVisibility"
              control={control}
              render={({ field }) => (
                <div className="flex gap-6">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value === 'None'}
                        onChange={() => field.onChange('None')}
                        icon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                            }}
                          />
                        }
                        checkedIcon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                backgroundColor: '#01ADEF',
                              }}
                            />
                          </div>
                        }
                      />
                    }
                    sx={{
                      color: '#222222', // label color
                      '& .MuiFormControlLabel-label': {
                        color: '#222222', // ensures correct label styling
                      },
                    }}
                    label="None"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value === 'Optional'}
                        onChange={() => field.onChange('Optional')}
                        icon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                            }}
                          />
                        }
                        checkedIcon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                backgroundColor: '#01ADEF',
                              }}
                            />
                          </div>
                        }
                      />
                    }
                    sx={{
                      color: '#222222', // label color
                      '& .MuiFormControlLabel-label': {
                        color: '#222222', // ensures correct label styling
                      },
                    }}
                    label="Optional"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value === 'Required'}
                        onChange={() => field.onChange('Required')}
                        icon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                            }}
                          />
                        }
                        checkedIcon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                backgroundColor: '#01ADEF',
                              }}
                            />
                          </div>
                        }
                      />
                    }
                    sx={{
                      color: '#222222', // label color
                      '& .MuiFormControlLabel-label': {
                        color: '#222222', // ensures correct label styling
                      },
                    }}
                    label="Required"
                  />
                </div>
              )}
            />
          </div>

          {/* Expiry Date Label */}
          {(watch('expiryVisibility') === 'Optional' ||
            watch('expiryVisibility') === 'Required') && (
            <div className="form-group -mt-5">
              <label className="text-lg font-medium text-[#222222]">
                Expiry Date Label
              </label>
              <p className="text-sm mb-2 text-[#222222]">
                Shown when people are adding this expiry if blank will default
                to "Expiry Date"
              </p>

              <TextField
                fullWidth
                placeholder="e.g. License Expiry Date"
                type="text"
                color="info"
                size="small"
                {...register('expiryDateLabel')}
              />
            </div>
          )}

          {/* How long it's valid */}
          <div className="form-group -mt-2">
            <label className="form-label">How long it's valid</label>
            <TextField
              fullWidth
              placeholder="Enter Validity in month"
              type="text"
              color="info"
              size="small"
              {...register('validityPeriod')}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Applies where</label>
            <Controller
              name="state"
              control={control}
              render={({ field }) => (
                <MultiSelectSearch
                  name="state"
                  options={stateList}
                  value={field.value || []}
                  onChange={(selectedArr) => {
                    const uniqueArr = Array.isArray(selectedArr)
                      ? Array.from(new Set(selectedArr.filter(Boolean)))
                      : [];
                    field.onChange(uniqueArr);
                  }}
                  placeholder="Select States"
                  searchConfig={{
                    placeholder: 'Search State',
                    maxHeight: 250,
                    fontColor: '#222',
                    fontWeight: 500,
                    selectBoxHeight: '20px',
                    maxLength: 40,
                  }}
                />
              )}
            />
          
          </div>
          <div className="form-group -mt-1">
            <Controller
              name="sendExpiryWarning"
              control={control}
              render={({ field: checkboxField }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      color="primary"
                      checked={checkboxField.value}
                      onChange={(e) => checkboxField.onChange(e.target.checked)}
                      sx={{
                        '& .MuiSvgIcon-root': {
                          display: 'none',
                        },
                        '&::after': {
                          content: '""',
                          display: 'block',
                          borderRadius: '4px',
                        },
                      }}
                      icon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                          alt="unchecked"
                          style={{ width: 20, height: 20 }}
                        />
                      }
                      checkedIcon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                          alt="checked"
                          style={{ width: 20, height: 20 }}
                        />
                      }
                    />
                  }
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: '16px',
                      fontFamily: 'DM Sans',
                      color: '#222222',
                    },
                  }}
                  label="Send expiry warning events for notifications"
                />
              )}
            />
          </div>

          {/* Expiry Risk Events - Show when sendExpiryWarning is true */}
          {watch('sendExpiryWarning') && (
            <>
              <div className="ml-7  -mt-4">
                <p className="text-base mb-3">
                  Leavening an risk event (days before expiry)
                </p>

                <div className="form-group mb-3">
                  <label className="form-label text-sm">
                    Low expiry risk event (days before expiry)
                  </label>
                  <TextField
                    fullWidth
                    placeholder="60"
                    type="number"
                    color="info"
                    size="small"
                    {...register('lowExpiryRisk')}
                  />
                </div>

                <div className="form-group mb-3">
                  <label className="form-label text-sm">
                    Medium expiry risk event (days before expiry)
                  </label>
                  <TextField
                    fullWidth
                    placeholder="30"
                    type="number"
                    color="info"
                    size="small"
                    {...register('mediumExpiryRisk')}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label text-sm">
                    High expiry risk event (days before expiry)
                  </label>
                  <TextField
                    fullWidth
                    placeholder="5"
                    type="number"
                    color="info"
                    size="small"
                    {...register('highExpiryRisk')}
                  />
                </div>
              </div>
            </>
          )}

          {/* Limit this worker's hours */}
          <div className="form-group -mt-3">
            <Controller
              name="limitWorkerHours"
              control={control}
              render={({ field: checkboxField }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      color="primary"
                      checked={checkboxField.value}
                      onChange={(e) => checkboxField.onChange(e.target.checked)}
                      sx={{
                        '& .MuiSvgIcon-root': {
                          display: 'none',
                        },
                        '&::after': {
                          content: '""',
                          display: 'block',
                          borderRadius: '4px',
                        },
                      }}
                      icon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                          alt="unchecked"
                          style={{ width: 20, height: 20 }}
                        />
                      }
                      checkedIcon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                          alt="checked"
                          style={{ width: 20, height: 20 }}
                        />
                      }
                    />
                  }
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: '16px',
                      fontFamily: 'DM Sans',
                      color: '#222222',
                    },
                  }}
                  label="Limit this worker's hours"
                />
              )}
            />
          </div>

          {/* Hours Restriction - Show when limitWorkerHours is true */}
          {watch('limitWorkerHours') && (
            <div className="ml-7  -mt-4">
              <p className="text-sm  mb-2">
                Enable this option if the worker has a maximum hours restriction
                (e.g. due to a visa condition).
              </p>
              <p className="text-xs  mb-2">
                Use this to manage work limits such as student visa
                requirements.
              </p>

              <Controller
                name="hoursRestrictionType"
                control={control}
                render={({ field }) => (
                  <div className="flex gap-6 mb-1">
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value === 'perWeek'}
                          onChange={() => field.onChange('perWeek')}
                          icon={
                            <div
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: '50%',
                                border: '1.5px solid #01ADEF',
                              }}
                            />
                          }
                          checkedIcon={
                            <div
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: '50%',
                                border: '1.5px solid #01ADEF',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <div
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  backgroundColor: '#01ADEF',
                                }}
                              />
                            </div>
                          }
                        />
                      }
                      sx={{
                        color: '#222222',
                        '& .MuiFormControlLabel-label': {
                          color: '#222222',
                        },
                      }}
                      label="Per Week"
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value === 'perFortnight'}
                          onChange={() => field.onChange('perFortnight')}
                          icon={
                            <div
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: '50%',
                                border: '1.5px solid #01ADEF',
                              }}
                            />
                          }
                          checkedIcon={
                            <div
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: '50%',
                                border: '1.5px solid #01ADEF',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <div
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  backgroundColor: '#01ADEF',
                                }}
                              />
                            </div>
                          }
                        />
                      }
                      sx={{
                        color: '#222222',
                        '& .MuiFormControlLabel-label': {
                          color: '#222222',
                        },
                      }}
                      label="Per Fortnight"
                    />
                  </div>
                )}
              />

              <div className="form-group">
                <TextField
                  fullWidth
                  placeholder="0"
                  type="number"
                  color="info"
                  size="small"
                  {...register('maxHours')}
                />
              </div>
            </div>
          )}

          {/* Block roster publishing */}
          <div className="form-group -mt-3 ">
            <Controller
              name="blockRosterPublishing"
              control={control}
              render={({ field: checkboxField }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      color="primary"
                      checked={checkboxField.value}
                      onChange={(e) => checkboxField.onChange(e.target.checked)}
                      sx={{
                        '& .MuiSvgIcon-root': {
                          display: 'none',
                        },
                        '&::after': {
                          content: '""',
                          display: 'block',
                          borderRadius: '4px',
                        },
                      }}
                      icon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                          alt="unchecked"
                          style={{ width: 20, height: 20 }}
                        />
                      }
                      checkedIcon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                          alt="checked"
                          style={{ width: 20, height: 20 }}
                        />
                      }
                    />
                  }
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: '16px',
                      fontFamily: 'DM Sans',
                      color: '#222222',
                    },
                  }}
                  label="Block roster publishing"
                />
              )}
            />
            <p className="text-sm text-[#222222] ml-8 mt-1">
              If the qualification is expired, pending approval, or maximum
              hours are breached when effective, the worker will be blocked from
              being published and shifts will be unclaimable.
            </p>
          </div>
          <div className="form-group ">
            <label className="text-lg font-medium">
              Attachment Requirement
            </label>
            <Controller
              name="attachmentRequire"
              control={control}
              render={({ field }) => (
                <div className="flex gap-6">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value === 'optional'}
                        onChange={() => field.onChange('optional')}
                        icon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                            }}
                          />
                        }
                        checkedIcon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                backgroundColor: '#01ADEF',
                              }}
                            />
                          </div>
                        }
                      />
                    }
                    sx={{
                      color: '#222222',
                      '& .MuiFormControlLabel-label': {
                        color: '#222222',
                      },
                    }}
                    label="Optional"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={field.value === 'atleast1'}
                        onChange={() => field.onChange('atleast1')}
                        icon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                            }}
                          />
                        }
                        checkedIcon={
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              border: '1.5px solid #01ADEF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <div
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                backgroundColor: '#01ADEF',
                              }}
                            />
                          </div>
                        }
                      />
                    }
                    sx={{
                      color: '#222222',
                      '& .MuiFormControlLabel-label': {
                        color: '#222222', 
                      },
                    }}
                    label="At Least 1 Require"
                  />
                </div>
              )}
            />
          </div>
          <div className="form-group ">
            <label className="text-lg font-medium">Advance</label>
            <Controller
              name="advance"
              control={control}
              render={({ field: checkboxField }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      color="primary"
                      checked={checkboxField.value}
                      onChange={(e) => checkboxField.onChange(e.target.checked)}
                      sx={{
                        '& .MuiSvgIcon-root': {
                          display: 'none',
                        },
                        '&::after': {
                          content: '""',
                          display: 'block',
                          borderRadius: '4px',
                        },
                      }}
                      icon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                          alt="unchecked"
                          style={{ width: 20, height: 20 }}
                        />
                      }
                      checkedIcon={
                        <img
                          src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                          alt="checked"
                          style={{ width: 20, height: 20 }}
                        />
                      }
                    />
                  }
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: '16px',
                      fontFamily: 'DM Sans',
                      color: '#222222',
                    },
                  }}
                  label="Automatically add and remove Staff with this qualification to Area that require it"
                />
              )}
            />
          </div>
          <div className="form-group -mt-2">
            <label className="form-label">Note</label>

            <TextareaAutosize
              minRows={3}
              className="custom-leave-textarea autosize-textarea"
              {...register('note')}
              maxLength={200}
              placeholder="Add any additional notes about this qualification"
            />
          </div>
        </div>
      )}
    </PrimaryOffCanvas>
  );
};
