import {
  Grid,
  InputAdornment,
  TextField,
  SelectChangeEvent,
  CircularProgress,
  FormHelperText,
  FormGroup,
  FormControlLabel,
  Checkbox,
  FormControl,
  FormControlLabelProps,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import PhoneInputField from '@/components/ui/PhoneInputField/PhoneInputField';
import AreaSelector from '@/components/ui/StateSelectWithSearch/AreaSelector';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { FieldLimits } from '@/constants/fieldLimits';
import Messages from '@/constants/messages';
import { getUserAI } from '@/lib/auth';
import { getData, postDataWithFormDataStaff } from '@/services/apiservices';

import 'react-toastify/dist/ReactToastify.css';
import IconEmail from '../../../../assets/IconEmail.svg';
import userLogo from '../../../../assets/userLogo.svg';
import classes from '../tenant-components/TenantRegistrationMain.module.css';
import 'react-phone-input-2/lib/style.css';

// eslint-disable-next-line import/no-unresolved
import { userPaperlessStaff, useSwitchTabs } from './reuseablestores';

// eslint-disable-next-line import/order
import { DesktopDatePicker, LocalizationProvider } from '@mui/x-date-pickers';
// eslint-disable-next-line import/order
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
// eslint-disable-next-line import/order
import dayjs, { Dayjs } from 'dayjs';

import contactphoneIcon from '../../../../assets/contactphoneIcon.svg';

import {
  FieldValidators,
  getCharacterValidationMessage,
} from '@/utils/fieldPatterns';
import { validateAustralianMobile } from '@/utils/utility';
import Regex from '@/utils/regex';

import InformationTooltipIcon, {
  InformationTooltipWithoutAsterisk,
} from '../location-area/updatedAddLocation/InformationTooltipIcon';
import CalendarIcon from '@/components/ui/Icon/CalendarIcon';
import { useAppDispatch } from '@/app/hooks';
import { fetchPermissions } from '../system-settings/permissions/redux/permission.actions';
import { useSelector } from 'react-redux';
import { styled } from '@mui/material/styles';
import CheckboxChecked from '@/assets/CheckboxChecked.svg';
import CheckboxUnchecked from '@/assets/CheckboxUnchecked.svg';

interface FormFields {
  TblStaffId: any;
  TblTenantId: any;
  TblStaffCategoryId: any;
  TblUserId: any;
  FirstName: string;
  LastName: string;
  MiddleName: string;
  PrefferedName: string;
  EmailAddress: string;
  MobileNumber: string;
  PhoneNumber: string;
  DateOfBirth: string;
  Areas: string;
  DefaultArea: string;
  Contracts: string;
  Document: string;
  EmployeeStartDate: string;
  uploadedFiles: any[];
  attachment: any;
  gender: string;
  IsArchived: boolean;
  roles: any[];
}

type AreaSelection = {
  [locationId: string]: string[]; // tenantLocationId => array of tenantAreaId
};

interface Area {
  tenantAreaId: string;
  areaName: string;
  locationName: string;
  areaColor: string;
  tenantLocationId: string;
}

interface StyledFormControlLabelProps
  extends Omit<FormControlLabelProps, 'control' | 'label'> {
  label: React.ReactNode;
  control: React.ReactElement;
}

const StyledFormControlLabel = styled(
  FormControlLabel,
)<StyledFormControlLabelProps>(({ theme }) => ({
  '& .MuiFormControlLabel-label': {
    fontFamily: 'DM Sans, sans-serif',
    fontSize: '1rem', // base text size
  },
}));

export const AddStaffEmployeeDtails = ({
  handleNext,
  handleBack,
}: {
  handleBack: any;
  handleNext: any;
}) => {
  const id = getUserAI();
  const dispatch = useAppDispatch();
  const permissionRole = useSelector((state: any) => state?.permission?.data);
  const [cotracts, setContracts] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const { changeValuePaperless, StaffPaperlessId, resetPaperless } =
    userPaperlessStaff();
  const [formData, setFormData] = useState<FormFields>({
    TblStaffId: '00000000-0000-0000-0000-000000000000',
    TblTenantId: '00000000-0000-0000-0000-000000000000',
    TblUserId: '00000000-0000-0000-0000-000000000000',
    TblStaffCategoryId: '00000000-0000-0000-0000-000000000000',
    FirstName: '',
    MiddleName: '',
    LastName: '',
    PrefferedName: '',
    EmailAddress: '',
    MobileNumber: '',
    PhoneNumber: '',
    DateOfBirth: '',
    Areas: '',
    DefaultArea: '',
    Contracts: '',
    Document: '',
    EmployeeStartDate: '',
    uploadedFiles: [],
    attachment: '',
    gender: '',
    IsArchived: false,
    roles: [],
  });
  const { changeTab } = useSwitchTabs();
  const [errors, setErrors] = useState<Partial<FormFields>>({});

  const [allArea, setAllArea] = useState<Area[]>([]);
  const [selectedAreaIds, setSelectedAreaIds] = useState<string[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<Record<string, any[]>>({});
  const genderOptions = [
    { value: 'Male', label: 'Male' },
    { value: 'Female', label: 'Female' },
    { label: 'Other', value: 'Other' },
  ];
  // Add state at the top of your component
  const [selectedRoles, setSelectedRoles] = useState({
    admin: false,
    manager: false,
    employee: false,
  });

  useEffect(() => {
    getPermissionListApiCall();
  }, [id?.tenantId]);

  const getPermissionListApiCall = () => {
    const data = {
      search: '',
      sortBy: 'roleName',
      order: 'asc',
      status: null,
      page: 1,
      pageSize: 1000,
      tenantId: id?.tenantId,
    };
    if (id?.tenantId) {
      dispatch(fetchPermissions(data));
    }
  };
  const parseRolesFromBackend = (rolesString: string) => {
    if (!rolesString)
      return {
        admin: false,
        manager: false,
        employee: false,
      };

    const rolesArray = rolesString.split(',').map((role) => role.trim());

    return {
      admin: rolesArray.includes('admin'),
      manager: rolesArray.includes('manager'),
      employee: rolesArray.includes('employee'),
    };
  };
  const handleRoleChange = (role: string) => {
    setSelectedRoles((prev: any) => ({
      ...prev,
      [role]: !prev[role],
    }));
  };
  useEffect(() => {
    (async () => {
      try {
        const resposne: any = await getData(
          'tenant',
          `/api/Tenant/get-area?TenantID=${id?.tenantId}`,
        );
        const resposneForContract: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=59B09176-9FD0-4AA1-ACC7-051724200472', //11
        );
        const resposneForDocs: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=4E1EE2BD-C514-4AE7-AD48-36862D238E9D', //12
        );

        const resposneForGender: any = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=5F539ECA-B6B7-424D-A481-A66B80C5F088', //12
        );

        if (StaffPaperlessId !== 0) {
          const responseForStaff: any = await getData(
            'staff',
            `/api/Staff/get-staff?ID=${StaffPaperlessId}`,
          );
          const sanitizeField = (value: any): string => {
            return value ?? '';
          };

          const permissionLevel = 'manager,employee';
          setFormData({
            TblStaffId: responseForStaff.tblStaffId,
            TblTenantId: responseForStaff.tblTenantId,
            TblStaffCategoryId: responseForStaff.tblStaffCategoryId,
            TblUserId: responseForStaff.tblUserId,
            FirstName: sanitizeField(responseForStaff?.firstName),
            MiddleName: sanitizeField(responseForStaff?.middleName),
            LastName: sanitizeField(responseForStaff?.lastName),
            PrefferedName: sanitizeField(responseForStaff?.prefferedName),
            EmailAddress: sanitizeField(responseForStaff?.emailAddress),
            MobileNumber: sanitizeField(responseForStaff?.mobileNumber),
            PhoneNumber: sanitizeField(responseForStaff?.phoneNumber),
            DateOfBirth: sanitizeField(responseForStaff?.dateOfBirth),
            Areas: responseForStaff.areas,
            DefaultArea: sanitizeField(responseForStaff?.defaultArea),
            Contracts: sanitizeField(responseForStaff?.contracts),
            Document: sanitizeField(responseForStaff?.document),
            EmployeeStartDate: sanitizeField(responseForStaff?.hiredOn),
            uploadedFiles: [],
            attachment: '',
            gender: responseForStaff.gender ?? '',
            IsArchived: formData.IsArchived,
            roles: [],
          });
          setSelectedRoles(
            parseRolesFromBackend(responseForStaff.permissionLevel),
          );
          parseAndSetAreas(responseForStaff.areas, resposne);
        }

        setContracts(resposneForContract);
        setDocuments(resposneForDocs);

        setAllArea(resposne);
      } catch (err: any) {
        setAllArea([]);
        console.log(err);
      }
    })();
  }, []);
  const handleChangeArea = (newSelected: string[]) => {
    setSelectedAreaIds(newSelected);

    const newGrouped: any = {};

    newSelected.forEach((areaId) => {
      const areaDetail: any = allArea.find(
        (a) => a.tenantAreaId.toString() === areaId.toString(),
      );
      if (areaDetail) {
        const locId = areaDetail.tenantLocationId;
        if (!newGrouped[locId]) newGrouped[locId] = [];
        newGrouped[locId].push(areaDetail);
      }
    });

    setSelectedAreas(newGrouped);

    const selectedAreaNames = newSelected
      .map((id) => allArea.find((a) => a.tenantAreaId === id)?.areaName)
      .filter(Boolean);

    if (
      formData.DefaultArea &&
      !selectedAreaNames.includes(formData.DefaultArea)
    ) {
      setFormData((prev) => ({
        ...prev,
        DefaultArea: '',
      }));
    }
    setErrors((prev) => ({ ...prev, Areas: errorMessage }));
    const errorMessage = validateField('Areas', newSelected);
  };

  // const parseAndSetAreas = (areaString: string, allAreaOptions: Area[]) => {
  //   if (!areaString) return;

  //   const areaPairs = areaString?.split(',');

  //   const parsedAreas = areaPairs
  //     .map((pair) => {
  //       const [locationIdStr, areaIdStr] = pair
  //         ?.split('>')
  //         .map((s) => s.trim());
  //       if (!locationIdStr || !areaIdStr) return null;
  //       return {
  //         locationId: Number(locationIdStr),
  //         areaId: Number(areaIdStr),
  //       };
  //     })
  //     .filter(Boolean) as { locationId: number; areaId: number }[];

  //   const updatedSelectedAreas: Record<number, Area[]> = {};
  //   const selectedAreaIds: string[] = [];

  //   parsedAreas.forEach(({ locationId, areaId }) => {
  //     const matched = allAreaOptions.find(
  //       (a) =>
  //         Number(a.tenantAreaId) === areaId &&
  //         Number(a.tenantLocationId) === locationId,
  //     );

  //     if (matched) {
  //       if (!updatedSelectedAreas[locationId]) {
  //         updatedSelectedAreas[locationId] = [];
  //       }

  //       updatedSelectedAreas[locationId].push(matched);
  //       selectedAreaIds.push(matched.tenantAreaId.toString());
  //     }
  //   });

  //   setSelectedAreaIds(selectedAreaIds);

  //   setSelectedAreas(updatedSelectedAreas);

  //   setAllArea((prev) =>
  //     prev.filter((a) => !selectedAreaIds.includes(a.tenantAreaId.toString())),
  //   );
  // };

  const parseAndSetAreas = (
    areaString: string | Record<string, string>,
    allAreaOptions: Area[],
  ) => {
    if (!areaString) return;

    let areasObject: Record<string, string>;

    // Handle both string and object formats
    if (typeof areaString === 'string') {
      try {
        areasObject = JSON.parse(areaString);
      } catch {
        // If parsing fails, assume old format (comma-separated)
        handleOldFormat(areaString, allAreaOptions);
        return;
      }
    } else {
      areasObject = areaString;
    }

    const updatedSelectedAreas: Record<number, Area[]> = {};
    const selectedAreaIds: string[] = [];

    // Iterate through the areas object
    Object.keys(areasObject).forEach((areaId) => {
      const matched = allAreaOptions.find(
        (a) => a.tenantAreaId.toString() === areaId,
      );

      if (matched) {
        const locationId = Number(matched.tenantLocationId);

        if (!updatedSelectedAreas[locationId]) {
          updatedSelectedAreas[locationId] = [];
        }

        updatedSelectedAreas[locationId].push(matched);
        selectedAreaIds.push(matched.tenantAreaId.toString());
      }
    });

    setSelectedAreaIds(selectedAreaIds);
    setSelectedAreas(updatedSelectedAreas);
  };

  // Helper function for old format (if you still need backward compatibility)
  const handleOldFormat = (areaString: string, allAreaOptions: Area[]) => {
    const areaPairs = areaString?.split(',');

    const parsedAreas = areaPairs
      .map((pair) => {
        const [locationIdStr, areaIdStr] = pair
          ?.split('>')
          .map((s) => s.trim());
        if (!locationIdStr || !areaIdStr) return null;
        return {
          locationId: Number(locationIdStr),
          areaId: Number(areaIdStr),
        };
      })
      .filter(Boolean) as { locationId: number; areaId: number }[];

    const updatedSelectedAreas: Record<number, Area[]> = {};
    const selectedAreaIds: string[] = [];

    parsedAreas.forEach(({ locationId, areaId }) => {
      const matched = allAreaOptions.find(
        (a) =>
          Number(a.tenantAreaId) === areaId &&
          Number(a.tenantLocationId) === locationId,
      );

      if (matched) {
        if (!updatedSelectedAreas[locationId]) {
          updatedSelectedAreas[locationId] = [];
        }

        updatedSelectedAreas[locationId].push(matched);
        selectedAreaIds.push(matched.tenantAreaId.toString());
      }
    });

    setSelectedAreaIds(selectedAreaIds);
    setSelectedAreas(updatedSelectedAreas);
  };

  const formatAreasForApi = (selectedAreas: AreaSelection): string => {
    const formattedPairs: string[] = [];

    Object.entries(selectedAreas).forEach(([locationId, areaIds]) => {
      const uniqueAreaIds = Array.from(
        new Set(areaIds.map((a: any) => a.tenantAreaId || [])),
      );
      uniqueAreaIds.forEach((areaId) => {
        formattedPairs.push(areaId);
      });
    });

    return formattedPairs.join(',');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    const errorMessage = validateField(fieldName, value);

    setErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: errorMessage,
    }));
  };

  const FieldValidationMap: Record<string, keyof typeof FieldValidators> = {
    FirstName: 'name',
    MiddleName: 'name',
    LastName: 'name',
    PrefferedName: 'name',
  };
  useEffect(() => {
    if (Object.keys(selectedAreas).length === 1) {
      const errorMessage = validateField('Areas', selectedAreas);

      setErrors((prev) => ({ ...prev, Areas: errorMessage }));
    }
  }, [selectedAreas]);
  const validateField = (name: keyof FormFields, value: any): string => {
    let errorMessage = '';

    switch (name) {
      case 'FirstName':
        if (!(value ?? '').trim())
          errorMessage = Messages.STAFF.firstName.required;
        break;
      case 'LastName':
        if (!(value ?? '').trim())
          errorMessage = Messages.STAFF.lastName.required;
        break;
      case 'EmailAddress':
        if (!(value ?? '').trim()) {
          errorMessage = Messages.STAFF.email.required;
        } else if (!Regex.email.test(value)) {
          errorMessage = Messages.STAFF.email.invalid;
        }
        break;
      case 'Areas':
        if (!selectedAreas || Object.keys(selectedAreas).length === 0) {
          errorMessage = Messages.STAFF.areas.required;
        } else {
          const hasSelectedItems = Object.values(selectedAreas).some(
            (items) => items && items.length > 0,
          );
          if (!hasSelectedItems) {
            errorMessage = Messages.STAFF.areas.required;
          }
        }
        break;
      case 'DefaultArea':
        if (!(value ?? '').trim())
          errorMessage = Messages.STAFF.defaultArea.required;
        break;
      case 'MobileNumber':
        errorMessage =
          validateAustralianMobile(
            value,
            Messages.STAFF.mobile.required,
            Messages.STAFF.mobile.invalid,
          ) || '';
        break;
      case 'PhoneNumber':
        if (value)
          errorMessage =
            validateAustralianMobile(
              value,
              Messages.STAFF.phone.required,
              Messages.STAFF.phone.invalid,
              true,
            ) || '';
        break;
      case 'DateOfBirth':
        if (value && !dayjs(value).isValid()) {
          errorMessage = 'Please enter a valid date.';
        }
        break;
      case 'EmployeeStartDate': {
        const dob = dayjs(formData.DateOfBirth);
        const startDate = dayjs(value);
        const minStartDate = dob.isValid() ? dob.add(18, 'year') : null;

        if (value && !startDate.isValid()) {
          errorMessage = 'Please enter a valid start date.';
        }
        break;
      }
    }

    if (!errorMessage && FieldValidationMap[name]) {
      const patternKey = FieldValidationMap[name];
      const charError = getCharacterValidationMessage(value, patternKey);
      if (charError) errorMessage = charError;
    }

    return errorMessage;
  };

  const handleSubmit = () => {
    const newErrors: Partial<FormFields> = {};
    const fieldsToValidate: (keyof FormFields)[] = [
      'FirstName',
      'MiddleName',
      'LastName',
      'EmailAddress',
      'MobileNumber',
      'Areas',
      'DefaultArea',
      'PhoneNumber',
      'EmployeeStartDate',
      'DateOfBirth',
    ];

    fieldsToValidate.forEach((field) => {
      const value = formData[field];
      const errorMessage = validateField(field, value);
      if (errorMessage) newErrors[field] = errorMessage;
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    (async () => {
      setLoading(true);
      try {
        const formDataToSend = new FormData();

        if (formData.uploadedFiles && formData.uploadedFiles.length > 0) {
          formData.uploadedFiles.forEach((file) => {
            formDataToSend.append('AdditionalDocFile', file);
          });
        } else {
          formDataToSend.append('AdditionalDocFile', 'null');
        }
        for (const [, value] of formDataToSend.entries()) {
          if (value instanceof File) {
            console.log('File name:', value.name);
            console.log('File size:', value.size);
          }
        }

        const apiFormatAreas = formatAreasForApi(selectedAreas);
        formDataToSend.append(
          'TblStaffId',
          StaffPaperlessId
            ? StaffPaperlessId.toString()
            : '00000000-0000-0000-0000-000000000000',
        );
        formDataToSend.append('TblTenantId', id?.tenantId);
        formDataToSend.append(
          'TblStaffCategoryId',
          formData.TblStaffCategoryId,
        );
        formDataToSend.append('TblUserId', formData.TblUserId);
        formDataToSend.append('FirstName', formData.FirstName.trim());
        formDataToSend.append('MiddleName', formData.MiddleName.trim());
        formDataToSend.append('LastName', formData.LastName.trim());
        formDataToSend.append('PrefferedName', formData.PrefferedName.trim());
        formDataToSend.append('EmailAddress', formData.EmailAddress.trim());
        formDataToSend.append('MobileNumber', formData.MobileNumber);
        formDataToSend.append('PhoneNumber', formData.PhoneNumber);
        formDataToSend.append('DateOfBirth', formData.DateOfBirth);
        formDataToSend.append('TblTenantAreaId', apiFormatAreas);
        formDataToSend.append('DefaultArea', formData.DefaultArea);
        formDataToSend.append('Contracts', formData.Contracts);
        formDataToSend.append('HiredOn', formData.EmployeeStartDate);
        formDataToSend.append('Document', formData.Document);
        formDataToSend.append('CreatedBy', id?.id);
        formDataToSend.append('Status', '1');
        formDataToSend.append('IsArchived', String(formData.IsArchived));
        formDataToSend.append('Gender', formData.gender);
        formDataToSend.append(
          'PermissionLevel',
          Object.keys(selectedRoles)
            .filter((role) => selectedRoles[role as keyof typeof selectedRoles])
            .join(','),
        );

        const response: any = await postDataWithFormDataStaff(
          'staff',
          `/api/Staff/staff-registration`,
          formDataToSend,
          { 'Content-Type': 'multipart/formdata' },
        );
        let status = StaffPaperlessId ? 'updated' : 'added';
        toast.success(`Staff ${status} successfully!`);
        changeValuePaperless(response);
        setLoading(false);
        handleNext();
      } catch (err: any) {
        if (err?.response?.data?.message) {
          toast.error(err.response?.data?.message);
        } else {
          toast.error('Something went wrong!');
        }
        console.log(err);
        setLoading(false);
      }
    })();
  };

  const handleChangeSelect = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));
    const errorMessage = validateField(fieldName, value);

    setErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: errorMessage,
    }));
  };

  const handleChangeSelectMultiple = (
    value: string | string[],
    name: string,
  ) => {
    const fieldName = name as keyof FormFields;

    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    const errorMessage = validateField(fieldName, value);

    setErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: errorMessage,
    }));
  };
  const handleDateChange = (name: keyof FormFields, value: Dayjs | null) => {
    if (!value) return;

    const formattedDate = value.format('DD/MM/YYYY');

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

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const fieldName = name as keyof FormFields;
    setFormData((prevData) => ({
      ...prevData,
      [fieldName]: value,
    }));

    const errorMessage = validateField(fieldName, value);

    setErrors((prevErrors) => ({
      ...prevErrors,
      [fieldName]: errorMessage,
    }));
  };

  const handleRoleToggle = (roleId: string) => {
    setFormData((prev) => {
      const exists = prev.roles.includes(roleId);

      return {
        ...prev,
        roles: exists
          ? prev.roles.filter((id) => id !== roleId) // remove
          : [...prev.roles, roleId], // add
      };
    });
  };

  const allDefualtAreasOptions = Object.values(selectedAreas)
    .flat()
    .map((s: any) => ({
      label: s.areaName,
      value: s.areaName,
    }));

  const customRoles =
    permissionRole?.data?.data?.filter(
      (role: any) => role.roleType === 'Custom Role',
    ) ?? [];

  const defaultRoles =
    permissionRole?.data?.data?.filter(
      (role: any) => role.roleType === 'Default Role',
    ) ?? [];

  return (
    <div className="inner-page-container flex !pt-2">
      <div className="content-area">
        <div className="form-container has-sticky-btn">
          <div className="inner-form-section">
            <h5 className="inner-form-title">Basic Information</h5>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                <div className="form-group">
                  <InformationTooltipIcon
                    title="Enter First Name"
                    labelName="First Name"
                  />
                  <TextField
                    fullWidth
                    placeholder="Enter your First Name"
                    type="text"
                    color="info"
                    size="small"
                    disabled={loading}
                    name="FirstName"
                    value={formData.FirstName}
                    onChange={handleChange}
                    error={!!errors.FirstName}
                    helperText={errors.FirstName}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={userLogo} />
                        </InputAdornment>
                      ),
                      inputProps: {
                        maxLength: FieldLimits.firstName,
                      },
                    }}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                <div className="form-group">
                  <InformationTooltipWithoutAsterisk
                    labelName="Middle Name/s"
                    title="Enter Middle Name"
                  />
                  <TextField
                    fullWidth
                    type="text"
                    color="info"
                    autoComplete="false"
                    placeholder="Enter your Middle Name"
                    size="small"
                    disabled={loading}
                    name="MiddleName"
                    value={formData.MiddleName}
                    onChange={handleChange}
                    error={!!errors.MiddleName}
                    helperText={errors.MiddleName}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={userLogo} />
                        </InputAdornment>
                      ),
                      autoComplete: 'new-password',
                      inputProps: {
                        maxLength: FieldLimits.middleName,
                      },
                    }}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                <div className="form-group">
                  <InformationTooltipIcon
                    title="Enter Last Name"
                    labelName="Last Name"
                  />
                  <TextField
                    fullWidth
                    type="text"
                    color="info"
                    disabled={loading}
                    autoComplete="false"
                    placeholder="Enter your Last Name"
                    size="small"
                    name="LastName"
                    value={formData.LastName}
                    onChange={handleChange}
                    error={!!errors.LastName}
                    helperText={errors.LastName}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={userLogo} />
                        </InputAdornment>
                      ),
                      autoComplete: 'new-password',
                      inputProps: {
                        maxLength: FieldLimits.lastName,
                      },
                    }}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <InformationTooltipWithoutAsterisk
                    labelName="Preferred Name"
                    title="Enter your Preferred Name"
                  />
                  <TextField
                    fullWidth
                    placeholder="Enter your Preferred Name"
                    type="text"
                    color="info"
                    disabled={loading}
                    onChange={handleChange}
                    name="PrefferedName"
                    value={formData.PrefferedName}
                    error={!!errors.PrefferedName}
                    helperText={errors.PrefferedName}
                    size="small"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={userLogo} />
                        </InputAdornment>
                      ),
                      inputProps: {
                        maxLength: FieldLimits.PrefferedName,
                      },
                    }}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <InformationTooltipIcon
                    title="Enter Your Email Address"
                    labelName="Email Address"
                  />
                  <TextField
                    fullWidth
                    placeholder="Enter Your Email Address"
                    type="text"
                    color="info"
                    size="small"
                    disabled={loading}
                    name="EmailAddress"
                    value={formData.EmailAddress}
                    onChange={handleChange}
                    error={!!errors.EmailAddress}
                    helperText={errors.EmailAddress}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <img alt="micro" src={IconEmail} />
                        </InputAdornment>
                      ),
                      inputProps: {
                        maxLength: FieldLimits.email,
                      },
                    }}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <InformationTooltipIcon
                    title="Enter Mobile Number"
                    labelName="Mobile Number"
                  />

                  <PhoneInputField
                    name="MobileNumber"
                    value={formData.MobileNumber}
                    onChange={({ target }) =>
                      handlePhoneChange({
                        target,
                      } as React.ChangeEvent<HTMLInputElement>)
                    }
                    placeholder="(0X) XXXX XXXX"
                    error={errors.MobileNumber}
                    icon={contactphoneIcon}
                    disabled={loading}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <InformationTooltipWithoutAsterisk
                    title="Enter Work Number"
                    labelName="Work Number"
                  />

                  <PhoneInputField
                    name="PhoneNumber"
                    value={formData.PhoneNumber}
                    onChange={({ target }) =>
                      handlePhoneChange({
                        target,
                      } as React.ChangeEvent<HTMLInputElement>)
                    }
                    placeholder="(0X) XXXX XXXX"
                    error={errors.PhoneNumber}
                    icon={contactphoneIcon}
                    disabled={loading}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <InformationTooltipWithoutAsterisk
                    title="Gender"
                    labelName="Gender"
                  />

                  <SearchableSelect
                    name="gender"
                    options={genderOptions}
                    value={formData.gender}
                    onChange={handleChangeSelect}
                    placeholder="Select Gender"
                    searchConfig={{
                      placeholder: 'Search gender',
                    }}
                  />
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <div className="form-group">
                    <InformationTooltipWithoutAsterisk
                      title="Enter Date of Birth"
                      labelName="Date of Birth"
                    />

                    <DesktopDatePicker
                      format="DD-MM-YYYY"
                      value={
                        formData.DateOfBirth
                          ? dayjs(formData.DateOfBirth)
                          : null
                      }
                      // closeOnSelect={false}
                      disableFuture
                      onChange={(date) => handleDateChange('DateOfBirth', date)}
                      slots={{ openPickerIcon: CalendarIcon }}
                      slotProps={{
                        textField: {
                          error: !!errors.DateOfBirth,
                          fullWidth: true,
                          inputProps: {
                            placeholder: 'Select date of birth', // 👈 Your custom placeholder here
                          },
                        },
                      }}
                    />
                    <FormHelperText error>{errors.DateOfBirth}</FormHelperText>
                  </div>
                </LocalizationProvider>
              </Grid>
            </Grid>
          </div>
          <div className="inner-form-section">
            <h5 className="inner-form-title">Employment Location</h5>
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <InformationTooltipIcon
                    title="Enter Location(s)/Area(s)"
                    labelName="Location(s)/Area(s)"
                  />

                  <AreaSelector
                    error={!!errors.Areas}
                    allArea={allArea}
                    loading={loading}
                    value={selectedAreaIds}
                    onChange={handleChangeArea}
                  />

                  {errors.Areas && selectedAreaIds.length === 0 && (
                    <FormHelperText error>{errors.Areas}</FormHelperText>
                  )}
                </div>
              </Grid>
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="form-group">
                  <InformationTooltipIcon
                    title="Enter Primary Location/Area"
                    labelName="Primary Location/Area"
                  />

                  <SearchableSelect
                    name="DefaultArea"
                    options={allDefualtAreasOptions}
                    value={formData.DefaultArea}
                    onChange={handleChangeSelect}
                    error={!!errors.DefaultArea}
                    placeholder="Select Primary Location/Area"
                    searchConfig={{
                      placeholder: 'Search area',
                    }}
                  />

                  {errors.DefaultArea && (
                    <FormHelperText error>{errors.DefaultArea}</FormHelperText>
                  )}
                </div>
              </Grid>
              {/* <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className="form-group">
                <InformationTooltipWithoutAsterisk title="Enter Contracts" labelName="Contracts" />

                <MultiSelectSearch
                  disabled={loading}
                  name="Contracts"
                  options={allCotractsOptions}
                  value={formData.Contracts}
                  onChange={(value) =>
                    handleChangeSelectMultiple(value, 'Contracts')
                  }
                  error={!!errors.Contracts}
                  // placeholder=" Select default documents"
                  searchConfig={{
                    placeholder: 'Search contract',
                  }}
                />

                {errors.Contracts && (
                  <FormHelperText error>{errors.Contracts}</FormHelperText>
                )}
              </div>
            </Grid>
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
              <div className="form-group">
                <InformationTooltipWithoutAsterisk title="Enter Documents" labelName="Documents" />

                <MultiSelectSearch
                  disabled={loading}
                  name="Document"
                  options={allDocumentsOptions}
                  value={formData.Document}
                  onChange={(value) =>
                    handleChangeSelectMultiple(value, 'Document')
                  }
                  error={!!errors.Document}
                  // placeholder=" Select default documents"
                  searchConfig={{
                    placeholder: 'Search document',
                  }}
                />

                {errors.Document && (
                  <FormHelperText error>{errors.Document}</FormHelperText>
                )}
              </div>
            </Grid>
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
              <div className="form-group">
                <MultiFileUploaderCard
                  savedFiles={formData.uploadedFiles}
                  maxFiles={5}
                  onChange={handleMultiFileChange}
                  onRemove={handleRemoveFile}
                  placeholder="Additional Documents"
                  image={UploadPdf}
                  text="PDF, Doc, Upload Documents"
                />
              </div>
            </Grid> */}
            </Grid>
          </div>
          <div className="inner-form-section">
            <h5 className="inner-form-title">
              Role Assignment & Access Rights
            </h5>

            <label style={{ fontSize: '12px' }}>
              You can select more than one
            </label>
            <div className="form-group">
              <FormControl>
                <FormGroup>
                  <div className="form-check">
                    {defaultRoles?.length === 0 && (
                      <span style={{ fontSize: 14, color: '#7a7e80' }}>
                        No default roles available
                      </span>
                    )}
                    {defaultRoles?.map((role: any) => (
                      <>
                        <StyledFormControlLabel
                          control={
                            <Checkbox
                              checked={formData.roles.includes(role.tblRoleId)}
                              onChange={() => handleRoleToggle(role.tblRoleId)}
                              icon={
                                <img src={CheckboxUnchecked} alt="checkbox-1" />
                              }
                              checkedIcon={
                                <img src={CheckboxChecked} alt="checkbox-2" />
                              }
                            />
                          }
                          label={role.roleName}
                          sx={{ marginTop: '10px !important' }}
                        />
                        <FormHelperText
                          sx={{
                            margin: '-10px 0rem 1rem 30px',
                            fontFamily: 'DM Sans, sans-serif',
                          }}
                        >
                          {role.description}
                        </FormHelperText>
                      </>
                    ))}
                  </div>
                  {/* <div className="form-check">
                  <StyledFormControlLabel
                    onChange={() => handlePermissionChange('manager')}
                    control={
                      <Checkbox
                        checked={permissionLevels.includes('manager')}
                        icon={<img src={CheckboxUnchecked} alt="checkbox-3" />}
                        checkedIcon={
                          <img src={CheckboxChecked} alt="checkbox-4" />
                        }
                      />
                    }
                    label="Manager"
                  />
                  <FormHelperText
                    sx={{
                      margin: '-10px 0rem 1rem 30px',
                      fontFamily: 'DM Sans, sans-serif',
                    }}
                  >
                    Manage rosters and timesheets for staff in selected location
                    and can also be rostered for timesheet purposes.
                  </FormHelperText>
                  <Grid
                    container
                    rowSpacing={1}
                    columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                  >
                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                      <div className="form-group">
                        <Box ml={3}>
                          <InformationTooltipWithoutAsterisk
                            labelName="Select Location Group"
                            title="Select Location Group"
                          />

                          <SearchableSelect
                            name="state"
                            options={groupOptions ?? []}
                            value={''}
                            onChange={() => {}}
                            error={false}
                            placeholder="Select State"
                            searchConfig={{
                              placeholder: 'Search state',
                            }}
                          />
                        </Box>
                      </div>
                    </Grid>
                  </Grid>
                </div> */}

                  <div className="form-check">
                    <label
                      htmlFor="#custompermission"
                      className="form-check-sublabel"
                    >
                      Customisable permissions
                    </label>
                    {customRoles?.length === 0 && (
                      <span style={{ fontSize: 14, color: '#7a7e80' }}>
                        No default roles available
                      </span>
                    )}
                    {customRoles?.map((role: any) => (
                      <>
                        <StyledFormControlLabel
                          // onChange={() => handlePermissionChange('admin')}
                          control={
                            <Checkbox
                              // checked={permissionLevels.includes('admin')}
                              icon={
                                <img src={CheckboxUnchecked} alt="checkbox-1" />
                              }
                              checkedIcon={
                                <img src={CheckboxChecked} alt="checkbox-2" />
                              }
                            />
                          }
                          sx={{ marginTop: '10px !important' }}
                          label={role.roleName}
                        />
                        <FormHelperText
                          sx={{
                            margin: '-10px 0rem 1rem 30px',
                            fontFamily: 'DM Sans, sans-serif',
                          }}
                        >
                          {role.description}
                        </FormHelperText>
                      </>
                    ))}
                    {/* <StyledFormControlLabel
                    onChange={() => setDesktopLoginEnable(!desktopLoginEnable)}
                    control={
                      <Checkbox
                        //  onClick
                        checked={desktopLoginEnable}
                        icon={<img src={CheckboxUnchecked} alt="checkbox-7" />}
                        checkedIcon={
                          <img src={CheckboxChecked} alt="checkbox-8" />
                        }
                      />
                    }
                    label="Employee - Enable Rostered desktop login"
                  /> */}
                  </div>
                </FormGroup>
              </FormControl>
            </div>
          </div>

          <div className="btn-column device-sticky-btn">
            <Grid
              container
              rowSpacing={1}
              columnSpacing={{ xs: 1, sm: 2, md: 3 }}
            >
              <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div className="btn-container btn-gap flex">
                  <Button
                    disabled={loading}
                    onClick={() => {
                      resetPaperless();
                      handleBack();
                    }}
                    className="btn btn-dark hover:bg-black"
                    // onClick={handleBack}
                  >
                    Back
                  </Button>
                  <Button
                    disabled={loading}
                    className="btn btn-primary"
                    onClick={handleSubmit}
                  >
                    {loading ? (
                      <CircularProgress
                        className={classes.circularProgress}
                        size={20}
                      />
                    ) : StaffPaperlessId ? (
                      'Update Employee'
                    ) : (
                      'Create Employee'
                    )}
                  </Button>
                </div>
              </Grid>
            </Grid>
          </div>
        </div>
      </div>
      <div className="side-advertise"></div>
    </div>
  );
};
