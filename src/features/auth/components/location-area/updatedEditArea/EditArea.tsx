import { zodResolver } from '@hookform/resolvers/zod';
import { FormHelperText } from '@mui/material';
import { useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { useLocationDataFetcher } from '@/hooks/useLocationDataFetcher';
import { getUserAI } from '@/lib/auth';
import { getData, postData, getApiClient } from '@/services/apiservices';

import { useRefetchData } from '../../admin-components/admin-store';
import { DrawerState } from '../type';
import AreaInformation from '../updatedAddArea/AreaInformation';
import AreaStaffingCompliance from '../updatedAddArea/AreaStaffingCompliance';
import {
  AreaFormValues,
  areFormSchema,
} from '../updatedAddArea/validationSchema';
import InformationTooltipIcon from '../updatedAddLocation/InformationTooltipIcon';

interface EditAreaProps {
  openDrawer: boolean;
  setOpenDrawer: React.Dispatch<React.SetStateAction<DrawerState>>;
  selectedLocationId: any;
  selectedArea: any;
}

const EditArea = ({
  openDrawer,
  setOpenDrawer,
  selectedLocationId,
  selectedArea,
}: EditAreaProps) => {
  const id = getUserAI();
  const [isLoading, setIsLoading] = useState(false);
  const [areaColor, setAreaColor] = useState('#FFF3E0');
  const [allStaff, setAllStaff] = useState<{ label: string; value: string }[]>(
    [],
  );
  const [training, setTraining] = useState<{ label: string; value: string }[]>(
    [],
  );
  const [allLocationNameOptions, setAllLocationNameOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [allvalue, setAllvalue] = useState<{ tag: string; color: string }[]>(
    [],
  );
  const [color, setColor] = useState('#FFF3E0');
  const [tagsError, setTagsError] = useState('');
  const [selectedQualification, setSelectedQualification] = useState<
    {
      reqQualification: string;
      id: number;
    }[]
  >([]);
  const [originalStaffIds, setOriginalStaffIds] = useState<number[]>([]);
  const [removedStaffIds, setRemovedStaffIds] = useState<number[]>([]);

  const { fetchAndUpdateLocationData } = useLocationDataFetcher();
  const { setRefetchData } = useRefetchData();

  const {
    control,
    formState: { errors },
    handleSubmit,
    reset,
    setValue,
    getValues,
    trigger,
  } = useForm<AreaFormValues>({
    resolver: zodResolver(areFormSchema),
    defaultValues: {
      tenantLocationId:
        selectedLocationId || '00000000-0000-0000-0000-000000000000',
      tenantId: id?.tenantId || '00000000-0000-0000-0000-000000000000',
      tenantAreaId:
        selectedArea?.tenantAreaId || '00000000-0000-0000-0000-000000000000',
      status: 1,
      createdBy: id?.id || '00000000-0000-0000-0000-000000000000',
      modifiedBy: '00000000-0000-0000-0000-000000000000',
      areaName: '',
      areaGroup: undefined,
      tblStaffId: [],
      manager: [],
      trainingReq: [],
      areaCapacity: undefined,
      dynamicQualifications: {},
      staffRatio: [
        { minAttendees: null, maxAttendees: null, requiredStaff: null },
      ],
    },
    mode: 'all',
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'staffRatio',
  });

  useEffect(() => {
    if (openDrawer && selectedArea) {
      populateFormWithAreaData();
    }
  }, [openDrawer, selectedArea, allStaff, training]);

  useEffect(() => {
    if (openDrawer && selectedArea) {
      populateTrainingRequirements();
    }
  }, [openDrawer, selectedArea, training]);

  useEffect(() => {
    if (originalStaffIds.length > 0) {
      const currentStaffIds = getValues('tblStaffId') || [];
      const currentStaffNumbers = Array.isArray(currentStaffIds)
        ? currentStaffIds
        : [];

      const newlyRemovedIds = originalStaffIds.filter(
        (originalId: any) => !currentStaffNumbers.includes(originalId),
      );

      setRemovedStaffIds((prevRemoved) => {
        const combined = [...prevRemoved, ...newlyRemovedIds];
        return [...new Set(combined)];
      });
    }
  }, [originalStaffIds]);

  const handleStaffChange = (newStaffIds: number[]) => {
    if (originalStaffIds.length > 0) {
      const newlyRemovedIds = originalStaffIds.filter(
        (originalId) => !newStaffIds.includes(originalId),
      );

      setRemovedStaffIds((prevRemoved) => {
        const combined = [...prevRemoved, ...newlyRemovedIds];
        return [...new Set(combined)];
      });
    }

    setValue('tblStaffId', newStaffIds.map(String));
  };

  useEffect(() => {
    (async () => {
      try {
        const responseLookup = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=5927904E-0908-4849-9D10-FB97D074A716', //19
        );

        const responseLookupArray = Array.isArray(responseLookup)
          ? responseLookup
          : [];
        const trainingOptions = responseLookupArray.map((s: any) => ({
          label: String(s.name),
          value: String(s.name),
        }));
        setTraining(trainingOptions);

        const response: any = await getData(
          'tenant',
          `/api/Tenant/get-location?TenantID=${id?.tenantId}`,
        );

        const activeLocations = response.filter(
          (location: any) => !location.isArchived,
        );

        const locationOptions = activeLocations.map((location: any) => ({
          label: location?.locationName,
          value: location?.tenantLocationId,
        }));
        setAllLocationNameOptions(locationOptions);

        if (selectedLocationId) {
          const locationExists = locationOptions.find(
            (option: { label: string; value: string }) =>
              option.value === selectedLocationId,
          );
          if (locationExists) {
            setValue('tenantLocationId', selectedLocationId);
          }
        }
      } catch (err) {
        console.error(err);
        toast.error('Error loading data. Please refresh the page.');
      }
    })();
  }, [selectedLocationId, setValue]);

  useEffect(() => {
    (async () => {
      try {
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

        if (selectedLocationId) {
          const locationExists = allLocationNameOptions.find(
            (option: { label: string; value: string }) =>
              option.value === String(selectedLocationId),
          );
          if (locationExists) {
            setValue('tenantLocationId', String(selectedLocationId));
          }
        }

        const staffOptions = responseStaff.staffResponseListWithoutTotalCount
          ? responseStaff.staffResponseListWithoutTotalCount.map((s: any) => ({
              label: `${s.firstName || ''} ${s.lastName || ''}`.trim(),
              value: String(s.tblStaffId),
            }))
          : [];

        setAllStaff(staffOptions);
      } catch (err) {
        console.error(err);
        toast.error('Error loading data. Please refresh the page.');
      }
    })();
  }, [selectedLocationId, setValue]);

  const populateTrainingRequirements = () => {
    if (!selectedArea?.trainingReq || training.length === 0) return;

    let trainingValues: string[] = [];

    if (typeof selectedArea.trainingReq === 'string') {
      const trainingNames = selectedArea.trainingReq
        .split(',')
        .map((name: any) => name.trim())
        .filter(Boolean);

      trainingValues = trainingNames.map((name: any) => {
        const matchingTraining = training.find(
          (t) =>
            t.label.toLowerCase().trim() === name.toLowerCase() ||
            t.value.toLowerCase().trim() === name.toLowerCase(),
        );
        return matchingTraining ? matchingTraining.value : name;
      });
    } else if (Array.isArray(selectedArea.trainingReq)) {
      trainingValues = selectedArea.trainingReq
        .map((reqItem: any) => {
          if (typeof reqItem === 'string') {
            const matchingTraining = training.find(
              (t) =>
                t.label.toLowerCase().trim() === reqItem.toLowerCase().trim() ||
                t.value.toLowerCase().trim() === reqItem.toLowerCase().trim(),
            );
            return matchingTraining ? matchingTraining.value : reqItem;
          }
          return String(reqItem);
        })
        .filter(Boolean);
    }

    setValue('trainingReq', trainingValues);
  };

  const populateBasicAreaData = () => {
    setValue('tenantAreaId', selectedArea.tenantAreaId || 0);
    setValue(
      'tenantLocationId',
      String(selectedArea.tenantLocationId || selectedLocationId),
    );
    setValue('areaName', selectedArea.areaName || '');
    setValue('areaCapacity', selectedArea.areaCapacity || undefined);
    setValue('areaGroup', selectedArea.areaGroup || undefined);
    setValue(
      'dynamicQualifications',
      selectedArea.processedQualifications || {},
    );

    const colorToSet = selectedArea.areaColor || '#FFF3E0';
    setAreaColor(colorToSet);
  };

  const populateStaffData = () => {
    if (
      selectedArea.staffNames &&
      Array.isArray(selectedArea.staffNames) &&
      allStaff.length > 0
    ) {
      const usedStaff = new Set();

      const staffIds = selectedArea.staffNames
        .map((staffName: string) => {
          const matchingStaff = allStaff.find(
            (staff) =>
              staff.label.toLowerCase().trim() ===
                staffName.toLowerCase().trim() && !usedStaff.has(staff.value),
          );

          if (matchingStaff) {
            usedStaff.add(matchingStaff.value);
            return matchingStaff.value;
          }

          return null;
        })
        .filter((id: any): id is string => id !== null);

      setOriginalStaffIds([...staffIds]);
      setValue('tblStaffId', staffIds);
    }
  };

  const populateManagerData = () => {
    if (
      selectedArea.managerNames &&
      Array.isArray(selectedArea.managerNames) &&
      allStaff.length > 0
    ) {
      const managerIds = selectedArea.managerNames
        .map((managerName: string) => {
          const matchingManager = allStaff.find(
            (staff) =>
              staff.label.toLowerCase().trim() ===
              managerName.toLowerCase().trim(),
          );
          return matchingManager ? matchingManager.value : null;
        })
        .filter((id: string | null): id is string => id !== null);

      const managerNumbers = managerIds
        .map(Number)
        .filter((num: number) => !Number.isNaN(num));
      setValue('manager', managerNumbers.map(String));
    }
  };

  const populatePermissionData = () => {
    if (!selectedArea.permission || allStaff.length === 0) return;

    let managerIds: string[] = [];

    if (typeof selectedArea.permission === 'string') {
      const permissionIds = selectedArea.permission
        .split(',')
        .map((id: string) => id.trim())
        .filter(Boolean);

      managerIds = permissionIds.map((permissionId: string) => {
        const matchingManager = allStaff.find(
          (staff) =>
            staff.value === permissionId ||
            staff.value === String(permissionId),
        );
        return matchingManager ? matchingManager.value : permissionId;
      });
    } else if (Array.isArray(selectedArea.permission)) {
      managerIds = selectedArea.permission.map(String).filter(Boolean);
    }

    setValue('manager', managerIds);
    setTimeout(() => trigger('manager'), 100);
  };

  const populateTagsData = () => {
    if (
      selectedArea.addTagAndColors &&
      Array.isArray(selectedArea.addTagAndColors)
    ) {
      const tags = selectedArea.addTagAndColors
        .map((tagItem: any) => {
          let tagValue = '';
          const colorValue = tagItem.color || '#9747FF';

          if (Array.isArray(tagItem.tag)) {
            tagValue = tagItem.tag[0] || '';
          } else if (typeof tagItem.tag === 'string') {
            tagValue = tagItem.tag;
          } else if (typeof tagItem === 'string') {
            tagValue = tagItem;
          }

          return { tag: tagValue.trim(), color: colorValue };
        })
        .filter(
          (tag: { tag: string; color: string }) =>
            tag.tag && tag.tag.length > 0,
        );

      setAllvalue(tags);
    } else {
      console.log('No tags found or addTagAndColors is not an array');
      setAllvalue([]);
    }
  };

  const parseStaffRatioString = (ratioString: string) => {
    const parts = ratioString.trim().split('>');
    if (parts.length !== 2) return null;

    const rangePart = parts[0];
    const requiredStaffPart = parts[1];
    const rangeParts = rangePart.split('-');

    if (rangeParts.length !== 2) return null;

    const minAttendees = parseInt(rangeParts[0]);
    const maxAttendees = parseInt(rangeParts[1]);
    const requiredStaff = parseInt(requiredStaffPart);

    if (
      Number.isNaN(minAttendees) ||
      Number.isNaN(maxAttendees) ||
      Number.isNaN(requiredStaff)
    )
      return null;

    return { minAttendees, maxAttendees, requiredStaff };
  };

  const populateStaffRatioData = () => {
    if (!selectedArea.staffRatio) return;

    const staffRatios: Array<{
      minAttendees: number | null;
      maxAttendees: number | null;
      requiredStaff: number | null;
    }> = [];

    if (typeof selectedArea.staffRatio === 'string') {
      const ratioStrings = selectedArea.staffRatio
        .split(',')
        .filter((str: string) => str.trim());

      ratioStrings.forEach((ratioString: string) => {
        const parsedRatio = parseStaffRatioString(ratioString);
        if (parsedRatio) {
          staffRatios.push(parsedRatio);
        }
      });
    }

    if (staffRatios.length > 0) {
      setValue('staffRatio', staffRatios);

      for (let i = fields.length - 1; i >= 0; i--) {
        remove(i);
      }
      for (const ratio of staffRatios) {
        append(ratio);
      }
    }
  };

  const populateTrainingData = () => {
    if (!selectedArea.trainingReq || training.length === 0) return;
    let reqs: string[] = [];
    if (typeof selectedArea.trainingReq === 'string') {
      reqs = selectedArea.trainingReq
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);
    } else if (Array.isArray(selectedArea.trainingReq)) {
      reqs = selectedArea.trainingReq
        .map((reqItem: any) => String(reqItem).trim())
        .filter(Boolean);
    }
    const validTrainingValues = reqs
      .map((trainingReq: string) => {
        const byValue = training.find((t) => t.value === trainingReq);
        if (byValue) return byValue.value;
        const byLabel = training.find(
          (t) => t.label.toLowerCase().trim() === trainingReq.toLowerCase(),
        );
        if (byLabel) return byLabel.value;
        return null;
      })
      .filter((val): val is string => !!val);

    setValue('trainingReq', validTrainingValues);
  };

  const populateFormWithAreaData = () => {
    if (!selectedArea) return;

    populateBasicAreaData();
    populateStaffData();
    populateManagerData();
    populatePermissionData();
    populateTagsData();

    if (
      selectedArea.selectedQualifications &&
      Array.isArray(selectedArea.selectedQualifications)
    ) {
      setSelectedQualification(selectedArea.selectedQualifications);
    }

    populateStaffRatioData();
    populateTrainingData();
  };

  const createFormData = (data: AreaFormValues) => {
    const dataQualification = control._formValues as AreaFormValues;
    const reqQualification = Object.entries(
      dataQualification.dynamicQualifications || {},
    )
      .filter(([_, val]) => val !== undefined)
      .map(([id, value]) => `${id}>${value}`)
      .join(',');

    const tblStaffIdFormatted =
      Array.isArray(data.tblStaffId) && data.tblStaffId.length > 0
        ? data.tblStaffId.join(',')
        : '';

    const currentStaffIds = data.tblStaffId || [];
    const finalRemovedIds = originalStaffIds.filter(
      (originalId: any) => !currentStaffIds.includes(originalId),
    );

    const removedStaffIdFormatted =
      finalRemovedIds.length > 0 ? finalRemovedIds.join(',') : '';

    const managerFormatted = Array.isArray(data.manager)
      ? data.manager.join(',')
      : data.manager || '';

    const trainingReqFormatted = Array.isArray(data.trainingReq)
      ? data.trainingReq.join(',')
      : data.trainingReq || '';

    const staffRatioFormatted = data.staffRatio
      .filter(
        (ratio) =>
          ratio.minAttendees !== null &&
          ratio.maxAttendees !== null &&
          ratio.requiredStaff !== null,
      )
      .map(
        (ratio) =>
          `${ratio.minAttendees}-${ratio.maxAttendees}>${ratio.requiredStaff}`,
      )
      .join(',');
    const { dynamicQualifications, manager, qualification, ...rest } = data;
    return {
      ...rest,
      tblStaffId: tblStaffIdFormatted,
      removedStaffId: removedStaffIdFormatted,
      permission: managerFormatted,
      trainingReq: trainingReqFormatted,
      addTagAndColors:
        allvalue.length > 0
          ? allvalue.map((value) => `${value.tag}-${value.color}`).join(',')
          : '',
      reqQualification: reqQualification,
      staffRatio: staffRatioFormatted,
      areaColor: areaColor,
      isDeleted: false,
      areaGroup: data.areaGroup,
    };
  };

  const handleSubmitSuccess = async (response: any) => {
    if (response && response !== -1) {
      const successMessage = response?.message || 'Area updated successfully!';
      toast.success(successMessage);
    }
    handleCloseDrawer();
    await fetchAndUpdateLocationData();
    setRefetchData();
  };

  const handleSubmitError = (err: any) => {
    let errorMessage = 'Error updating area. Please try again.';

    if (err?.response?.data?.message) {
      errorMessage = err.response.data.message;
    } else if (err?.message) {
      errorMessage = err.message;
    } else if (typeof err === 'string') {
      errorMessage = err;
    } else if (err?.response?.data?.error) {
      errorMessage = err.response.data.error;
    }

    toast.error(errorMessage);
  };

  const onSubmit = async (data: AreaFormValues) => {
    try {
      setIsLoading(true);
      const formData = createFormData(data);

      const apiClient = getApiClient('tenant');
      const fullResponse = await apiClient.post(
        `/api/Tenant/V2/save-area`,
        formData,
      );

      const responseWithMessage = {
        ...fullResponse.data.data,
        message: fullResponse.data.message,
      };

      await handleSubmitSuccess(responseWithMessage);
    } catch (err: any) {
      handleSubmitError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseDrawer = () => {
    setOpenDrawer((prev: DrawerState) => ({ ...prev, editAreaDrawer: false }));
    reset();
    setAllvalue([]);
    setSelectedQualification([]);
    setAreaColor('#FFF3E0');
    setColor('#9747FF');
    setOriginalStaffIds([]);
    setRemovedStaffIds([]);
  };

  const handleRemove = (event: React.MouseEvent, index: number) => {
    event.preventDefault();
    const oldValues = [...allvalue];
    oldValues.splice(index, 1);
    setAllvalue(oldValues);

    if (oldValues.length > 0) {
      setTagsError('');
    }
  };

  const renderActions = () => {
    return [
      {
        label: isLoading ? 'Updating...' : 'Update Area',
        onClick: handleSubmit(onSubmit),
        variant: 'primary' as const,
        type: 'submit' as const,
        disabled: isLoading,
      },
      {
        label: 'Cancel',
        variant: 'dark' as const,
        onClick: () => {
          handleCloseDrawer();
        },
        type: 'button' as const,
        disabled: isLoading,
      },
    ];
  };

  const allTrainingOptions = training
    .filter((s: any) => s && (s.label || s.name) && (s.value || s.name))
    .map((s: any) => ({
      label: String(s.label || s.name),
      value: String(s.value || s.name),
    }));

  const allStaffOptions = allStaff
    .filter(
      (s: any) =>
        s &&
        (s.label || s.firstName || s.lastName) &&
        (s.value || s.tblStaffId),
    )
    .map((s: any) => ({
      label: s.label || `${s.firstName || ''} ${s.lastName || ''}`.trim(),
      value: s.value || String(s.tblStaffId),
    }));

  const allLocationsGroupOptions = allLocationNameOptions
    .filter(
      (s: any) =>
        s && (s.label || s.locationName) && (s.value || s.tenantLocationId),
    )
    .map((s: any) => ({
      label: String(s.label || s.locationName),
      value: s.value || s.tenantLocationId,
    }));

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <PrimaryOffCanvas
        title="Edit Area"
        width="xl"
        side="right"
        open={openDrawer}
        onClose={handleCloseDrawer}
        leftActions={renderActions()}
      >
        <div className="form-container">
          <div className="inner-form-section">
            <h5 className="inner-form-title" style={{ color: '#222222' }}>
              Select Location <InformationTooltipIcon title="Select Location" />
            </h5>
            <div className="form-group">
              <InformationTooltipIcon
                title="Select Location"
                labelName="Select Location"
              />
              <Controller
                name="tenantLocationId"
                control={control}
                render={({ field }) => {
                  const validValue = allLocationsGroupOptions.some(
                    (opt) => opt.value === field.value,
                  )
                    ? field.value
                    : '';
                  return (
                    <SearchableSelect
                      name={field.name}
                      options={allLocationsGroupOptions}
                      value={validValue}
                      onChange={(value) => field.onChange(value)}
                      error={!!errors.tenantLocationId}
                      placeholder="Select Location"
                      searchConfig={{ placeholder: 'Search location' }}
                      style={{ height: '50px' }}
                    />
                  );
                }}
              />

              {errors.tenantLocationId && (
                <FormHelperText error sx={{ marginTop: '4px' }}>
                  {errors.tenantLocationId.message}
                </FormHelperText>
              )}
            </div>
            <AreaInformation
              errors={errors}
              control={control}
              allStaffOptions={allStaffOptions}
              allLocationsGroupOptions={allLocationsGroupOptions}
              allvalue={allvalue}
              tagsError={tagsError}
              color={color}
              areaColor={areaColor}
              setAllvalue={setAllvalue}
              setColor={setColor}
              handleRemove={handleRemove}
              setTagsError={setTagsError}
              setAreaColor={setAreaColor}
              onStaffChange={handleStaffChange}
            />
          </div>
          <div className="inner-form-section">
            <AreaStaffingCompliance
              errors={errors}
              control={control}
              fields={fields}
              append={append}
              remove={remove}
              allTrainingOptions={allTrainingOptions}
              selectedQualification={selectedQualification}
              setSelectedQualification={setSelectedQualification}
              setValue={setValue}
              getValues={getValues}
              trigger={trigger}
            />
          </div>
        </div>
      </PrimaryOffCanvas>
    </form>
  );
};

export default EditArea;
