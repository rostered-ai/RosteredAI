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
  Box,
} from '@mui/material';
import { GripVertical, Plus } from 'lucide-react';
import FilterCaret from '@/assets/FilterCaret.svg';
import AddIcon from '@/assets/AddIcon.svg';
import DeleteIconStaff from '@/assets/deleteIcon.svg';
import { getData, postData } from '@/services/apiservices';
import { getAdminAI, getUserAI } from '@/lib/auth';
import { toast } from 'react-toastify';
import MultiSelectSearch from '@/components/ui/StateSelectWithSearch/MultiSelectSearch';
import { useRefetchData } from '../admin-store';
import MultiSelectDropdownChip from '@/components/ui/MultiSelectDropdown/MultiSelectDropdownChip';

interface NewQualificationProps {
  open: boolean;
  onClose: () => void;
  qualification: any;
}

// Enhanced schema with custom fields validation
const qualificationSchema = z.object({
  selectedIndustries: z
    .array(
      z.object({
        label: z.string(),
        value: z.string().nullable(),
      }),
    )
    .min(1, 'At least one industry must be selected')
    .nullable()
    .refine((val) => val !== null && val.length > 0, {
      message: 'At least one industry must be selected',
    }),
  state: z.array(z.string()).optional().default([]),
  qualificationType: z.string().min(1, 'Select Qualification Type Is Required'),
  qualificationName: z.string().min(1, 'Enter Qualification Name'),
  registerNumberLabel: z.string().optional(),
  customFields: z.array(
    z.object({
      label: z.string().optional(),
      isRequired: z.boolean(),
      fieldType: z.string(),
      options: z.array(z.string()).optional(),
    }),
  ),
  issueDateVisibility: z.string().optional(),
  issueDateLabel: z.string().optional(),
  expiryVisibility: z.string().optional(),
  expiryDateLabel: z.string().optional(),
  validityPeriod: z.string().optional(),
});

type QualificationFormData = z.infer<typeof qualificationSchema>;
interface Industry {
  name: string;
  id: number;
}
export const EditAdminQualification: React.FC<NewQualificationProps> = ({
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
      selectedIndustries: [],
      state: [],
      qualificationType: '',
      qualificationName: '',
      registerNumberLabel: '',
      customFields: [],
      issueDateVisibility: 'None',
      issueDateLabel: '',
      expiryVisibility: 'None',
      expiryDateLabel: '',
      validityPeriod: '',
    },
  });

  // useFieldArray for managing custom fields
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'customFields',
  });

  const { setRefetchData } = useRefetchData();
  // Watch values
  const customFields = watch('customFields');
  const [isLoading, setIsloading] = useState<boolean>(false);
  const [selectedQualification, setSelectedQualification] = useState<any>(null);
  const [industryList, setIndustryList] = useState<any>([]);
  const [qualificationType, setQualificationType] = useState([]);
  const [allFields, setAllFields] = useState([]);
  const [stateList, setStateList] = useState([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const [selectedInstry, setSelectedIndustry] = useState<
    { label: string; value: any }[]
  >([]);
  const admin = getAdminAI();

  useEffect(() => {
    (async () => {
      try {
        setIsloading(true);
        const responseIndustry: any = await getData(
          'tenant',
          `/api/tenant/V2/get-industry-list`,
        );

        setIndustryList(responseIndustry);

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

        const states =
          responseStates
            ?.map((item: any) => ({
              label: item?.name,
              value: item?.tblLookUpId,
            }))
            .filter((item: any) => item.value) || [];
        setStateList(states);
        setIsloading(false);
      } catch (err: any) {
        setIsloading(false);
        console.error('Error fetching locations:', err);
      }
    })();
  }, []);
  useEffect(() => {
    if (qualification?.tblQualificationId && industryList.length > 0) {
      (async () => {
        try {
          setIsloading(true);
          const response: any = await getData(
            'staff',
            `/get-qualification-details?qualificationId=${qualification?.tblQualificationId}`,
          );
          console.log(response, 'response');
          const mappedStates =
            response.stateMappings?.map((mapping: any) => mapping.stateId) ||
            [];
          const industryAwardOptions = (response?.industryMappings || [])
            .filter(
              (mapping: any) =>
                mapping?.tblTenantIndustryId && mapping?.industryName,
            )
            .map((mapping: any) => ({
              label: mapping.industryName,
              value: mapping.tblTenantIndustryId,
            }));

          // Set local state first
          setSelectedIndustry(industryAwardOptions);
          console.log(industryAwardOptions, 'indurst');
          setSelectedIndustry(industryAwardOptions);
          reset({
            registerNumberLabel: response.registrationNumberLabel,
            validityPeriod: response?.qualificationValidity.toString(),
            qualificationName: response.qualificationName,
            qualificationType: response.tblQualificationTypeId,
            state: mappedStates,
            selectedIndustries: industryAwardOptions,
            issueDateLabel: response.issueDateLabel,
            issueDateVisibility:
              response.issueDateRequired === 1 ? 'Required' : 'Optional',
            expiryVisibility:
              response.expiryDateRequired === 1 ? 'Required' : 'Optional',
            expiryDateLabel: response.expiryDateLabel,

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
  }, [qualification, industryList]);
  const handleClose = () => {
    setSelectedIndustry([]);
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
      tblQualificationId: qualification.tblQualificationId,
      parentAdminTblQualificationId: '00000000-0000-0000-0000-000000000000',
      tenantId: '00000000-0000-0000-0000-000000000000',
      qualificationTypeId: data.qualificationType,
      qualificationName: data.qualificationName,
      registrationNumberLabel:
        data.registerNumberLabel ?? 'Registration Number',
      issueDateRequired: data.issueDateVisibility === 'Required' ? 1 : 0,
      issueDateLabel: data.issueDateLabel,
      expiryDateRequired: data.expiryVisibility === 'Required' ? 1 : 0,
      expiryDateLabel: data.expiryDateLabel,
      qualificationValidity:
        data.validityPeriod === '' ? 0 : Number(data.validityPeriod),
      status: true,

      createdBy: admin?.id,
      additionalFields:
        data.customFields.length > 0
          ? data.customFields.map((field) => ({
              tblQualificationAdditionalFieldId:
                '00000000-0000-0000-0000-000000000000',
              label: field.label,
              fieldTypeId: field.fieldType,
              fieldRequired: field.isRequired,
              optionValue: field.options ? field.options.join(',') : '',
              createdBy: admin?.id,
            }))
          : [],
      stateMappings:
        data?.state?.map((field: any) => ({
          tblQualificationStateMappingId:
            '00000000-0000-0000-0000-000000000000',
          stateId: field,
          createdBy: admin?.id,
        })) || [],

      industryMappings:
        data?.selectedIndustries?.map((field: any) => ({
          tblQualificationIndustryMappingId:
            '00000000-0000-0000-0000-000000000000',
          tblTenantIndustryId: field.value,
          createdBy: admin?.id,
        })) || [],
    };
    try {
      const post = await postData(
        'staff',
        '/add-update-qualification',
        finalData,
      );
      setRefetchData();
      toast.success('Add New Qualification Successfully');
      handleClose();
    } catch (error) {
      toast.error('Something went wrong');
    }
  };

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
    remove(fieldIndex);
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
  const handleIndustryChange = (
    newValue: React.SetStateAction<{ label: string; value: any }[]>,
  ) => {
    const resolvedValue =
      typeof newValue === 'function' ? newValue(selectedInstry) : newValue;
    setSelectedIndustry(resolvedValue);
    setValue('selectedIndustries', resolvedValue);
    // trigger('selectedDocuments');
  };
  return (
    <PrimaryOffCanvas
      open={open}
      onClose={handleCloseOutside}
      title={`Edit ${qualification?.qualificationName}`}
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
      <div className="inner-form-section">
        <div className="form-group">
          <label className="form-label" style={{ color: '#222222' }}>
            Applicable Industries <span style={{ color: 'red' }}>*</span>
          </label>
          <Controller
            name="selectedIndustries"
            control={control}
            render={({ field }) => (
              <MultiSelectDropdownChip
                anchorEl={anchorEl}
                setAnchorEl={setAnchorEl}
                selectedQualification={selectedInstry}
                setSelectedQualification={handleIndustryChange}
                options={(industryList || [])
                  .filter((s: any) => s?.tblIndustryId && s?.name)
                  .map((s: any) => ({
                    label: s.name,
                    value: s.tblIndustryId,
                  }))}
                title="Select one or more Industries"
                searchTitle="Select Industries"
                error={!!errors.selectedIndustries}
                inputPlaceholder="Select Industries"
              />
            )}
          />
          {typeof errors.selectedIndustries?.message === 'string' && (
            <FormHelperText error>
              {errors.selectedIndustries.message}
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
        <div className="form-group">
          <label className="form-label">
            Select Qualification Type <span style={{ color: 'red' }}>*</span>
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

        <h5 className="inner-form-title">Register Number Label</h5>
        <p className="">
          Shown when people are adding this qualification if blank will default
          to "Registration Number"
        </p>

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
          {fields.length === 0 && (
            <div className="flex justify-end mt-3">
              <button
                onClick={() =>
                  append({
                    label: '',
                    isRequired: false,
                    fieldType: 'e6b927e5-5d55-468d-af3b-6fb0722fa011',
                    options: [''],
                  })
                }
                className="btn  btn-primary btn-small "
              >
                <Plus className="w-5" /> Add Another
              </button>
            </div>
          )}

          {fields.length > 0 && (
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
                              error={!!errors.customFields?.[fieldIndex]?.label}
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
                      <div className="w-44">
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
                                e.stopPropagation();
                                const newValue = e.target.value;
                                typeField.onChange(newValue);

                                // Initialize options array when switching to Dropdown

                                const currentField = customFields[fieldIndex];

                                if (
                                  newValue ===
                                  'e6b927e5-5d55-468d-af3b-6fb0722fa011'
                                ) {
                                  // Switching to Dropdown - initialize options if needed
                                  if (
                                    !currentField.options ||
                                    currentField.options.length === 0
                                  ) {
                                    setValue(
                                      `customFields.${fieldIndex}.options`,
                                      [''],
                                    );
                                  }
                                } else {
                                  // Not a Dropdown - clear options
                                  setValue(
                                    `customFields.${fieldIndex}.options`,
                                    undefined,
                                  );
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
                                <MenuItem key={i.value} value={i.value}>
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
          <label className="text-base font-medium">Issue Date Visibility</label>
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
            <label className="text-lg font-medium">
              Issue Date Visibility Label
            </label>
            <p className="text-sm mb-2">
              Shown when people are adding this expiry if blank will default to
              "Issue Date"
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
          <label className="text-base font-medium">Expiry Visibility</label>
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
            <label className="text-lg font-medium">Expiry Date Label</label>
            <p className="text-sm mb-2">
              Shown when people are adding this expiry if blank will default to
              "Expiry Date"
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
                  borderColor: '#BBBBBB',
                  fontWeight: 500,
                  selectBoxHeight: '20px',
                  maxLength: 40,
                }}
              />
            )}
          />
        </div>
        <div className="form-group -mt-2">
          <label className="form-label">How long it's valid</label>
          <TextField
            fullWidth
            placeholder="Enter Validity in month"
            type="number"
            color="info"
            size="small"
            {...register('validityPeriod')}
          />
        </div>
      </div>
    </PrimaryOffCanvas>
  );
};
