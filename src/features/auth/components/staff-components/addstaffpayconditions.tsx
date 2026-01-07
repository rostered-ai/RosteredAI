import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Grid,
  InputAdornment,
  Radio,
  RadioGroup,
  SelectChangeEvent,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import MultiFileUploaderCard from '@/components/ui/logo-uploader/variants/MultiFileUploaderCard';

import { getUserAI } from '@/lib/auth';
import {
  getData,
  newPostData,
  postData,
  postDataWithFormData,
} from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import DollarIcon from '../../../../assets/BlueDollarIcon.svg';
import classes from '../tenant-components/TenantRegistrationMain.module.css';

import { AddStaffWeeklySchedule } from './addstaffweeklyschedule';
import { userPaperlessStaff } from './reuseablestores';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import InformationTooltipIcon, {
  InformationTooltipWithoutAsterisk,
} from '../location-area/updatedAddLocation/InformationTooltipIcon';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import MultiSelectDropdownChip from '@/components/ui/MultiSelectDropdown/MultiSelectDropdownChip';
import SendContractPanel from '../contract/documentTemplate/SendContractPanel';

interface FormFields {
  industryAward: string;
  employmentType: string;
  classificationLevel: string;
  allowances: string;
  additionalTags: string;
  contract: string;
  document: string;
  dateOfBirth: string;
  overridingHourlyRate: any;
  annualSalary: any;
  contractedWeeklyHours: any;
  EmployeeStartDate: string;
  effectiveDate: string;
  weeklyHours: string;
  uploadedFiles: any[];
  OverridingHourlyRate: any;
  position: string;
  weeklyAvailability: string;
}
const createInitialWeekDays = () => [
  {
    week: [
      {
        day: 'Monday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Tuesday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Wednesday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Thursday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Friday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Saturday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Sunday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
    ],
    alternateweek: [
      {
        day: 'Monday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Tuesday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Wednesday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Thursday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Friday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Saturday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
      {
        day: 'Sunday',
        hours: { start: '', finish: '' },
        hoursPerWeek: 0,
        breaks: 0,
        breaksArray: [{ startTime: '', endTime: '', paid: false, min: 0 }],
        area: '',
      },
    ],
  },
];
export const AddStaffPayConditions = ({
  handleBack,
  handleNext,
}: {
  handleBack: any;
  handleNext: any;
}) => {
  const [openDocuments, setOpenDocuments] = useState(false);
  const [industryAward, setIndustryAwards] = useState([]);
  const [employeeType, setemployeeType] = useState([]);
  const [positionList, setPositionList] = useState([]);
  const [classification, setclassification] = useState([]);
  const [allowances, setallowances] = useState([]);
  const [additionalTags, setadditionalTags] = useState([]);
  const id = getUserAI();
  const [loading, setLoading] = useState(false);
  const { StaffPaperlessId } = userPaperlessStaff();
  const [weekDays, setWeekDays] = useState<any[]>(() =>
    createInitialWeekDays(),
  );
  const [anchorElc, setAnchorElc] = useState<null | HTMLElement>(null);
  const [anchorEld, setAnchorEld] = useState<null | HTMLElement>(null);
  const [contractList, setContractList] = useState([]);
  const [documentList, setDocumentList] = useState([]);
  const [selectedContracts, setSelectedContracts] = useState<
    { label: string; value: any }[]
  >([]);
  const [selectedDocuments, setSelectedDocuments] = useState<
    { label: string; value: any }[]
  >([]);

  const formatDate = (date: Date) => {
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  };
  const [formData, setFormData] = useState<FormFields>({
    industryAward: '',
    employmentType: '',
    contract: '',
    document: '',
    classificationLevel: '',
    allowances: '',
    additionalTags: '',
    dateOfBirth: '',
    overridingHourlyRate: '',
    annualSalary: '',
    contractedWeeklyHours: '',
    EmployeeStartDate: '',
    effectiveDate: '',
    uploadedFiles: [],
    weeklyHours: '',
    position: '',
    weeklyAvailability: 'Every Week',
    OverridingHourlyRate: '',
  });
  const [errors, setErrors] = useState<Partial<FormFields>>({});

const generateFileKey = (file: File): string =>
  `${file.name}_${file.size}_${file.lastModified}`;

// Helper function to build a map
const buildExistingFileMap = (files: File[]): Map<string, File> => {
  const map = new Map<string, File>();
  for (const file of files) {
    map.set(generateFileKey(file), file);
  }
  return map;
};

// Main function (flat, no nested lambdas)
const getUniqueNewFiles = (newFiles: File[], existingFiles: File[]): File[] => {
  const existingFileMap = buildExistingFileMap(existingFiles);
  const uniqueFiles: File[] = [];

  for (const newFile of newFiles) {
    const key = generateFileKey(newFile);
    if (!existingFileMap.has(key)) {
      uniqueFiles.push(newFile);
    }
  }

  return uniqueFiles;
};
const getDatesForNextWeek = (baseDateStr?: string) => {
  const dates: string[] = [];
  const base = baseDateStr ? new Date(baseDateStr) : new Date();

  const normalized = new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate(),
  );

  const day = normalized.getDay();
  const daysUntilMonday = (1 - day + 7) % 7;
  const startMonday = new Date(normalized);
  startMonday.setDate(normalized.getDate() + daysUntilMonday);

  for (let i = 0; i < 7; i++) {
    const nextDate = new Date(startMonday);
    nextDate.setDate(startMonday.getDate() + i);
    dates.push(formatDate(nextDate));
  }
  return dates;
};

const weekDates = getDatesForNextWeek(formData.effectiveDate);
const readFileAsDataURL = (file: File, callback: (result: string) => void) => {
  const reader = new FileReader();
  reader.onload = () => callback(reader.result as string);
  reader.readAsDataURL(file);
};

const handleFileChange = (newFiles: File[]) => {
  setFormData((prev) => {
    const existingFiles = prev.uploadedFiles || [];
    const uniqueNewFiles = getUniqueNewFiles(newFiles, existingFiles);
    const combinedFiles = [...existingFiles, ...uniqueNewFiles];
    return { ...prev, uploadedFiles: combinedFiles };
  });

  if (newFiles.length === 0) return;

  readFileAsDataURL(newFiles[0], (result) => {
    setFormData((prev) => ({
      ...prev,
      attachment: result,
    }));
  });
};

const handleRemoveFile = (index: number) => {
  setFormData((prev) => {
    const updatedFiles = [...(prev.uploadedFiles || [])];
    updatedFiles.splice(index, 1);

    return {
      ...prev,
      uploadedFiles: updatedFiles,
      attachment:
        updatedFiles.length > 0 ? URL.createObjectURL(updatedFiles[0]) : '',
    };
  });
};

const handleChangeSelect = (e: SelectChangeEvent<string>) => {
  const { name, value } = e.target;

  const fieldName = name as keyof FormFields;

  setFormData((prevData) => ({
    ...prevData,
    [fieldName]: value,
  }));
  validateField(fieldName, value);
};

const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target;
  if (!Object.keys(formData).includes(name)) return;
  // Check if the field is one of the numeric fields
  if (
    ['annualSalary', 'overridingHourlyRate', 'contractedWeeklyHours'].includes(
      name,
    )
  ) {
    if (!/^\d*$/.test(value)) return; // Allow only integers
  }
  console.log('value', value);

  const fieldName = name as keyof FormFields;

  setFormData((prevData) => ({
    ...prevData,
    [fieldName]: value,
  }));

  validateField(fieldName, value);
};

const buildFinalPayload = (
  weekDays: any[],
  weekDates: string[], // 7 dates: Monday → Sunday
) => {
  const result: any[] = [];

  const group = weekDays[0];

  const mergeWeekData = [...group.week, ...group.alternateweek]; // ← normal + alternate week combined

  // For week & alternateWeek, pick only those having start & finish
  mergeWeekData.forEach((day: any, index: number) => {
    if (!day.hours.start || !day.hours.finish) return;

    const dateStr = weekDates[index % 7];
    const workDateISO = dayjs(dateStr, 'D MMM YYYY').toISOString();

    const shiftId = '00000000-0000-0000-0000-000000000000';
    const regularHourId = '00000000-0000-0000-0000-000000000000';

    const shift = {
      tblRegularHoursShiftId: shiftId,
      tblRegularHourId: regularHourId,
      startTime: dayjs(
        `${dateStr} ${day.hours.start}`,
        'D MMM YYYY HH:mm',
      ).toISOString(),
      endTime: dayjs(
        `${dateStr} ${day.hours.finish}`,
        'D MMM YYYY HH:mm',
      ).toISOString(),
      createdBy: id?.id,
      area: 0,
      tblTenantAreaId: day.area || null,
      tblRegularHourShiftBreakRequests: day.breaksArray
        .filter((b: any) => b.startTime && b.endTime)
        .map((b: any) => ({
          tblRegularHourShiftBreakId: '00000000-0000-0000-0000-000000000000',
          tblRegularHoursShiftId: shiftId,
          breakStart: dayjs(
            `${dateStr} ${b.startTime}`,
            'D MMM YYYY HH:mm',
          ).toISOString(),
          breakEnd: dayjs(
            `${dateStr} ${b.endTime}`,
            'D MMM YYYY HH:mm',
          ).toISOString(),
          isPaid: b.paid,
          createdBy: id?.id,
        })),
    };

    result.push({
      tblStaffContractId: '00000000-0000-0000-0000-000000000000',
      tblRegularHourId: regularHourId,
      workDate: workDateISO,
      createdBy: id?.id,
      tblRegularHourShifts: [shift],
    });
  });

  return result;
};

useEffect(() => {
  const fetchLookups = async () => {
    try {
      const resAwards: any = await getData(
        'staff',
        '/get-look-up?LookUpTypeId=B3F37CB8-BCA6-4CB0-BC33-23FFEE7AC62F', //9
      );
      setIndustryAwards(resAwards);
      const resEmpType: any = await getData(
        'staff',
        '/get-look-up?LookUpTypeId=6E3A4344-CDC5-4029-87AC-A5B6E393C6C7', //8
      );
      setemployeeType(resEmpType);
      const resClassification: any = await getData(
        'staff',
        '/get-look-up?LookUpTypeId=AB002808-A85E-440D-8E8B-4DC5233BE601', //7
      );
      setclassification(resClassification);
      const resPosition: any = await getData(
        'staff',
        '/get-look-up?LookUpTypeId=684849E3-DF22-4B45-A138-518D98283295', //7
      );
      setPositionList(resPosition);
      const resAllow: any = await getData(
        'staff',
        '/get-look-up?LookUpTypeId=5A22C33F-208B-4CF1-8D14-72BF30F0D6AD', //6
      );
      setallowances(resAllow);
      const resAddtags: any = await getData(
        'staff',
        '/get-look-up?LookUpTypeId=CE949A83-6E2E-4B8E-B5EE-B5C32EAECEA6', //5
      );
      setadditionalTags(resAddtags);

      const response: any = await postData(
        'staff',
        `/api/Contract/get-employee-onboarding`,
        {
          tenantId: id?.tenantId,
        },
      );
      const contract =
        response?.contracts?.map((item: any) => ({
          label: item.templateName,
          value: item.id,
        })) || [];
      const document =
        response?.documents?.map((item: any) => ({
          label: item.templateName,
          value: item.id,
        })) || [];
      setContractList(contract);
      setDocumentList(document);
    } catch (err) {
      console.log(err);
    }
  };
  fetchLookups();
}, []);

const validateField = (name: keyof FormFields, value: any) => {
  let errorMessage = '';

  // if (name === 'employmentType' && !value) {
  //   errorMessage = 'Employment Type is required';
  // } else
  if (name === 'classificationLevel' && !value) {
    errorMessage = 'Classification/Level is required';
  } else if (name === 'industryAward' && !value) {
    errorMessage = 'Industry Award is required';
  }
  // Add more conditions here as needed:
  // else if (name === 'allowances' && !value) {
  //   errorMessage = 'Allowances are required';
  // }

  setErrors((prevErrors) => ({
    ...prevErrors,
    [name]: errorMessage,
  }));
};

const handleSubmit = (contractData = null) => {
  // return;
  // const isValid = Object.keys(formData).every((key) => {
  //   const fieldName = key as keyof FormFields;

  //   validateField(fieldName, formData[fieldName]);
  //   return !errors[fieldName];
  // });

  // if (isValid) {
  const newErrors: Partial<FormFields> = {};
  const fieldsToValidate: (keyof FormFields)[] = [
    'industryAward',
    'employmentType',
    'classificationLevel',
    'allowances',
    'additionalTags',
    'overridingHourlyRate',
    'annualSalary',
    'contractedWeeklyHours',
    'contract',
  ];

  fieldsToValidate.forEach((field) => {
    const value = formData[field];
    let errorMessage = '';

    if (field === 'employmentType' && !value) {
      errorMessage = 'Employment Type is required';
    }

    if (field === 'contract' && !value) {
      errorMessage = 'Contract is required';
    }

    // Uncomment or extend as needed:
    // if (field === 'industryAward' && !value) {
    //   errorMessage = 'Industry Award is required';
    // }
    // if (field === 'classificationLevel' && !value) {
    //   errorMessage = 'Classification/Level is required';
    // }
    // if (field === 'allowances' && !value) {
    //   errorMessage = 'Allowances is required';
    // }
    // if (field === 'additionalTags' && !value) {
    //   errorMessage = 'Additional Tags is required';
    // }
    // if (field === 'overridingHourlyRate' && !value) {
    //   errorMessage = 'Overriding Hourly Rate is required';
    // }
    // if (field === 'annualSalary' && !value) {
    //   errorMessage = 'Annual Salary is required';
    // }
    if (field === 'contractedWeeklyHours') {
      const numericValue = Number.parseInt(value, 10);
      if (value == '') {
        errorMessage = '';
      } else if (
        Number.isNaN(numericValue) ||
        numericValue < 0 ||
        numericValue > 168
      ) {
        errorMessage = 'Weekly hours must be between 0 and 168.';
      }
    }

    if (errorMessage) newErrors[field] = errorMessage;
  });

  setErrors(newErrors);

  if (Object.keys(newErrors).length > 0) {
    return;
  }

  if (selectedContracts.length > 0 && contractData === null) {
    setOpenDocuments(true);
    return;
  }

  (async () => {
    setLoading(true);
    try {
      const response: any = await postDataWithFormData(
        'staff',
        `/api/Staff/staff-contract`,
        {
          TblStaffContractId: '00000000-0000-0000-0000-000000000000',
          TblStaffId: StaffPaperlessId,
          IndustryAward: '',
          EmploymentTypeId: formData.employmentType,
          ClassificationLevel: formData.classificationLevel,
          Allowances: formData.allowances,
          AdditionalTags: formData.additionalTags,
          PayrateTypeId: formData.industryAward,
          PositionId: formData.position,
          AddUpdateStaffRegularHoursRequests: buildFinalPayload(
            weekDays,
            weekDates,
          ),
          AddUpdateStaffRegularHoursRequestsJson: JSON.stringify(
            buildFinalPayload(weekDays, weekDates),
          ),
          // overridingHourlyRate: Number(formData.overridingHourlyRate),
          AnnualSalary: Number(formData.annualSalary),
          ContractedWeeklyHours: Number(formData.contractedWeeklyHours),
          CreatedBy: id?.id,
          OverridingHourlyRate: Number(formData.OverridingHourlyRate),
          EmployeeStartDate: formData.EmployeeStartDate,
        },
        { 'Content-Type': 'multipart/form-data' },
      );
      toast.success('Pay Conditions Successfully Added!');
      handleFinish(contractData);
    } catch (err) {
      console.log(err);
      setLoading(false);
      toast.error('Something went wrong!');
    }
  })();
  // }
};

  const handleFinish = async (payload: any) => {
    setLoading(true);
    try {
      const response: any = await newPostData(
        'staff',
        'api/Contract/staff-contract-custom-fields',
        payload,
      );

      setLoading(false);
      handleNext();
      toast.success(
        response?.data?.message || 'Contracts and documents sent successfully',
      );
    } catch (error) {
      toast.error('Something went wrong for sending contract and documents');
      console.error('Error submitting data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseDrawer = () => {
    setOpenDocuments(false);
  };

  const getPayload = (data: any) => {
    handleSubmit(data);
  };

  const handleDateChange = (name: keyof FormFields, value: Dayjs | null) => {
    if (!value) return;

    const formattedDate = value.format('YYYY/MM/DD');

    setFormData((prevData) => ({
      ...prevData,
      [name]: formattedDate,
    }));

    const errorMessage = validateField(name, formattedDate);

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: errorMessage,
    }));
  };

  const allIndustryAwardOptions = industryAward.map((s: any) => ({
    label: s.name,
    value: s.tblLookUpId,
  }));

  const positionOptions = positionList.map((s: any) => ({
    label: s.name,
    value: s.tblLookUpId,
  }));
  const allEmployeeTypeOptions = employeeType.map((s: any) => ({
    label: s.name,
    value: s.tblLookUpId,
  }));

  const handleContractChange = (
    newValue: React.SetStateAction<{ label: string; value: any }[]>,
  ) => {
    const resolvedValue =
      typeof newValue === 'function' ? newValue(selectedContracts) : newValue;
    setSelectedContracts(resolvedValue);
    updateContractDocumentValue(resolvedValue, 'contract');
  };

  const handleDocumentChange = (
    newValue: React.SetStateAction<{ label: string; value: any }[]>,
  ) => {
    const resolvedValue =
      typeof newValue === 'function' ? newValue(selectedDocuments) : newValue;
    setSelectedDocuments(resolvedValue);
    updateContractDocumentValue(resolvedValue, 'document');
  };

  const updateContractDocumentValue = (list: any, type: any) => {
    const commaSeparated = list.map((item: any) => item.value).join(',');
    setFormData((prevData) => ({
      ...prevData,
      [type]: commaSeparated,
    }));
    validateField(type, commaSeparated);
  };

  return (
    <div className="inner-page-container flex !pt-2">
      <div className="content-area">
        <div className="form-container has-sticky-btn">
          <div className="inner-form-section">
            <h5 className="inner-form-title">Employment Information</h5>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid xs={12} sm={6} md={6} lg={6} xl={6} item>
                <div className="form-group">
                  <InformationTooltipWithoutAsterisk
                    title="Enter Employment start date"
                    labelName="Employment start date"
                  />
                  <div className="input-date">
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        format="DD/MM/YYYY"
                        className="date-of-birth-input"
                        value={
                          formData.EmployeeStartDate
                            ? dayjs(formData.EmployeeStartDate)
                            : null
                        }
                        closeOnSelect={false}
                        // minDate={
                        //   formData.DateOfBirth
                        //     ? dayjs(formData.DateOfBirth).add(0, 'year')
                        //     : undefined
                        // }
                        onChange={(date) =>
                          handleDateChange('EmployeeStartDate', date)
                        }
                        slotProps={{
                          textField: {
                            error: !!errors.EmployeeStartDate,
                            inputProps: {
                              placeholder: 'Employment start date', // 👈 Your custom placeholder here
                            },
                          },
                          popper: {
                            modifiers: [
                              {
                                name: 'sameWidth',
                                enabled: true,
                                phase: 'beforeWrite',
                                requires: ['computeStyles'],
                                fn: ({ state }) => {
                                  state.styles.popper.width = `${state.rects.reference.width}px`;
                                },
                              },
                            ],
                          },
                        }}
                      />
                    </LocalizationProvider>
                  </div>
                  <FormHelperText error>
                    {errors.EmployeeStartDate}
                  </FormHelperText>
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <InformationTooltipWithoutAsterisk
                    title="Enter Your Contracted weekly hours"
                    labelName="Contracted weekly hours"
                  />
                  <TextField
                    fullWidth
                    placeholder="0.0"
                    type="number"
                    color="info"
                    size="small"
                    disabled={loading}
                    name="contractedWeeklyHours"
                    value={formData.contractedWeeklyHours}
                    onChange={handleChange}
                    error={!!errors.contractedWeeklyHours}
                    helperText={errors.contractedWeeklyHours}
                    // InputProps={{
                    //   endAdornment: (
                    //     <InputAdornment position="end">
                    //       <img alt="micro" src={IconEmail} />
                    //     </InputAdornment>
                    //   ),
                    //   inputProps: {
                    //     maxLength: FieldLimits.email,
                    //   },
                    // }}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <div className="form-group">
                  <InformationTooltipWithoutAsterisk
                    title="Enter Position"
                    labelName="Position"
                  />

                  <SearchableSelect
                    name="position"
                    options={positionOptions}
                    value={formData.position}
                    onChange={handleChangeSelect}
                    error={!!errors.position}
                    placeholder="No position"
                    searchConfig={{
                      placeholder: 'Search position',
                    }}
                  />

                  <FormHelperText error>{errors.position}</FormHelperText>
                </div>
              </Grid>
            </Grid>
          </div>
          <div className="inner-form-section">
            <h5 className="inner-form-title">Pay Details</h5>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid xs={12} sm={12} md={12} lg={12} xl={12} item>
                <div className="form-group">
                  <InformationTooltipWithoutAsterisk
                    title="Enter Payrate Type"
                    labelName="Payrate Type"
                  />

                  <SearchableSelect
                    name="industryAward"
                    options={allIndustryAwardOptions}
                    value={formData.industryAward}
                    onChange={handleChangeSelect}
                    error={!!errors.industryAward}
                    placeholder="No award"
                    searchConfig={{
                      placeholder: 'Search award',
                    }}
                  />

                  <FormHelperText error>{errors.industryAward}</FormHelperText>
                </div>
              </Grid>
              <Grid xs={12} sm={6} md={6} lg={6} xl={6} item>
                <div className="form-group">
                  <InformationTooltipIcon
                    title="Enter Employment Type"
                    labelName="Employment Type"
                  />

                  <SearchableSelect
                    name="employmentType"
                    options={allEmployeeTypeOptions}
                    value={formData.employmentType}
                    onChange={handleChangeSelect}
                    error={!!errors.employmentType}
                    placeholder=" Select employment type"
                    searchConfig={{
                      placeholder: 'Search employment type',
                    }}
                  />

                  <FormHelperText error>{errors.employmentType}</FormHelperText>
                </div>
              </Grid>
              <Grid xs={12} sm={6} md={6} lg={6} xl={6} item>
                <div className="form-group">
                  <label
                    htmlFor="#address-1"
                    className="form-label"
                    style={{ color: '#222222' }}
                  >
                    Hourly Rate
                  </label>
                  <TextField
                    fullWidth
                    placeholder="Enter Your Hourly Rate"
                    type="number"
                    color="info"
                    size="small"
                    disabled={loading}
                    name="OverridingHourlyRate"
                    value={formData.OverridingHourlyRate}
                    onChange={handleChange}
                    error={!!errors.OverridingHourlyRate}
                    helperText={errors.OverridingHourlyRate}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <InformationTooltipWithoutAsterisk
                    title="Enter Annual Salary"
                    labelName="Annual Salary"
                  />
                  <TextField
                    fullWidth
                    type="number"
                    color="info"
                    autoComplete="false"
                    placeholder="Enter annual salary"
                    size="small"
                    inputProps={{
                      maxLength: 10, // maxLength will now work for type="text"
                      inputMode: 'numeric',
                    }}
                    name="annualSalary"
                    value={formData.annualSalary}
                    error={!!errors.annualSalary}
                    helperText={errors.annualSalary}
                    onChange={handleChange}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <img alt="micro" src={DollarIcon} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </div>
              </Grid>
            </Grid>
          </div>

          <div className="inner-form-section">
            <h5 className="inner-form-title">Weekly Availability Settings</h5>
            <div className="form-group">
              <FormControl>
                <FormLabel id="demo-radio-buttons-group-label"></FormLabel>
                <RadioGroup
                  aria-labelledby="demo-radio-buttons-group-label"
                  name="radio-buttons-group"
                  value={formData.weeklyAvailability}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      weeklyAvailability: e.target.value,
                    })
                  }
                >
                  <FormControlLabel
                    value="Every Week"
                    control={<Radio />}
                    label={
                      <Box display="flex" flexDirection={'column'}>
                        <Typography
                          sx={{
                            fontSize: '16px !important',
                            fontFamily: 'DM Sans',
                          }}
                        >
                          Same Every Week
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: '14px !important',
                            fontFamily: 'DM Sans',
                          }}
                        >
                          Fixed weekly availability that remains constant.
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="Alternate Weekly"
                    control={<Radio />}
                    label={
                      <Box display="flex" flexDirection={'column'}>
                        <Typography
                          sx={{
                            fontSize: '16px !important',
                            fontFamily: 'DM Sans',
                          }}
                        >
                          Alternate Weekly (Week A / Week B)
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: '14px !important',
                            fontFamily: 'DM Sans',
                          }}
                        >
                          A bi-weekly rotation with two different schedule sets.
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>
            </div>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid xs={12} sm={6} md={6} lg={6} xl={6} item>
                <div className="form-group">
                  <InformationTooltipWithoutAsterisk
                    title="Enter Effective Date"
                    labelName="Select Effective Date"
                  />
                  <div className="input-date">
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        format="DD/MM/YYYY"
                        className="date-of-birth-input"
                        value={
                          formData.effectiveDate
                            ? dayjs(formData.effectiveDate)
                            : null
                        }
                        closeOnSelect={false}
                        // minDate={
                        //   formData.DateOfBirth
                        //     ? dayjs(formData.DateOfBirth).add(0, 'year')
                        //     : undefined
                        // }
                        onChange={(date) =>
                          handleDateChange('effectiveDate', date)
                        }
                        slotProps={{
                          textField: {
                            error: !!errors.effectiveDate,
                            inputProps: {
                              placeholder: 'Enter Effective Date', // 👈 Your custom placeholder here
                            },
                          },
                          popper: {
                            modifiers: [
                              {
                                name: 'sameWidth',
                                enabled: true,
                                phase: 'beforeWrite',
                                requires: ['computeStyles'],
                                fn: ({ state }) => {
                                  state.styles.popper.width = `${state.rects.reference.width}px`;
                                },
                              },
                            ],
                          },
                        }}
                      />
                    </LocalizationProvider>
                  </div>
                  <FormHelperText error>{errors.effectiveDate}</FormHelperText>
                </div>
              </Grid>
            </Grid>
          </div>

          <div className="inner-form-section">
            {/* {openWeeklySchedule ? ( */}
            <AddStaffWeeklySchedule
              weeklyAvailability={formData.weeklyAvailability}
              effectiveDate={formData.effectiveDate}
              weekDays={weekDays}
              setWeekDays={setWeekDays}
            />
            {/* ) : ( */}
            {/* <div className="form-group">
              <div className="hour-note">
                <h6>No hours set. Manage hours by adding a work week.</h6>
                <button
                  className="btn btn-outline-primary btn-small"
                  onClick={() => setWeeklySchedule(true)}
                >
                  <img src={AddIcon} alt="add week" />
                  <span>Week</span>
                </button>
              </div>
            </div> */}
            {/* )} */}
          </div>

          <div className="inner-form-section">
            <h5 className="inner-form-title">
              Employment Contract & Documents
            </h5>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label
                    htmlFor="#text-business-name"
                    className="form-label"
                    style={{
                      color: '#222222',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    Select & Send Employement Contracts{' '}
                    <span style={{ color: 'red' }}>*</span>
                  </label>

                  <MultiSelectDropdownChip
                    anchorEl={anchorElc}
                    setAnchorEl={setAnchorElc}
                    selectedQualification={selectedContracts}
                    setSelectedQualification={handleContractChange}
                    options={contractList || []}
                    title="Select contracts"
                    searchTitle="Select contracts"
                    error={!!errors.contract}
                    inputPlaceholder="Select Contracts"
                  />

                  <FormHelperText error>{errors.contract}</FormHelperText>
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <label
                    htmlFor="#text-business-name"
                    className="form-label"
                    style={{
                      color: '#222222',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    Select Documents
                  </label>

                  <MultiSelectDropdownChip
                    anchorEl={anchorEld}
                    setAnchorEl={setAnchorEld}
                    selectedQualification={selectedDocuments}
                    setSelectedQualification={handleDocumentChange}
                    options={documentList}
                    searchTitle="Select documents"
                    title="Select Document"
                    error={!!errors.document}
                    inputPlaceholder="Select Documents"
                  />

                  <FormHelperText error>{errors.document}</FormHelperText>
                </div>
              </Grid>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                <div className="form-group">
                  <MultiFileUploaderCard
                    savedFiles={formData?.uploadedFiles}
                    maxFiles={5}
                    onChange={handleFileChange}
                    onRemove={handleRemoveFile}
                    placeholder="Additional Documents Required"
                  />
                </div>
              </Grid>
            </Grid>
          </div>
          {openDocuments && (
            <SendContractPanel
              isOpen={openDocuments}
              contractSentData={null}
              isPreview={true}
              staffId={String(StaffPaperlessId)}
              selectedContractsFrom={selectedContracts}
              selectedDocumentsFrom={selectedDocuments}
              refresh={() => handleCloseDrawer()}
              getPayload={(data) => {
                handleCloseDrawer();
                getPayload(data);
              }}
            />
          )}

          <div className="btn-column device-sticky-btn">
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="btn-container btn-gap flex">
                  <Button
                    className="btn btn-dark hover:bg-black"
                    onClick={handleBack}
                  >
                    Back
                  </Button>
                  <Button
                    disabled={loading}
                    className="btn btn-primary"
                    onClick={() => handleSubmit()}
                  >
                    {loading ? (
                      <CircularProgress
                        className={classes.circularProgress}
                        size={20}
                      />
                    ) : (
                      'Save & Next'
                    )}
                  </Button>
                </div>
              </Grid>
            </Grid>
          </div>
        </div>
      </div>
      <div className="side-advertise">
        <div className="w-full hidden md:block max-w-2xl border border-[#E4E4E4] bg-white rounded-2xl shadow-sm p-0 overflow-hidden">
          {/* Header with gray background */}
          <div className="bg-gray-100 px-5 py-3">
            <h2 className="text-[#222222] text-base font-semibold mb-1">
              Applicable Pay Rates
            </h2>
            <p className="text-xs text-[#222222]">
              Fast Food Industry Award 2020
            </p>
          </div>

          {/* Pay Rates - White background */}
          <div className="px-5 py-6 text-[#222222] space-y-2">
            <div>
              <p className=" text-base">Base hourly rate: $28.12/hour</p>
            </div>

            <div>
              <p className=" text-base">Every Day: $28.12/hour</p>
            </div>

            <div>
              <p className=" text-base">Sundays: $42.18/hour</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
