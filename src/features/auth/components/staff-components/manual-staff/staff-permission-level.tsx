import {
  Box,
  Grid,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  FormLabel,
  Typography,
  TypographyProps,
  FormControlLabelProps,
  FormLabelProps,
  FormHelperTextProps,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { getUserAI } from '@/lib/auth';
import { postData } from '@/services/apiservices';

import CheckboxChecked from '../../../../../assets/CheckboxChecked.svg';
import CheckboxUnchecked from '../../../../../assets/CheckboxUnchecked.svg';
import { useStaff } from '../reuseablestores';
import { InformationTooltipWithoutAsterisk } from '../../location-area/updatedAddLocation/InformationTooltipIcon';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { usePermissionContext } from '@/context/permission-context';
import { getLocationGropuList } from '../../system-settings/locationGroup/redux/locatonGroup.slice';
import { useSelector } from 'react-redux';
import { fetchLocationGroupList } from '../../system-settings/locationGroup/redux/locationGroup.action';
import { useAppDispatch } from '@/app/hooks';
import { fetchPermissions } from '../../system-settings/permissions/redux/permission.actions';

interface StyledFormControlLabelProps
  extends Omit<FormControlLabelProps, 'control' | 'label'> {
  label: React.ReactNode;
  control: React.ReactElement;
}

interface StyledLabelProps extends TypographyProps {
  children: React.ReactNode;
}

interface StyledFormHelperTextProps extends FormHelperTextProps {
  children: React.ReactNode;
}

interface CustomFormLabelProps extends FormLabelProps {
  children: React.ReactNode;
}

// Create styled components with TypeScript
const StyledFormControlLabel = styled(
  FormControlLabel,
)<StyledFormControlLabelProps>(({ theme }) => ({
  '& .MuiFormControlLabel-label': {
    fontFamily: 'DM Sans, sans-serif',
    fontSize: '1rem', // base text size
  },
}));

const StyledLabel = styled(Typography)<StyledLabelProps>(({ theme }) => ({
  fontFamily: 'DM Sans, sans-serif',
  fontWeight: 600,
  fontSize: '1.25rem', // xl text size
  display: 'block',
  marginBottom: '0.5rem',
}));

const StyledFormHelperText = styled(FormHelperText)<StyledFormHelperTextProps>(
  ({ theme }) => ({
    fontFamily: 'DM Sans, sans-serif',
    marginTop: '-3px',
  }),
);

const CustomFormLabel = styled(FormLabel)<CustomFormLabelProps>(
  ({ theme }) => ({
    fontFamily: 'DM Sans, sans-serif',
    fontSize: '16px',
    fontWeight: 400,
    marginTop: '1rem',
    color: '#000000',
    marginBottom: '0.5rem',
  }),
);

// Optional: Define props interface for the component
interface StaffPermissionLevelTabProps {
  handleBack?: () => void;
  handleNext?: () => void;
}

export const StaffPermissionLevelTab: React.FC<
  StaffPermissionLevelTabProps
> = ({ handleBack, handleNext }: StaffPermissionLevelTabProps) => {
  const id = getUserAI();
  const dispatch = useAppDispatch();
  const permissionRole = useSelector((state: any) => state?.permission?.data);
  const locationGroupsList = useSelector(getLocationGropuList);
  const { hasPermission } = usePermissionContext();
  const { staffDetails, changeValueStaff } = useStaff();

  const staffPermission = {
    isView: hasPermission('StaffManagement.StaffManagement', 'view'),
    isManage: hasPermission('StaffManagement.StaffManagement', 'manage'),
    isDelete: hasPermission('StaffManagement.StaffManagement', 'delete'),
  };
  const [desktopLoginEnable, setDesktopLoginEnable] = useState<boolean>(false);
  const [permissionLevels, setPermissionLevels] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    getLocationGroups();
    getPermissionListApiCall();
  }, []);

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

  const getLocationGroups = useCallback(async () => {
    const data = {
      search: '',
      sortBy: 'groupName',
      order: 'asc' as const,
      status: null,
      page: 1,
      pageSize: 1000,
      tenantId: id?.tenantId || '',
      locationFilter: '',
      areaFilter: '',
    };
    await dispatch(fetchLocationGroupList(data));
  }, []);

  const handlePermission = async () => {
    try {
      const paylod = {
        tblStaffId: staffDetails.tblStaffId || '',
        permissionLevel: permissionLevels.join(',') || '',
        isDesktopLoginEnable: desktopLoginEnable,
        modifiedBy: id?.id,
      };
      setLoading(true);
      await postData('staff', 'update-staff-manual-permission-level', paylod);
      changeValueStaff({
        ...staffDetails,
        permissionLevel: permissionLevels.join(','),
        isDesktopLoginEnable: desktopLoginEnable,
      });
      setLoading(false);
      toast.success('Permission levels updated successfully.');
      handleNext?.();
    } catch (error) {
      console.error('Error in handleNext:', error);
    }
  };
  useEffect(() => {
    setPermissionLevels(
      staffDetails?.permissionLevel
        ? staffDetails.permissionLevel.split(',')
        : [],
    );
    setDesktopLoginEnable(Boolean(staffDetails?.isDesktopLoginEnable));
  }, [staffDetails?.permissionLevel, staffDetails?.isDesktopLoginEnable]);

  const handlePermissionChange = (value: string) => {
    if (permissionLevels.includes(value)) {
      setPermissionLevels(permissionLevels.filter((level) => level !== value));
    } else {
      setPermissionLevels([...permissionLevels, value]);
    }
  };

  const groupOptions = locationGroupsList?.groups?.map((group: any) => ({
    label: group.groupName,
    value: group.groupId,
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
    <React.Fragment>
      <div className="form-container">
        <div className="inner-form-section">
          <h5 className="inner-form-title" id="permission-level">
            Permission levels
          </h5>
          <p className="inner-form-subtitle">You can select more than one</p>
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
                        onChange={() => handlePermissionChange('admin')}
                        control={
                          <Checkbox
                            checked={permissionLevels.includes('admin')}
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
                        onChange={() => handlePermissionChange('admin')}
                        control={
                          <Checkbox
                            checked={permissionLevels.includes('admin')}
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
        <div className="btn-column">
          <Grid
            container
            rowSpacing={1}
            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
          >
            <Grid
              item
              xs={staffPermission.isManage ? 12 : 6}
              sm={staffPermission.isManage ? 12 : 6}
              md={staffPermission.isManage ? 12 : 6}
              lg={staffPermission.isManage ? 12 : 6}
              xl={staffPermission.isManage ? 6 : 3}
            >
              <div className="btn-container btn-gap flex">
                <button className="btn btn-dark" onClick={handleBack}>
                  Back
                </button>
                {staffPermission.isManage && (
                  <button
                    className="btn btn-primary"
                    disabled={loading}
                    onClick={handlePermission}
                  >
                    Update & Next
                  </button>
                )}
              </div>
            </Grid>
          </Grid>
        </div>
      </div>
    </React.Fragment>
  );
};
