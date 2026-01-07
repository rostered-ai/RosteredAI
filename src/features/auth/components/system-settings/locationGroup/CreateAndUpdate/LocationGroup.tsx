import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import ControllerTextField from '@/features/auth/components/location-area/updatedAddLocation/ControllerTextField';
import { Controller, useForm } from 'react-hook-form';
import { FormHelperText, TextareaAutosize } from '@mui/material';
import { FieldLimits } from '@/constants/fieldLimits';
import {
  LocationFormData,
  LocationGroupCreateAndUpdateProp,
} from '../../permissions/Manage Permissions/type';
import { zodResolver } from '@hookform/resolvers/zod';
import { locationGroupFormSchema } from './locationGroupFormSchema';
import MultiSelectDropdownChip from '@/components/ui/MultiSelectDropdown/MultiSelectDropdownChip';
import { useEffect, useState } from 'react';
import { getData } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';
import { useAppDispatch } from '@/app/hooks';
import { saveLocationGroup } from '../redux/locationGroup.action';
import { toast } from 'react-toastify';

export const LocationGroup = ({
  open,
  setOpen,
  edit,
  setEdit,
  getLocationGroups,
}: LocationGroupCreateAndUpdateProp) => {
  const user = getUserAI();
  const dispatch = useAppDispatch();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedLocation, setSelectedLocation] = useState<
    { label: string; value: any }[]
  >([]);
  const [selectedLocationOption, setSelectedLocationOption] = useState([]);

  const {
    control,
    formState: { errors },
    handleSubmit,
    setValue,
    trigger,
  } = useForm<LocationFormData>({
    resolver: zodResolver(locationGroupFormSchema),
    defaultValues: {
      groupName: '',
      description: '',
      selectedLocation: [],
    },
  });

  useEffect(() => {
    fetchLocationData(user?.tenantId);
  }, []);

  useEffect(() => {
    if (edit?.editFlow && edit.editRowData) {
      const { groupName, description, locations } = edit.editRowData;

      setValue('groupName', groupName);
      setValue('description', description);

      setValue(
        'selectedLocation',
        locations.map((loc: any) => ({
          label: loc.locationName,
          value: loc.locationId,
        })),
        { shouldValidate: true },
      );
    } else {
      setValue('groupName', '');
      setValue('description', '');
      setValue('selectedLocation', []);
      setEdit?.({ editFlow: false, editRowData: null });
    }
  }, [edit, setValue]);

  const fetchLocationData = async (tenantId: string) => {
    try {
      if (!tenantId) throw new Error('tenantId is required');

      const response: any = await getData(
        'tenant',
        `/api/Tenant/get-location?TenantID=${tenantId}`,
      );
      setSelectedLocationOption(
        response.map((item: any) => ({
          label: item?.locationName,
          value: item?.tenantLocationId,
        })),
      );
    } catch (error) {
      console.error('Error fetching location data:', error);
      return [];
    }
  };

  const handleDocumentChange = (
    newValue: React.SetStateAction<{ label: string; value: any }[]>,
  ) => {
    const resolvedValue =
      typeof newValue === 'function' ? newValue(selectedLocation) : newValue;
    setSelectedLocation(resolvedValue);
    setValue('selectedLocation', resolvedValue);
    trigger('selectedLocation');
  };

  const onSubmit = async (data: LocationFormData) => {
    const basePayload = {
      groupName: data.groupName,
      description: data.description,
      locationIds: data.selectedLocation.map((loc) => loc.value).join(','),
      createdBy: user?.id || '',
      isGlobal: true,
      modifiedBy: user?.id || '',
      tenantId: user?.tenantId || '',
    };

    const payload = edit?.editFlow
      ? {
          ...basePayload,
          tblLocationGroupId: edit.editRowData?.groupId || '',
        }
      : basePayload;

    const result = await dispatch(saveLocationGroup(payload));
    if (saveLocationGroup.fulfilled.match(result)) {
      const payload = result.payload;
      toast.success(payload.message);
      handleClose();
      getLocationGroups();
    } else {
      const errorMsg =
        typeof result.payload === 'string'
          ? result.payload
          : (result.payload as any)?.message || 'Something went wrong';

      toast.error(errorMsg);
    }
  };

  const renderActions = () => {
    return [
      {
        label: 'Cancel',
        variant: 'dark' as const,
        onClick: () => {
          setOpen(false);
        },
        type: 'button' as const,
        disabled: false,
      },
      {
        label: edit?.editFlow ? 'Update' : 'Submit',
        onClick: handleSubmit(onSubmit),
        variant: 'primary' as const,
        type: 'button' as const,
        disabled: false,
      },
    ];
  };

  const handleClose = () => {
    setOpen(false);
    setEdit?.({ editFlow: false, editRowData: null });
  };
  return (
    <PrimaryOffCanvas
      title={edit?.editFlow ? 'Edit Group' : 'Create New Group'}
      width={'712px'}
      side="right"
      open={open}
      onClose={handleClose}
      actions={renderActions()}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-container">
          <div className="inner-form-section">
            <div className="form-group">
              <label
                htmlFor="contracts"
                className="form-label"
                style={{ color: '#222222' }}
              >
                Group Name <span style={{ color: 'red' }}>*</span>
              </label>
              <ControllerTextField
                name="groupName"
                id="text-business-name"
                type="text"
                color="info"
                size="small"
                control={control}
                errors={errors}
                placeholder="Enter Group Name"
                maxLength={100}
                onKeyDown={(e) => {
                  if (['<', '>'].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
              />
            </div>
            <div className="form-group">
              <label
                htmlFor="#address-1"
                className="form-label"
                style={{ color: '#222222' }}
              >
                Description{' '}
              </label>
              <Controller
                control={control}
                name="description"
                render={({ field }) => (
                  <TextareaAutosize
                    id="description"
                    minRows={3}
                    value={field.value}
                    onChange={(e) => {
                      console.log('TEXTAREA CHANGE:', e.target.value);
                      field.onChange(e.target.value);
                    }}
                    className="custom-leave-textarea autosize-textarea"
                    maxLength={FieldLimits.contractDescription}
                    placeholder="Enter Group Description"
                  />
                )}
              />
              {errors.description?.message && (
                <FormHelperText error>
                  {errors.description.message}
                </FormHelperText>
              )}
            </div>
            <div className="form-group">
              <label
                htmlFor="#address-1"
                className="form-label"
                style={{ color: '#222222' }}
              >
                Location{' '}
              </label>
              <Controller
                name="selectedLocation"
                control={control}
                render={({ field }) => (
                  <MultiSelectDropdownChip
                    anchorEl={anchorEl}
                    setAnchorEl={setAnchorEl}
                    selectedQualification={field.value || []}
                    setSelectedQualification={(val) => {
                      const resolvedValue =
                        typeof val === 'function'
                          ? val(field.value || [])
                          : val;

                      field.onChange(resolvedValue); // ✅ ALWAYS ARRAY
                      trigger('selectedLocation');
                    }}
                    options={selectedLocationOption}
                    title="Send one or more documents"
                    searchTitle="Select documents"
                    inputPlaceholder="Select Documents"
                    error={!!errors.selectedLocation}
                  />
                )}
              />
              {typeof errors.selectedLocation?.message === 'string' && (
                <FormHelperText error>
                  {errors.selectedLocation.message}
                </FormHelperText>
              )}
            </div>
          </div>
          <div className="form-group"></div>
        </div>
      </form>
    </PrimaryOffCanvas>
  );
};
