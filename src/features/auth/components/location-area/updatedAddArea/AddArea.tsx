import { zodResolver } from '@hookform/resolvers/zod';
import { FormHelperText } from '@mui/material';
import { useEffect, useState, useMemo } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';

import MultiSelectWithSearch from '@/components/ui/MultiSelectDropdown/MultiSelectWithSearch';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { useLocationDataFetcher } from '@/hooks/useLocationDataFetcher';
import { getUserAI } from '@/lib/auth';
import { getData, postData } from '@/services/apiservices';

import { useRefetchData } from '../../admin-components/admin-store';
import InformationTooltipIcon from '../updatedAddLocation/InformationTooltipIcon';

import AreaInformation from './AreaInformation';
import AreaStaffingCompliance from './AreaStaffingCompliance';
import { AddAreaProps } from './type';
import { AreaFormValues, areFormSchema } from './validationSchema';

const AddArea = ({
  openDrawer,
  setOpenDrawer,
  selectedLocationId,
  setSelectedLocationId,
  allStaffOptions,
  allLocation,
}: AddAreaProps) => {
  const id = getUserAI();
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [areaColor, setAreaColor] = useState('#FFF3E0');
  const [allLocations, setAllLocations] = useState<any[]>([]);
  const [training, setTraining] = useState<any[]>([]);
  const [allLocationNameOptions, setAllLocationNameOptions] = useState<any[]>(
    [],
  );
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

  const { setRefetchData } = useRefetchData();
  const { fetchAndUpdateLocationData } = useLocationDataFetcher();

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
      tenantAreaId: '00000000-0000-0000-0000-000000000000',
      tenantLocationId: '',
      tenantId: id?.tenantId ? id.tenantId : null,
      status: 1,
      createdBy: id?.id ? id.id : null,
      modifiedBy: '00000000-0000-0000-0000-000000000000',
      areaName: '',
      areaGroup: undefined,
      addTagAndColors: '',
      tblStaffId: [],
      manager: [],
      trainingReq: [],
      areaCapacity: undefined,
      dynamicQualifications: {},
      qualification: '',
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
    (async () => {
      try {
        if (!id?.tenantId) {
          console.warn('No tenantId available, skipping data fetch');
          return;
        }

        const responseLookup = await getData(
          'staff',
          '/get-look-up?LookUpTypeId=5927904E-0908-4849-9D10-FB97D074A716', //19
        );
        setTraining(Array.isArray(responseLookup) ? responseLookup : []);

        const activeLocations = Array.isArray(allLocation)
          ? allLocation.filter(
              (location: any) => location && !location.isArchived,
            )
          : [];

        const locationOptions = activeLocations
          .filter(
            (location: any) =>
              location?.locationName && location?.tenantLocationId != null,
          )
          .map((location: any) => ({
            label: String(location.locationName),
            value: String(location.tenantLocationId),
          }));

        setAllLocationNameOptions(locationOptions);
        setIsDataLoaded(true);
        setAllLocations(activeLocations);
      } catch (err) {
        console.error(err);
        toast.error('Error loading data. Please refresh the page.');
        setIsDataLoaded(true);
      }
    })();
  }, [id?.tenantId]);

  useEffect(() => {
    if (allLocationNameOptions.length > 0) {
      if (selectedLocationId !== null && selectedLocationId !== undefined) {
        const locationExists = allLocationNameOptions.find(
          (option: { label: string; value: string }) =>
            option.value === String(selectedLocationId),
        );
        if (locationExists) {
          setValue('tenantLocationId', String(selectedLocationId));
        }
      } else if (selectedLocationId === null) {
        setValue('tenantLocationId', '');
      }
    }
  }, [selectedLocationId, allLocationNameOptions, setValue]);

  const handleCloseDrawer = () => {
    setOpenDrawer((prev: any) => ({ ...prev, areaDrawer: false }));
    reset();
    setAllvalue([]);
    setSelectedQualification([]);
    if (setSelectedLocationId) {
      setSelectedLocationId(null);
    }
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
      areaGroup:
        allLocationNameOptions.find(
          (item) => item.value === data.areaGroup?.toString(),
        )?.label || '',
    };
  };

  const handleSubmitSuccess = async (response: any) => {
    if (response && response !== -1) {
      toast.success('Area added successfully!');
    }
    handleCloseDrawer();
    await fetchAndUpdateLocationData();
    setRefetchData();
  };

  const handleSubmitError = (err: any) => {
    let errorMessage = 'Error adding area. Please try again.';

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
      const response = await postData(
        'tenant',
        `/api/Tenant/V2/save-area`,
        formData,
      );
      await handleSubmitSuccess(response);
    } catch (err: any) {
      handleSubmitError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const renderActions = () => {
    return [
      {
        label: 'Add Area',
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

  const allTrainingOptions = useMemo(
    () =>
      training
        .filter((s: any) => typeof s?.name === 'string')
        .map((s: any) => ({
          label: String(s.name),
          value: String(s.name),
        })),
    [training],
  );

  const allLocationsGroupOptions = useMemo(
    () =>
      allLocations
        .filter((s: any) => s?.locationName && s?.tenantLocationId != null)
        .map((s: any) => ({
          label: String(s.locationName),
          value: s.tenantLocationId,
        })),
    [allLocations],
  );

  console.log('errors', errors, getValues('manager'));

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <PrimaryOffCanvas
        title="Add Area"
        width="xl"
        side="right"
        open={openDrawer}
        onClose={handleCloseDrawer}
        leftActions={renderActions()}
      >
        <div className="form-container">
          <div className="inner-form-section">
            <h5 className="inner-form-title">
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
                  const safeOptions = Array.isArray(allLocationNameOptions)
                    ? allLocationNameOptions
                    : [];
                  let safeValue = field.value || '';

                  if (
                    safeValue &&
                    !safeOptions.find((opt) => opt.value === safeValue)
                  ) {
                    safeValue = '';
                  }

                  if (!isDataLoaded) {
                    return (
                      <div
                        style={{
                          height: '50px',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '0 16px',
                          border: '1px solid #ccc',
                          borderRadius: '8px',
                        }}
                      >
                        Loading locations...
                      </div>
                    );
                  }

                  return (
                    <MultiSelectWithSearch
                      name={field.name}
                      options={safeOptions}
                      value={safeValue}
                      onChange={(value) => field.onChange(value)}
                      error={!!errors.tenantLocationId}
                      placeholder="Select Location"
                      searchConfig={{ placeholder: 'Search location' }}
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
          </div>
          <div className="inner-form-section">
            <AreaInformation
              control={control}
              errors={errors}
              areaColor={areaColor}
              setAreaColor={setAreaColor}
              allStaffOptions={allStaffOptions}
              allLocationsGroupOptions={allLocationsGroupOptions}
              allvalue={allvalue}
              setAllvalue={setAllvalue}
              tagsError={tagsError}
              setTagsError={setTagsError}
              color={color}
              setColor={setColor}
              handleRemove={handleRemove}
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

export default AddArea;
